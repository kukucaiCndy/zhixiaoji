var knowledgeApi = require('../../services/knowledge-api');
var learningApi = require('../../services/learning-api');
var taskService = require('../../services/task-service');
var authService = require('../../services/auth-service');
var theme = require('../../utils/theme');

// HOME 聚合接口（SDK v0.15.5 新增，替代 level/review/points/challenge/ad 5 个独立请求）
var { home } = require('../../services/api-client');

// 从 DailyTask[] 中查找指定 type 的任务
function _findTask(tasks, type) {
  if (!Array.isArray(tasks)) return null;
  for (var i = 0; i < tasks.length; i++) {
    if (tasks[i].type === type) return tasks[i];
  }
  return null;
}

// 等级兜底映射（SDK LevelInfo 已返回 levelTitle，此处仅作 API 失败兜底）
var LEVEL_TITLES = {
  1: '入门学习者', 2: '基础探索者', 3: '逻辑思考者',
  4: '知识达人', 5: '编程能手', 6: '技术大师', 7: '智慧导师'
};
function buildLevelTitle(levelNum) {
  var t = LEVEL_TITLES[levelNum] || '';
  return t ? 'Lv.' + levelNum + ' ' + t : 'Lv.' + levelNum;
}

Page({
  data: {
    theme: 'light',
    safePadding: 0,
    username: '',
    avatarUrl: '',
    points: 0,
    userLevel: 3,
    loginDays: 12,
    userTitle: '逻辑思考者',
    maxPoints: 170,
    reviewCount: 3,
    earnedPts: 35,
    overallPercent: 20,
    recommendations: [],
    continueTitle: '',
    continueDesc: '',
    continueSubjectId: '',
    loading: true,
    // 任务卡片状态
    checkinDone: false,
    checkinPoints: 15,
    challengeDone: false,
    challengePoints: 5,
    challengeAvailable: true,
    adRemaining: 5,
    adPointsPer: 30,
    taskLoading: { checkin: false, challenge: false, ad: false }
  },

  onLoad() {
    this.setData({ theme: theme.getEffectiveTheme() });

    // === 顶部安全区：仅需避开系统状态栏 ===
    // 积分位置已调整至无胶囊遮挡区域，不再需要考虑胶囊按钮高度
    var sysInfo = (typeof wx.getWindowInfo === 'function')
      ? wx.getWindowInfo()
      : wx.getSystemInfoSync();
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
    // app.onLaunch 已通过 auth.getProfile() 加载用户信息并缓存到 globalData
    if (app.globalData.userInfo) {
      this.setUserInfo(app.globalData.userInfo);
    }

    // HOME 聚合接口（替代 level/review/points/challenge/ad 5 个请求）
    // SDK v0.15.7 HomeDashboard 新增 balance（当前积分余额）
    // { balance, level, levelTitle, streakDays, pendingReviewCount,
    //   dailyTasks[], maxDailyPoints, earnedPoints,
    //   challenge: { available, rewardPoints, completed, sessionId },
    //   ad: { remaining, maxPerDay, rewardPoints } }
    home.getDashboard().then(function (res) {
      if (res.code === 0 && res.data) {
        var d = res.data;
        var lv = d.level || self.data.userLevel;
        var title = d.levelTitle || buildLevelTitle(lv);
        var maxPts = d.maxDailyPoints || 170;
        var earnedPts = d.earnedPoints || 0;
        var pct = maxPts > 0 ? Math.round(earnedPts / maxPts * 100) : 0;

        // 签到任务（从 dailyTasks 中查找 checkin）
        var checkinTask = _findTask(d.dailyTasks, 'checkin') || {};

        self.setData({
          points: d.balance || 0,          // SDK v0.15.7 新增：当前积分余额
          userLevel: lv,
          userTitle: title,
          loginDays: d.streakDays || 0,
          reviewCount: d.pendingReviewCount || 0,
          maxPoints: maxPts,
          earnedPts: earnedPts,
          overallPercent: pct,
          checkinDone: checkinTask.status === 'completed',
          checkinPoints: checkinTask.points != null ? checkinTask.points : 15,
          challengeDone: !!(d.challenge && d.challenge.completed),
          challengePoints: (d.challenge && d.challenge.rewardPoints != null) ? d.challenge.rewardPoints : 5,
          challengeAvailable: !!(d.challenge && d.challenge.available),
          adRemaining: (d.ad && d.ad.remaining != null) ? d.ad.remaining : 5,
          adPointsPer: (d.ad && d.ad.rewardPoints != null) ? d.ad.rewardPoints : 30
        });
      }
    }).catch(function (err) {
      if (authService.handle401OrLogout(err)) return;
      console.error('[Home] Failed to load dashboard:', err);
    });

    // 继续学习（独立刷新场景，保留）
    learningApi.getContinueLearning().then(function (data) {
      var continueTitle = '';
      var continueDesc = '';
      var continueSubjectId = '';
      if (data) {
        continueSubjectId = data.lastSubjectId || '';
        if (data.lastSubjectName) {
          continueTitle = data.lastSubjectName;
          var chapterOrder = data.lastChapterOrder || (data.lastChapterTitle || '').match(/\d+/);
          chapterOrder = Array.isArray(chapterOrder) ? chapterOrder[0] : chapterOrder;
          if (chapterOrder != null) {
            continueTitle += '·第' + chapterOrder + '章';
          } else if (data.lastChapterTitle) {
            continueTitle += '·' + data.lastChapterTitle;
          }
        }
        var progParts = [];
        if (data.totalLessonsCompleted != null) {
          if (data.totalLessonsCount != null) {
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
      if (authService.handle401OrLogout(err)) return;
      console.error('[Home] Failed to load continue learning:', err);
    });

    // 推荐内容
    knowledgeApi.getRecommendations().then(function (recs) {
      var items = recs && recs.length > 0 ? recs : null;
      if (!items) {
        items = self.getDefaultRecItems();
      }
      self.setData({ recommendations: items });
      self.updateSpacerHeight();
    }).catch(function (err) {
      if (authService.handle401OrLogout(err)) return;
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
      { id: 'javascript', title: 'JavaScript 入门', description: '18 个知识点 · 适合初学者', targetId: '' },
      { id: 'python', title: 'Python 基础', description: '12 个知识点 · 入门首选', targetId: '' }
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
    // SDK v0.15.8 auth.getProfile() → UserProfile 不含 level/points
    // level/points 由 HomeDashboard 提供
    this.setData({
      username: user.nickname || '',
      avatarUrl: user.avatarUrl || ''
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
      wx.redirectTo({ url: '/pages/learn/learn' });
    }
  },

  onCheckin() {
    var self = this;
    if (self.data.checkinDone) {
      wx.showToast({ title: '今日已签到', icon: 'none' });
      return;
    }
    self.setData({ 'taskLoading.checkin': true });
    taskService.doCheckin().then(function (res) {
      self.setData({ 'taskLoading.checkin': false });
      if (res.success) {
        self.setData({ checkinDone: true });
        wx.showToast({ title: '+' + res.points + ' 积分', icon: 'success' });
        // 刷新用户积分
        var app = getApp();
        app.loadUserInfo().then(function (user) {
          if (user) self.setUserInfo(user);
        });
      } else {
        wx.showToast({ title: res.message, icon: 'none' });
      }
    }).catch(function () {
      self.setData({ 'taskLoading.checkin': false });
      wx.showToast({ title: '签到失败，请重试', icon: 'none' });
    });
  },

  onChallenge() {
    var self = this;
    if (self.data.challengeDone) {
      wx.showToast({ title: '今日已完成挑战', icon: 'none' });
      return;
    }
    self.setData({ 'taskLoading.challenge': true });
    taskService.startChallenge().then(function (res) {
      self.setData({ 'taskLoading.challenge': false });
      if (res.success) {
        var questionsStr = encodeURIComponent(JSON.stringify(res.questions || []));
        wx.navigateTo({
          url: '/pages/quiz/quiz?mode=daily_challenge'
            + '&sessionId=' + res.sessionId
            + '&questions=' + questionsStr
        });
      } else {
        wx.showToast({ title: res.message, icon: 'none' });
      }
    }).catch(function () {
      self.setData({ 'taskLoading.challenge': false });
      wx.redirectTo({ url: '/pages/learn/learn' });
    });
  },

  onStartAd() {
    var self = this;
    if (self.data.adRemaining <= 0) {
      wx.showToast({ title: '今日广告次数已用完', icon: 'none' });
      return;
    }
    self.setData({ 'taskLoading.ad': true });
    // TODO: Phase 7 接入微信激励视频广告
    // 当前直接调用后端上报 API
    taskService.reportAd().then(function (res) {
      self.setData({ 'taskLoading.ad': false });
      if (res.success) {
        // 本地递减剩余次数（后端 ad.report 不返回 remaining，需刷新 getDailyCount）
        self.setData({ adRemaining: Math.max(0, self.data.adRemaining - 1) });
        wx.showToast({ title: '+' + res.points + ' 积分', icon: 'success' });
        var app = getApp();
        app.loadUserInfo().then(function (user) {
          if (user) self.setUserInfo(user);
        });
      } else {
        wx.showToast({ title: res.message, icon: 'none' });
      }
    }).catch(function () {
      self.setData({ 'taskLoading.ad': false });
      wx.showToast({ title: '领取失败，请重试', icon: 'none' });
    });
  },

  onStartReview() {
    wx.navigateTo({ url: '/pages/wrong-questions/wrong-questions' });
  },

  onRankTap() {
    wx.navigateTo({ url: '/pages/rank/rank' });
  },

  onAchievementTap() {
    wx.showToast({ title: '成就功能即将上线', icon: 'none' });
  },

  onViewDetail() {
    wx.redirectTo({ url: '/pages/learn/learn' });
  },

  onMore() {
    wx.redirectTo({ url: '/pages/learn/learn' });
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
