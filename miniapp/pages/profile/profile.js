var theme = require('../../utils/theme');
var learningApi = require('../../services/learning-api');

// 直接引用 SDK 模块
var { stationery, achievement } = require('../../services/api-client');

// 等级数字 → 头衔映射（后端只返回 level 数字，无 levelTitle）
var LEVEL_TITLES = {
  1: '入门学习者',
  2: '基础探索者',
  3: '逻辑思考者',
  4: '知识达人',
  5: '编程能手',
  6: '技术大师',
  7: '智慧导师'
};

function buildLevelTitle(level) {
  var title = LEVEL_TITLES[level] || '';
  return title ? 'Lv.' + level + ' ' + title : 'Lv.' + level;
}

Page({
  data: {
    theme: 'light',
    safeTop: 88,
    safeOffset: 0,
    userInfo: {
      nickname: '',
      userId: '',
      avatar: '',
      points: 0,
      levelTitle: 'Lv.1'
    },
    streakDays: 0,
    stationeryCount: 0,
    achievementProgress: '0/0'
  },

  onLoad() {
    this.setData({ theme: theme.getEffectiveTheme() });

    var sysInfo = wx.getSystemInfoSync();
    var statusBarH = sysInfo.statusBarHeight || 44;
    var safeTopPx = statusBarH + 4;
    var safeTop = Math.round(safeTopPx * 2);
    var designStatusBarRpx = 88;
    var safeOffset = Math.max(0, safeTop - designStatusBarRpx);
    this.setData({
      safeTop: safeTop,
      safeOffset: safeOffset
    });

    this.loadUserProfile();
  },

  onShow() {
    this.setData({ theme: theme.getEffectiveTheme() });
    var app = getApp();
    if (app.globalData.userInfo) {
      this.setUserData(app.globalData.userInfo);
    }
    this.loadStats();
  },

  onThemeChange(effective) {
    this.setData({ theme: effective });
  },

  loadUserProfile() {
    var self = this;
    var app = getApp();
    if (app.globalData.userInfo) {
      this.setUserData(app.globalData.userInfo);
    }
    app.loadUserInfo().then(function (user) {
      if (user) self.setUserData(user);
    });
  },

  loadStats() {
    var self = this;

    // 连续学习天数
    learningApi.getStats().then(function (stats) {
      if (stats && stats.streakDays != null) {
        self.setData({ streakDays: stats.streakDays });
      }
    }).catch(function (err) {
      console.error('[Profile] loadStats failed:', err);
    });

    // 文具数量
    stationery.getStats().then(function (res) {
      if (res.code === 0 && res.data) {
        var count = res.data.total || res.data.count || res.data.owned || 0;
        self.setData({ stationeryCount: count });
      }
    }).catch(function (err) {
      console.error('[Profile] stationery stats failed:', err);
    });

    // 成就进度
    achievement.getStats().then(function (res) {
      if (res.code === 0 && res.data) {
        var unlocked = res.data.unlocked || res.data.completed || 0;
        var total = res.data.total || 0;
        self.setData({ achievementProgress: unlocked + '/' + total });
      }
    }).catch(function (err) {
      console.error('[Profile] achievement stats failed:', err);
    });
  },

  setUserData(data) {
    var rawId = data.id || '';
    var shortId = rawId.indexOf('-') !== -1 ? rawId.slice(rawId.lastIndexOf('-') + 1) : rawId;
    // 后端 GET /auth/me 只返回 level: number，无 levelTitle 字符串
    var levelNum = data.level || 3;
    this.setData({
      userInfo: {
        nickname: data.nickname || '',
        userId: shortId,
        avatar: data.avatarUrl || '',
        points: data.points || 0,
        levelTitle: buildLevelTitle(levelNum)
      }
    });
  },

  onEditProfile() {
    wx.navigateTo({ url: '/pages/profile/edit-profile/edit-profile' });
  },

  onDesk() {
    wx.showToast({ title: '书桌功能即将上线', icon: 'none' });
  },

  onAchievement() {
    wx.showToast({ title: '成就功能即将上线', icon: 'none' });
  },

  onPoints() {
    wx.showToast({ title: '积分明细即将上线', icon: 'none' });
  },

  onStats() {
    wx.showToast({ title: '学习统计即将上线', icon: 'none' });
  },

  onRank() {
    wx.navigateTo({ url: '/pages/rank/rank' });
  },

  onInvite() {
    wx.showToast({ title: '邀请功能即将上线', icon: 'none' });
  },

  onFavorite() {
    wx.showToast({ title: '收藏功能即将上线', icon: 'none' });
  },

  onSettings() {
    wx.navigateTo({ url: '/pages/profile/settings/settings' });
  },

  onTabChange() {}
});
