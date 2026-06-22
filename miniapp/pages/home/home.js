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

    // === 顶部安全区：避开系统状态栏 + 微信胶囊按钮 ===
    var sysInfo = wx.getSystemInfoSync();
    var menuRect = wx.getMenuButtonBoundingClientRect();
    var statusBarH = sysInfo.statusBarHeight || 44; // 系统状态栏高度(px)
    var capsuleBottom = menuRect && menuRect.bottom ? menuRect.bottom : statusBarH;
    // 安全区顶部 = max(状态栏底部, 胶囊底部) + 安全间距(4px)
    var safeTopPx = Math.max(statusBarH, capsuleBottom) + 4;
    var safeTop = Math.round(safeTopPx * 2); // px → rpx
    this.setData({
      safeTop: safeTop,
      tabBarH: 168 // tabbar 设计高度 84px=168rpx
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
          totalPercent += (progress[i].percent || 0);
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
        // ContinueLearning v0.14.5 实际返回字段:
        // { lastLessonId, lastLessonTitle, lastChapterId, lastChapterTitle,
        //   lastSubjectId, lastSubjectName, totalStudyDays, totalLessonsCompleted }
        continueSubjectId = data.lastSubjectId || '';
        continueTitle = data.lastSubjectName || data.lastChapterTitle || '继续学习';
        var parts = [];
        if (data.lastChapterTitle) parts.push(data.lastChapterTitle);
        if (data.lastLessonTitle) parts.push(data.lastLessonTitle);
        continueDesc = parts.join(' · ');
        if (data.totalLessonsCompleted) {
          continueDesc += ' | 已学' + data.totalLessonsCompleted + '节';
        }
      }
      self.setData({
        continueTitle: continueTitle,
        continueDesc: continueDesc,
        continueSubjectId: continueSubjectId
      });
    }).catch(function (err) {
      console.error('[Home] Failed to load continue learning:', err);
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
        url: '/pages/learn/knowledge-chapters/knowledge-chapters?id=' + subjectId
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
    // 推荐的 item 可能包含 subjectId 或直接是 subject 数据
    var subjectId = item.subjectId || item.id;
    var title = item.title || '';
    if (!subjectId) return;
    wx.navigateTo({
      url: '/pages/learn/knowledge-chapters/knowledge-chapters?id=' + subjectId
        + '&title=' + encodeURIComponent(title)
    });
  },

  onTabChange() {
    // tab-bar 组件内部已处理 wx.redirectTo 导航
  }
});
