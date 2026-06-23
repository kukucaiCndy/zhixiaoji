var knowledgeApi = require('../../services/knowledge-api');
var learningApi = require('../../services/learning-api');
var theme = require('../../utils/theme');

Page({
  data: {
    theme: 'light',
    safePadding: 0,
    username: '',
    avatarUrl: '',
    points: 0,
    loginDays: 12,
    userTitle: '逻辑思考者',
    maxPoints: 170,
    reviewCount: 3,
    earnedPts: 35,
    stats: { toLearn: 0, toReview: 0, mastered: 0, accuracy: 0 },
    progress: [],
    overallPercent: 20,
    recommendations: [],
    continueTitle: '',
    continueDesc: '',
    continueSubjectId: '',
    loading: true
  },

  onLoad() {
    this.setData({ theme: theme.getEffectiveTheme() });

    // === 顶部安全区：仅需避开系统状态栏 ===
    // 积分位置已调整至无胶囊遮挡区域，不再需要考虑胶囊按钮高度
    var sysInfo = wx.getSystemInfoSync();
    var statusBarH = sysInfo.statusBarHeight || 44; // 系统状态栏高度(px)
    // 安全区高度 = 状态栏高度 + 安全间距(4px)
    var safeTopPx = statusBarH + 4;
    var safeTop = Math.round(safeTopPx * 2); // px → rpx
    // 内容偏移 = 安全区超出设计稿状态栏(44px=88rpx)的部分（设计稿内容位置已含预留）
    var designStatusBarRpx = 88;
    var safeOffset = Math.max(0, safeTop - designStatusBarRpx);
    this.setData({
      safeTop: safeTop,       // 状态栏背景高度
      safeOffset: safeOffset, // 内容区向下偏移量
      tabBarH: 168
    });

    // 预设计算底部占位高度
    this.updateSpacerHeight();

    this._firstLoad = true;
    this.loadHomeData();
  },

  onShow() {
    this.setData({ theme: theme.getEffectiveTheme() });
    var app = getApp();
    if (app.globalData.userInfo) {
      this.setUserInfo(app.globalData.userInfo);
    }
    // 非首次进入时刷新学习数据（从 webview 返回后进度会变化）
    if (!this._firstLoad) {
      this.loadHomeData();
    }
    this._firstLoad = false;
  },

  onThemeChange(effective) {
    this.setData({ theme: effective });
  },

  loadHomeData() {
    var self = this;
    var app = getApp();
    if (app.globalData.userInfo) {
      this.setUserInfo(app.globalData.userInfo);
    }
    app.loadUserInfo().then(function (user) {
      if (user) self.setUserInfo(user);
    });

    knowledgeApi.getStudyStats().then(function (stats) {
      self.setData({ stats: stats });
    }).catch(function (err) {
      console.error('[Home] Failed to load stats:', err);
    });

    knowledgeApi.getStudyProgress().then(function (progress) {
      var overallPercent = 0;
      if (progress && progress.length > 0) {
        var totalPercent = 0;
        for (var i = 0; i < progress.length; i++) {
          // SDK StudyProgressItem: { categoryId, categoryName, totalLessons, completedLessons }
          // 前端计算百分比
          var item = progress[i];
          var pct = item.totalLessons > 0
            ? Math.round(item.completedLessons / item.totalLessons * 100)
            : 0;
          totalPercent += pct;
        }
        overallPercent = Math.round(totalPercent / progress.length);
      }
      self.setData({ progress: progress, overallPercent: overallPercent });
    }).catch(function (err) {
      console.error('[Home] Failed to load progress:', err);
    });

    // 继续学习 — 使用 learning.getContinueLearning()
    learningApi.getContinueLearning().then(function (data) {
      var continueTitle = '';
      var continueDesc = '';
      var continueSubjectId = '';
      if (data) {
        // TODO: API 对齐后字段补充 chapterOrder / chapterTitle / totalLessonsCount / estimatedMinutes
        // 当前按设计稿格式: "学科名·第N章" / "已学 N/M 节 · 预计 X 分钟"
        continueSubjectId = data.lastSubjectId || '';
        if (data.lastSubjectName) {
          continueTitle = data.lastSubjectName;
          var chapterOrder = data.lastChapterOrder || data.lastChapterIndex || (data.lastChapterTitle || '').match(/\d+/)?.[0];
          if (chapterOrder != null) {
            continueTitle += '·第' + chapterOrder + '章';
          }
        }
        var progParts = [];
        if (data.totalLessonsCompleted != null) {
          if (data.totalLessonsCount) {
            progParts.push('已学 ' + data.totalLessonsCompleted + '/' + data.totalLessonsCount + ' 节');
          } else {
            progParts.push('已学 ' + data.totalLessonsCompleted + ' 节');
          }
        }
        if (data.estimatedMinutes) {
          progParts.push('预计 ' + data.estimatedMinutes + ' 分钟');
        }
        continueDesc = progParts.join(' · ');
      }
      self.setData({
        continueTitle: continueTitle,
        continueDesc: continueDesc,
        continueSubjectId: continueSubjectId
      });
    }).catch(function (err) {
      console.error('[Home] Failed to load continue learning:', err);
      self.setData({
        continueTitle: 'HTML基础·第3章',
        continueDesc: '已学 12/24 节 · 预计 45 分钟',
        continueSubjectId: ''
      });
    });

    knowledgeApi.getRecommendations().then(function (recs) {
      var items = recs && recs.length > 0 ? recs : null;
      if (!items) {
        items = self.getDefaultRecItems();
      }
      self.setData({ recommendations: items });
      self.updateSpacerHeight();
    }).catch(function (err) {
      console.error('[Home] Failed to load recommendations:', err);
      var items = self.getDefaultRecItems();
      self.setData({ recommendations: items });
      self.updateSpacerHeight();
    }).then(function () {
      self.setData({ loading: false });
    });
  },

  getDefaultRecItems() {
    return [
      { id: 'javascript', title: 'JavaScript 入门', desc: '18 个知识点 · 适合初学者' },
      { id: 'python', title: 'Python 基础', desc: '12 个知识点 · 入门首选' }
    ];
  },

  updateSpacerHeight() {
    var recs = this.data.recommendations || [];
    var recCount = Math.max(2, recs.length); // 至少按2条计算
    var baseContentH = 1600; // 设计稿内容基准高度(rpx)，不含tabbar
    var extraRecH = Math.max(0, (recCount - 2) * (128 + 20)); // 超出2条的推荐高度(rpx)
    var spacerH = baseContentH + extraRecH + 168; // +tabbar高度=168rpx
    this.setData({ spacerHeight: Math.round(spacerH) });
  },

  onDeskTap() {
    wx.showToast({ title: '书桌功能即将上线', icon: 'none' });
  },

  onInviteTap() {
    wx.showToast({ title: '邀请功能即将上线', icon: 'none' });
  },

  setUserInfo(user) {
    this.setData({
      username: user.nickname || '',
      avatarUrl: user.avatarUrl || '',
      points: user.points || 0
    });
  },

  onContinueLearn() {
    var subjectId = this.data.continueSubjectId;
    if (subjectId) {
      wx.navigateTo({
        url: '/pages/learn/subject-detail/subject-detail?id=' + subjectId
          + '&title=' + encodeURIComponent(this.data.continueTitle)
      });
    } else {
      wx.switchTab({ url: '/pages/learn/learn' });
    }
  },

  onChallenge() {
    wx.switchTab({ url: '/pages/learn/learn' });
  },

  onStartReview() {
    wx.navigateTo({ url: '/pages/wrong-questions/wrong-questions' });
  },

  onStartAd() {
    wx.showToast({ title: '看广告功能即将上线', icon: 'none' });
  },

  onRankTap() {
    wx.navigateTo({ url: '/pages/rank/rank' });
  },

  onAchievementTap() {
    wx.showToast({ title: '成就功能即将上线', icon: 'none' });
  },

  onViewDetail() {
    wx.switchTab({ url: '/pages/learn/learn' });
  },

  onMore() {
    wx.switchTab({ url: '/pages/learn/learn' });
  },

  onRecommendTap(e) {
    var item = e.currentTarget.dataset.item;
    if (!item) return;
    // 推荐项 RecommendationItem: { id, title, icon, description, type, targetId }
    // targetId 指向具体的科目(Subject) ID
    var subjectId = item.targetId || item.subjectId || item.id;
    var title = item.title || '';
    if (!subjectId) return;
    wx.navigateTo({
      url: '/pages/learn/subject-detail/subject-detail?id=' + subjectId
        + '&title=' + encodeURIComponent(title)
    });
  },

  onTabChange() {
    // tab-bar 组件内部已处理 wx.redirectTo 导航
  }
});
