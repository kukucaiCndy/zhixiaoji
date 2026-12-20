var knowledgeApi = require('../../../services/knowledge-api');
var learningApi = require('../../../services/learning-api');
var theme = require('../../../utils/theme');
var storage = require('../../../utils/storage');

var AUTO_COMPLETE_SEC = 90; // 累计 90 秒自动标为完成
var STORAGE_PREFIX = 'lesson_accum_';

Page({
  data: {
    theme: 'light',
    lessonId: '',
    lessonTitle: '课程内容',
    htmlUrl: '',
    statusBarHeight: 44,
    articleTitle: '',
    paragraphs: [],
    codeSnippet: '',
    bookmarked: false,
    prevLessonId: null,
    prevLessonTitle: null,
    nextLessonId: null,
    nextLessonTitle: null,
    _accumulated: 0  // 累计学习秒数
  },

  /** 私有状态 */
  _timerId: 0,
  _hasAutoCompleted: false,
  _hasReported: false,

  onLoad(options) {
    this.setData({ theme: theme.getEffectiveTheme() });

    var sysInfo = wx.getSystemInfoSync();
    var lessonId = options.id || '';
    var lessonTitle = options.title ? decodeURIComponent(options.title) : '';

    // 恢复该课节的历史累计时长
    var saved = storage.getSync(STORAGE_PREFIX + lessonId) || 0;

    this.setData({
      lessonId: lessonId,
      statusBarHeight: sysInfo.statusBarHeight || 44,
      _accumulated: saved
    });

    if (saved >= AUTO_COMPLETE_SEC) {
      this._hasAutoCompleted = true;
    }

    this.loadLesson(lessonId, lessonTitle);
  },

  onShow() {
    this.setData({ theme: theme.getEffectiveTheme() });
    this._startTimer();
  },

  onHide() {
    this._stopTimer();
    this._saveAccumulated();
    this._reportDuration();
  },

  onUnload() {
    this._stopTimer();
    this._saveAccumulated();
    this._reportDuration();
  },

  onThemeChange(effective) {
    this.setData({ theme: effective });
  },

  /** 启动 1 秒计时器 */
  _startTimer() {
    var that = this;
    if (this._timerId) return; // 已在运行
    this._timerId = setInterval(function () {
      var acc = that.data._accumulated + 1;
      that.setData({ _accumulated: acc });

      // 达到阈值自动标完成
      if (!that._hasAutoCompleted && acc >= AUTO_COMPLETE_SEC) {
        that._hasAutoCompleted = true;
        that._autoComplete();
      }
    }, 1000);
  },

  /** 停止计时器 */
  _stopTimer() {
    if (this._timerId) {
      clearInterval(this._timerId);
      this._timerId = 0;
    }
  },

  /** 持久化当前累计时长 */
  _saveAccumulated() {
    try {
      storage.setSync(STORAGE_PREFIX + this.data.lessonId, this.data._accumulated);
    } catch (e) {
      // 静默失败
    }
  },

  /** 自动标完成 */
  _autoComplete() {
    var that = this;
    var minutes = Math.max(1, Math.round(that.data._accumulated / 60));
    learningApi.markLearned(that.data.lessonId, minutes).then(function () {
      that._hasReported = true; // 阻止 _reportDuration 重复上报
    }).catch(function (err) {
      console.error('[LessonContent] 自动标完成失败:', err);
    });
  },

  /** 离开页面时上报累计时长 */
  _reportDuration() {
    if (this._hasReported || !this.data.lessonId) return;
    this._hasReported = true;

    var acc = this.data._accumulated;
    if (acc <= 0) return;

    var that = this;
    var minutes = Math.max(1, Math.round(acc / 60));
    learningApi.markLearned(that.data.lessonId, minutes).then(function () {
      // 上报成功
    }).catch(function (err) {
      console.error('[LessonContent] 离页上报失败:', err);
    });
  },

  loadLesson(lessonId, fallbackTitle) {
    var that = this;
    knowledgeApi.getLessonWithProgress(lessonId).then(function (data) {
      var paragraphs = [];
      var codeSnippet = '';
      var htmlUrl = data.htmlUrl || '';

      if (!htmlUrl) {
        var blocks = data.contentBlocks || [];
        if (blocks.length > 0) {
          blocks.forEach(function (block) {
            if (block.type === 'heading' || block.type === 'paragraph') {
              paragraphs.push(block.content);
            } else if (block.type === 'list' && block.items) {
              block.items.forEach(function (item) {
                paragraphs.push('· ' + item);
              });
            } else if (block.type === 'code') {
              codeSnippet = codeSnippet
                ? codeSnippet + '\n\n' + (block.content || '')
                : (block.content || '');
            }
          });
        } else if (data.latestHtmlContent) {
          var textOnly = data.latestHtmlContent
            .replace(/<br\s*\/?>/gi, '\n')
            .replace(/<\/?[^>]+(>|$)/g, '');
          var lines = textOnly.split('\n').filter(function (line) { return line.trim(); });
          var inCode = false;
          var codeLines = [];
          for (var i = 0; i < lines.length; i++) {
            var line = lines[i].trim();
            if (line.indexOf('```') === 0) {
              if (inCode) {
                codeSnippet = codeLines.join('\n');
                codeLines = [];
              }
              inCode = !inCode;
            } else if (inCode) {
              codeLines.push(line);
            } else {
              paragraphs.push(line);
            }
          }
        }

        if (paragraphs.length === 0) {
          paragraphs.push(data.knowledgePoint || data.title || '暂无内容');
        }
      }

      that.setData({
        lessonTitle: fallbackTitle || data.title,
        htmlUrl: htmlUrl,
        articleTitle: data.articleTitle || data.title || '',
        paragraphs: paragraphs,
        codeSnippet: codeSnippet,
        bookmarked: !!data.bookmarked,
        prevLessonId: data.prevLessonId || null,
        prevLessonTitle: data.prevLessonTitle || null,
        nextLessonId: data.nextLessonId || null,
        nextLessonTitle: data.nextLessonTitle || null
      });
    }).catch(function (err) {
      console.error('[LessonContent] 加载失败:', err);
      wx.showToast({ title: '加载失败', icon: 'none' });
    });
  },

  /** webview 模式返回按钮 */
  onWebviewBack() {
    this._reportDuration();
    wx.navigateBack({ delta: 1 });
  },

  onPrev() {
    this._reportDuration();
    var prevId = this.data.prevLessonId;
    if (!prevId) {
      wx.showToast({ title: '已经是第一节', icon: 'none' });
      return;
    }
    wx.redirectTo({
      url: '/pages/learn/lesson-content/lesson-content?id=' + prevId
        + '&title=' + encodeURIComponent(this.data.prevLessonTitle || '')
    });
  },

  onNext() {
    this._reportDuration();
    var nextId = this.data.nextLessonId;
    if (!nextId) {
      wx.showToast({ title: '已经是最后一节', icon: 'none' });
      return;
    }
    wx.redirectTo({
      url: '/pages/learn/lesson-content/lesson-content?id=' + nextId
        + '&title=' + encodeURIComponent(this.data.nextLessonTitle || '')
    });
  },

  onToggleBookmark() {
    var that = this;
    var lessonId = this.data.lessonId;
    if (!lessonId) return;

    learningApi.toggleBookmark(lessonId).then(function (data) {
      var bookmarked = data ? data.bookmarked : !that.data.bookmarked;
      that.setData({ bookmarked: bookmarked });
      wx.showToast({
        title: bookmarked ? '已收藏' : '已取消收藏',
        icon: 'none'
      });
    }).catch(function (err) {
      console.error('[LessonContent] 收藏操作失败:', err);
      that.setData({ bookmarked: !that.data.bookmarked });
    });
  },

  onUnderstood() {
    this._reportDuration();
    this._submitFeedback('understood', '已标记为理解', 'success');
  },

  onHard() {
    this._reportDuration();
    this._submitFeedback('hard', '已记录，将加强复习', 'none');
  },

  _submitFeedback(feedback, toastText, toastIcon) {
    var that = this;
    var lessonId = this.data.lessonId;
    if (!lessonId) return;

    var studyDuration = Math.max(0, Math.round(that.data._accumulated));

    learningApi.recordLessonFeedback(lessonId, feedback, studyDuration).then(function () {
      wx.showToast({ title: toastText, icon: toastIcon });
      if (feedback === 'understood') {
        setTimeout(function () {
          wx.navigateBack();
        }, 800);
      }
    }).catch(function (err) {
      console.error('[LessonContent] 反馈提交失败:', err);
      wx.showToast({ title: '提交失败，请重试', icon: 'none' });
    });
  },

});
