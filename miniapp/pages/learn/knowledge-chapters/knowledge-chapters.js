var knowledgeApi = require('../../../services/knowledge-api');
var progressStore = require('../../../utils/progress-store');
var theme = require('../../../utils/theme');

var CHAPTER_ICON_BG_COLORS = ['#EEF2FF', '#ECFEFF', '#FEF3C7', '#DCFCE7', '#F3E8FF', '#FCE7F3', '#FFF7ED', '#E0F2FE', '#F0FDF4', '#FEF2F2'];

Page({
  data: {
    theme: 'light',
    subjectId: '',
    subjectTitle: '',
    subjectIcon: '📖',
    subjectIconType: 'emoji',
    subjectIconBg: '#EEF2FF',
    categoryName: '',
    chapterCount: 0,
    chapters: [],
    loading: true
  },

  onLoad: function (options) {
    this.setData({ theme: theme.getEffectiveTheme() });
    var sysInfo = wx.getSystemInfoSync();
    var subjectId = options.id || '';
    var subjectTitle = options.title ? decodeURIComponent(options.title) : '科目';
    var categoryName = options.categoryName ? decodeURIComponent(options.categoryName) : '';
    this.setData({
      subjectId: subjectId,
      subjectTitle: subjectTitle,
      categoryName: categoryName,
      statusBarHeight: sysInfo.statusBarHeight || 44
    });
    this._loaded = false;
    this._loadingLessons = {}; // 防止重复加载课程
    this.loadSubjectDetail(subjectId);
  },

  onShow: function () {
    this.setData({ theme: theme.getEffectiveTheme() });
    if (!this._loaded) return;
    this.refreshLocksAndProgress();
  },

  onThemeChange: function (effective) {
    this.setData({ theme: effective });
  },

  /**
   * 从 webview 返回后刷新锁定状态和进度
   */
  refreshLocksAndProgress: function () {
    var chapters = this.data.chapters;
    if (!chapters || chapters.length === 0) return;

    chapters = progressStore.computeChapterLocks(chapters);

    for (var i = 0; i < chapters.length; i++) {
      var ch = chapters[i];
      if (ch.lessons && ch.lessons.length > 0 && !ch.lessonsLoading) {
        var completedCount = 0;
        for (var j = 0; j < ch.lessons.length; j++) {
          ch.lessons[j].completed = progressStore.isLessonCompleted(ch.lessons[j].id);
          if (ch.lessons[j].completed) completedCount++;
        }
        ch.lessons = progressStore.computeLessonLocks(ch.lessons);
        ch.progressPercent = Math.round(completedCount / ch.lessons.length * 100);
      }
    }

    this.setData({ chapters: chapters });
  },

  loadSubjectDetail: function (subjectId) {
    var self = this;
    self.setData({ loading: true });
    knowledgeApi.getKnowledgeChapterDetail(subjectId).then(function (data) {
      var chapters = (data.chapters || []).map(function (ch) {
        return {
          id: ch.id,
          title: ch.title,
          sortOrder: ch.sortOrder,
          unlockPoints: ch.unlockPoints || 0,
          expanded: false,
          lessons: [],
          lessonsLoading: false,
          progressPercent: 0,
          locked: false
        };
      });

      var iconHelper = require('../../../utils/icon-helper');
      var subjectIcon = data.icon || '📖';
      var subjectIconType = iconHelper.iconType(subjectIcon);
      if (subjectIconType === 'svg') {
        subjectIcon = iconHelper.svgToDataUri(subjectIcon);
        subjectIconType = 'image';
      }

      // 默认展开第一个未锁定章节
      var firstUnlockedIdx = -1;
      for (var i = 0; i < chapters.length; i++) {
        if (!chapters[i].locked) {
          chapters[i].expanded = true;
          firstUnlockedIdx = i;
          break;
        }
      }

      self.setData({
        subjectTitle: data.name || self.data.subjectTitle,
        subjectIcon: subjectIcon,
        subjectIconType: subjectIconType,
        subjectIconBg: CHAPTER_ICON_BG_COLORS[(data.sortOrder || 0) % CHAPTER_ICON_BG_COLORS.length],
        categoryName: self.data.categoryName || data.categoryName || '',
        chapterCount: chapters.length,
        chapters: chapters,
        loading: false
      });

      self._loaded = true;

      if (firstUnlockedIdx >= 0) {
        self.loadLessonsForChapter(chapters[firstUnlockedIdx], firstUnlockedIdx);
      }
    }).catch(function (err) {
      console.error('[KnowledgeChapters] Failed to load:', err);
      self.setData({ loading: false });
    });
  },

  loadLessonsForChapter: function (chapter, index) {
    var self = this;
    if (this._loadingLessons[index]) return;
    this._loadingLessons[index] = true;

    self.setData({
      ['chapters[' + index + '].lessonsLoading']: true
    });

    knowledgeApi.listLessons({ chapterId: chapter.id }).then(function (lessons) {
      var lessonsData = (lessons || []).map(function (ls, li) {
        return {
          id: ls.id,
          title: ls.title,
          number: ls.number || (li + 1),
          sortOrder: ls.sortOrder,
          unlockPoints: ls.unlockPoints || 0,
          locked: false,
          completed: false
        };
      });

      // 标记已完成 + 计算锁定
      var completedCount = 0;
      for (var i = 0; i < lessonsData.length; i++) {
        lessonsData[i].completed = progressStore.isLessonCompleted(lessonsData[i].id);
        if (lessonsData[i].completed) completedCount++;
      }
      lessonsData = progressStore.computeLessonLocks(lessonsData);
      var progressPercent = lessonsData.length > 0 ? Math.round(completedCount / lessonsData.length * 100) : 0;

      self.setData({
        ['chapters[' + index + '].lessons']: lessonsData,
        ['chapters[' + index + '].lessonsLoading']: false,
        ['chapters[' + index + '].progressPercent']: progressPercent,
        ['chapters[' + index + '].lessonCount']: lessonsData.length
      });

      // 重新计算所有章节锁定状态
      var chapters = self.data.chapters;
      progressStore.computeChapterLocks(chapters);
      self.setData({ chapters: chapters });
    }).catch(function (err) {
      console.error('[KnowledgeChapters] Failed to load lessons:', err);
      self.setData({
        ['chapters[' + index + '].lessonsLoading']: false
      });
    }).then(function () {
      self._loadingLessons[index] = false;
    });
  },

  onChapterTap: function (e) {
    var index = e.currentTarget.dataset.index;
    var chapters = this.data.chapters;
    var chapter = chapters[index];
    if (!chapter) return;

    if (chapter.locked) {
      wx.showToast({ title: '请先完成上一章', icon: 'none' });
      return;
    }

    var willExpand = !chapter.expanded;

    for (var i = 0; i < chapters.length; i++) {
      if (i !== index) chapters[i].expanded = false;
    }
    chapter.expanded = willExpand;

    this.setData({ chapters: chapters });

    if (willExpand && chapter.lessons.length === 0 && !chapter.lessonsLoading) {
      this.loadLessonsForChapter(chapter, index);
    }
  },

  onLessonTap: function (e) {
    var chapterIndex = e.currentTarget.dataset.chapterIndex;
    var lessonId = e.currentTarget.dataset.lessonId;
    if (chapterIndex === undefined || !lessonId) return;

    var chapters = this.data.chapters;
    var chapter = chapters[chapterIndex];
    if (!chapter || !chapter.lessons || chapter.lessons.length === 0) return;

    var lessonIndex = -1;
    var lesson = null;
    for (var i = 0; i < chapter.lessons.length; i++) {
      if (chapter.lessons[i].id === lessonId) {
        lessonIndex = i;
        lesson = chapter.lessons[i];
        break;
      }
    }
    if (!lesson) return;

    if (lesson.locked) {
      wx.showToast({ title: '请先完成前一节', icon: 'none' });
      return;
    }

    wx.navigateTo({
      url: '/pages/knowledge-card/knowledge-card?chapterId=' + chapter.id
        + '&currentLesson=' + lessonIndex
    });
  }
});
