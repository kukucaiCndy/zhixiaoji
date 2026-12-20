var knowledgeApi = require('../../../services/knowledge-api');
var theme = require('../../../utils/theme');
var iconHelper = require('../../../utils/icon-helper');

Page({
  data: {
    theme: 'light',
    subjectId: '',
    subjectTitle: '科目详情',
    subjectIcon: '',
    subjectIconType: '',
    subjectIconDataUri: '',
    subjectUnlocked: true,
    learnedCount: 0,
    totalChapters: 0,
    progressPercent: 0,
    chapters: [],
    loading: true
  },

  onLoad(options) {
    this.setData({ theme: theme.getEffectiveTheme() });

    var subjectId = options.id || '';
    var subjectTitle = options.title ? decodeURIComponent(options.title) : '科目详情';
    this.setData({
      subjectId: subjectId,
      subjectTitle: subjectTitle
    });
    this.loadSubjectDetail(subjectId, subjectTitle);
  },

  onShow() {
    this.setData({ theme: theme.getEffectiveTheme() });
    if (this.data.subjectId && !this.data.loading) {
      this.loadSubjectDetail(this.data.subjectId, this.data.subjectTitle);
    }
  },

  onThemeChange(effective) {
    this.setData({ theme: effective });
  },

  loadSubjectDetail(subjectId, fallbackTitle) {
    var that = this;
    that.setData({ loading: true });

    knowledgeApi.getSubjectWithProgress(subjectId).then(function (data) {
      var unlocked = data.unlocked !== false;

      var chapters = (data.chapters || []).map(function (ch, idx) {
        // 后端返回 chapterStatus（不是 status）
        var status = ch.chapterStatus || ch.status || 'locked';

        var lessons = (ch.lessons || []).map(function (ls) {
          var lessonStatus = ls.lessonStatus || 'locked';
          return {
            id: ls.id,
            title: ls.title,
            number: ls.sortOrder != null ? ls.sortOrder + 1 : (idx + 1),
            label: '第' + (ls.sortOrder != null ? ls.sortOrder + 1 : idx + 1) + '节',
            status: lessonStatus,
            unlockHint: ls.unlockHint || ''
          };
        });

        var infoText;
        if (status === 'locked') {
          infoText = ch.unlockCondition || '完成上一章后解锁';
        } else if (status === 'completed') {
          infoText = (ch.lessonCount || lessons.length) + ' 节课 · 已学完';
        } else {
          infoText = (ch.learnedLessons || 0) + '/' + (ch.lessonCount || lessons.length) + ' 节课';
        }

        return {
          id: ch.id,
          title: ch.title,
          status: status,
          expanded: false,
          infoText: infoText,
          lessons: lessons
        };
      });

      // 默认展开第一个非 locked 章节
      for (var i = 0; i < chapters.length; i++) {
        if (chapters[i].status !== 'locked') {
          chapters[i].expanded = true;
          break;
        }
      }

      var iconType = iconHelper.iconType(data.icon);
      var iconDataUri = '';
      if (iconType === 'svg' && data.icon) {
        iconDataUri = iconHelper.svgToDataUri(data.icon);
      }

      var learnedCount = 0;
      for (var j = 0; j < chapters.length; j++) {
        if (chapters[j].status === 'completed') learnedCount++;
      }

      that.setData({
        subjectTitle: data.name || fallbackTitle,
        subjectIcon: data.icon || '',
        subjectIconType: iconType,
        subjectIconDataUri: iconDataUri,
        subjectUnlocked: unlocked,
        learnedCount: learnedCount,
        totalChapters: chapters.length,
        progressPercent: chapters.length > 0 ? Math.round(learnedCount / chapters.length * 100) : 0,
        chapters: chapters,
        loading: false
      });
    }).catch(function (err) {
      console.error('[SubjectDetail] 加载失败:', err);
      that.setData({ loading: false });
      wx.showToast({ title: '加载失败', icon: 'none' });
    });
  },

  onChapterTap(e) {
    var index = e.currentTarget.dataset.index;
    var chapters = this.data.chapters;
    var chapter = chapters[index];
    if (!chapter) return;

    if (chapter.status === 'locked') {
      wx.showToast({ title: '完成上一章后解锁', icon: 'none' });
      return;
    }

    var willExpand = !chapter.expanded;
    for (var i = 0; i < chapters.length; i++) {
      if (i !== index) chapters[i].expanded = false;
    }
    chapters[index].expanded = willExpand;
    this.setData({ chapters: chapters });
  },

  onLessonTap(e) {
    var chapterIndex = e.currentTarget.dataset.chapterIndex;
    var lessonIndex = e.currentTarget.dataset.lessonIndex;
    var chapters = this.data.chapters;
    var chapter = chapters[chapterIndex];
    if (!chapter || !chapter.lessons) return;

    var lesson = chapter.lessons[lessonIndex];
    if (!lesson) return;

    if (lesson.status === 'locked') {
      wx.showToast({ title: '完成上一节后解锁', icon: 'none' });
      return;
    }

    wx.navigateTo({
      url: '/pages/learn/lesson-content/lesson-content?id=' + lesson.id
        + '&title=' + encodeURIComponent(lesson.title)
    });
  },

});
