var knowledgeApi = require('../../../services/knowledge-api');
var theme = require('../../../utils/theme');

Page({
  data: {
    theme: 'light',
    statusBarHeight: 44,
    navBarHeight: 48,
    dashes: new Array(20).fill(0),
    categoryId: '',
    categoryName: '分类详情',
    categoryDesc: '',
    subjects: [],
    loading: true
  },

  onLoad(options) {
    this.setData({ theme: theme.getEffectiveTheme() });
    this.initNavBar();

    var categoryId = options.id || '';
    var categoryName = options.name ? decodeURIComponent(options.name) : '分类详情';
    this.setData({
      categoryId: categoryId,
      categoryName: categoryName
    });
    this.loadCategoryDetail(categoryId);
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

  loadCategoryDetail(categoryId) {
    var that = this;
    that.setData({ loading: true });

    knowledgeApi.getCategoryDetail(categoryId).then(function (data) {
      var subjects = (data.subjects || []).map(function (subj) {
        var locked = subj.status !== 'published';
        var unlockPoints = 200;

        return {
          id: subj.id,
          title: subj.name,
          icon: subj.icon || null,
          difficulty: subj.difficulty || '',
          locked: locked,
          progressText: locked ? '尚未解锁' : '难度: ' + (subj.difficulty || '初级'),
          statusText: locked ? ('解锁需 ' + unlockPoints + ' 积分') : '点击查看详情',
          buttonText: locked ? '解锁' : '进入',
          unlockPoints: unlockPoints
        };
      });

      that.setData({
        categoryName: data.name || that.data.categoryName,
        categoryDesc: data.description || '',
        subjects: subjects,
        loading: false
      });
    }).catch(function (err) {
      that.setData({ loading: false });
      console.error('[CategoryDetail] 加载失败:', err);
      wx.showToast({ title: '加载失败', icon: 'none' });
    });
  },

  onSubjectTap(e) {
    var index = e.currentTarget.dataset.index;
    var subject = this.data.subjects[index];
    if (!subject) return;

    if (subject.locked) {
      wx.showToast({ title: '解锁需 ' + subject.unlockPoints + ' 积分', icon: 'none' });
      return;
    }

    wx.navigateTo({
      url: '/pages/learn/subject-detail/subject-detail?id=' + subject.id
        + '&title=' + encodeURIComponent(subject.title)
        + '&categoryName=' + encodeURIComponent(this.data.categoryName)
    });
  },

  onBack() {
    wx.navigateBack();
  }
});
