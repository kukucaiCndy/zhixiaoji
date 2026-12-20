var knowledgeApi = require('../../../services/knowledge-api');
var theme = require('../../../utils/theme');
var iconHelper = require('../../../utils/icon-helper');

Page({
  data: {
    theme: 'light',
    categoryId: '',
    categoryName: '分类详情',
    categoryDesc: '',
    subjects: [],
    loading: true,
    unlockDialogVisible: false,
    unlockSubjectData: null
  },

  onLoad(options) {
    this.setData({ theme: theme.getEffectiveTheme() });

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

  loadCategoryDetail(categoryId) {
    var that = this;
    that.setData({ loading: true });

    knowledgeApi.getCategoryDetail(categoryId).then(function (category) {
      var subjects = category.subjects || [];

      var mapped = subjects.map(function (subj) {
        var locked = !subj.unlocked;
        var unlockPoints = subj.unlockPoints || 0;
        var iconType = iconHelper.iconType(subj.icon);
        var iconDataUri = iconType === 'svg' && subj.icon ? iconHelper.svgToDataUri(subj.icon) : '';

        return {
          id: subj.id,
          title: subj.name,
          icon: subj.icon || '',
          iconType: iconType,
          iconDataUri: iconDataUri,
          difficulty: subj.difficulty || '',
          chapterCount: subj.chapterCount || 0,
          locked: locked,
          progressText: locked ? '尚未解锁' : '难度: ' + (subj.difficulty || '初级'),
          statusText: locked ? ('解锁需 ' + unlockPoints + ' 积分') : '点击查看详情',
          buttonText: locked ? '解锁' : '进入',
          unlockPoints: unlockPoints
        };
      });

      that.setData({
        categoryName: category.name || that.data.categoryName,
        categoryDesc: category.description || '',
        subjects: mapped,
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
      this._unlockSubject(index, subject);
      return;
    }

    wx.navigateTo({
      url: '/pages/learn/subject-detail/subject-detail?id=' + subject.id
        + '&title=' + encodeURIComponent(subject.title)
        + '&categoryName=' + encodeURIComponent(this.data.categoryName)
    });
  },

  /** 弹出解锁对话框 */
  _unlockSubject(index, subject) {
    this._unlockIndex = index;
    this.setData({
      unlockDialogVisible: true,
      unlockSubjectData: subject
    });
  },

  onUnlockCancel() {
    this.setData({ unlockDialogVisible: false });
  },

  onUnlockConfirm() {
    var that = this;
    var index = this._unlockIndex;
    var subject = this.data.unlockSubjectData;
    if (!subject) return;

    this.setData({ unlockDialogVisible: false });

    knowledgeApi.unlockSubject(subject.id).then(function (data) {
      wx.showToast({ title: '解锁成功', icon: 'success' });
      var subjects = that.data.subjects;
      subjects[index].locked = false;
      subjects[index].buttonText = '进入';
      subjects[index].statusText = '点击查看详情';
      subjects[index].progressText = '难度: ' + (subjects[index].difficulty || '初级');
      that.setData({ subjects: subjects });
    }).catch(function (err) {
      console.error('[CategoryDetail] 解锁失败:', err);
      wx.showToast({ title: '积分不足或解锁失败', icon: 'none' });
    });
  }

});
