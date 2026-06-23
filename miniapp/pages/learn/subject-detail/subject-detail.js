var knowledgeApi = require('../../../services/knowledge-api');
var progressStore = require('../../../utils/progress-store');
var theme = require('../../../utils/theme');

Page({
  data: {
    theme: 'light',
    statusBarHeight: 44,
    navBarHeight: 48,
    dashes: new Array(20).fill(0),
    subjectId: '',
    subjectTitle: '科目详情',
    learnedCount: 0,
    totalChapters: 0,
    progressPercent: 0,
    chapters: [],
    loading: true
  },

  onLoad(options) {
    this.setData({ theme: theme.getEffectiveTheme() });
    this.initNavBar();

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

  loadSubjectDetail(subjectId, fallbackTitle) {
    var that = this;
    that.setData({ loading: true });

    knowledgeApi.getKnowledgeChapterDetail(subjectId).then(function (data) {
      var chapters = (data.chapters || []).map(function (ch) {
        // 检查本地学习进度
        var learnedCount = 0;
        var hasActive = false;
        var expanded = false;

        var lessons = [];
        if (ch.lessons) {
          lessons = ch.lessons.map(function (ls) {
            var completed = progressStore.isLessonCompleted(ls.id);
            if (completed) learnedCount++;
            var locked = false;
            // 第一课未完成且之前没有活跃的课程 = 当前学习位置
            var isLearning = !completed && !hasActive;
            if (isLearning) hasActive = true;
            return {
              id: ls.id,
              title: ls.title,
              number: ls.number || null,
              status: completed ? 'completed' : (locked ? 'locked' : (isLearning ? 'learning' : 'pending'))
            };
          });
          // 计算锁定状态
          var prevCompleted = true;
          for (var i = 0; i < lessons.length; i++) {
            if (!prevCompleted) lessons[i].status = 'locked';
            if (lessons[i].status !== 'completed') prevCompleted = false;
          }
        }

        var chapterCompleted = lessons.length > 0 && lessons.every(function (l) { return l.status === 'completed'; });
        var status = chapterCompleted ? 'completed' : (lessons.length > 0 && lessons.some(function (l) { return l.status === 'completed' || l.status === 'learning'; }) ? 'active' : 'locked');

        // 默认展开第一个 active 或第一个非 locked 的章节
        if (!expanded && status === 'active' && !that._hasExpanded) {
          expanded = true;
          that._hasExpanded = true;
        }
        if (!expanded && status !== 'locked' && !that._hasExpanded) {
          expanded = true;
          that._hasExpanded = true;
        }

        return {
          id: ch.id,
          title: ch.title,
          status: status,
          expanded: expanded,
          infoText: lessons.length + ' 节课',
          lessons: lessons
        };
      });

      that.setData({
        subjectTitle: data.name || fallbackTitle,
        learnedCount: 0,
        totalChapters: chapters.length,
        progressPercent: 0,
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

    // 切换展开/折叠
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

    // 跳转到课程内容页
    wx.navigateTo({
      url: '/pages/learn/lesson-content/lesson-content?id=' + lesson.id
        + '&title=' + encodeURIComponent(lesson.title)
    });
  },

  onBack() {
    wx.navigateBack();
  }
});
