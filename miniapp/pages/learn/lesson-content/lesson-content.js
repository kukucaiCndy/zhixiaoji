var knowledgeApi = require('../../../services/knowledge-api');
var learningApi = require('../../../services/learning-api');
var theme = require('../../../utils/theme');

Page({
  data: {
    theme: 'light',
    statusBarHeight: 44,
    navBarHeight: 48,
    dashes: new Array(20).fill(0),
    lessonId: '',
    lessonTitle: '课程内容',
    articleTitle: '',
    paragraphs: [],
    codeSnippet: '',
    bookmarked: false
  },

  onLoad(options) {
    this.setData({ theme: theme.getEffectiveTheme() });
    this.initNavBar();

    var lessonId = options.id || '';
    var lessonTitle = options.title ? decodeURIComponent(options.title) : '';
    this.setData({ lessonId: lessonId });
    this.loadLesson(lessonId, lessonTitle);
  },

  onShow() {
    this.setData({ theme: theme.getEffectiveTheme() });
  },

  onThemeChange(effective) {
    this.setData({ theme: effective });
  },

  initNavBar() {
    var systemInfo = wx.getSystemInfoSync();
    var menuButton = wx.getMenuButtonBoundingClientRect();
    var statusBarHeight = systemInfo.statusBarHeight || 44;
    var navBarHeight = (menuButton.top - statusBarHeight) * 2 + menuButton.height;
    this.setData({
      statusBarHeight: statusBarHeight,
      navBarHeight: navBarHeight || 48
    });
  },

  loadLesson(lessonId, fallbackTitle) {
    var that = this;
    knowledgeApi.getLessonDetail(lessonId).then(function (data) {
      // 解析 HTML 内容提取文本段落
      var htmlContent = data.latestHtmlContent || '';
      var paragraphs = [];
      var codeSnippet = '';

      if (htmlContent) {
        // 简单解析 HTML 提取纯文本段落和代码块
        var textOnly = htmlContent.replace(/<br\s*\/?>/gi, '\n').replace(/<\/?[^>]+(>|$)/g, '');
        var lines = textOnly.split('\n').filter(function (line) { return line.trim(); });
        // 识别代码块（```...```）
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

      that.setData({
        lessonTitle: fallbackTitle || data.title,
        articleTitle: data.title || '',
        paragraphs: paragraphs,
        codeSnippet: codeSnippet
      });
    }).catch(function (err) {
      console.error('[LessonContent] 加载失败:', err);
      wx.showToast({ title: '加载失败', icon: 'none' });
    });
  },

  onPrev() {
    wx.showToast({ title: '已经是第一节', icon: 'none' });
  },

  onNext() {
    wx.showToast({ title: '已经是最后一节', icon: 'none' });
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
      // 失败时回退到本地状态切换
      that.setData({ bookmarked: !that.data.bookmarked });
    });
  },

  onUnderstood() {
    wx.showToast({ title: '已标记为理解', icon: 'success' });
    setTimeout(function () {
      wx.navigateBack();
    }, 800);
  },

  onHard() {
    wx.showToast({ title: '已记录，将加强复习', icon: 'none' });
  },

  onBack() {
    wx.navigateBack();
  }
});
