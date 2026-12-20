var theme = require('../../utils/theme');
var learningApi = require('../../services/learning-api');

// SDK v0.15.8: auth.getProfile() → UserProfile (仅基础信息)
//   profile.getProfile() → FullUserProfile (含 level/levelTitle/points/streakDays)
var { stationery, achievement, profile } = require('../../services/api-client');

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
    this.loadUserProfile();
    this.loadStats();
  },

  onThemeChange(effective) {
    this.setData({ theme: effective });
  },

  loadUserProfile() {
    var self = this;
    // SDK v0.15.8 profile.getProfile() → FullUserProfile { id, nickname, avatarUrl,
    //   level, levelTitle, points, streakDays, ... }
    profile.getProfile().then(function (res) {
      if (res.code === 0 && res.data) {
        self.setUserData(res.data);
      }
    }).catch(function (err) {
      console.error('[Profile] loadProfile failed:', err);
    });
  },

  loadStats() {
    var self = this;

    // 连续学习天数
    // SDK learning.getStats() → LearningStats { streakDays, ... }
    learningApi.getStats().then(function (stats) {
      if (stats && stats.streakDays != null) {
        self.setData({ streakDays: stats.streakDays });
      }
    }).catch(function (err) {
      console.error('[Profile] loadStats failed:', err);
    });

    // 文具数量
    // SDK stationery.getStats() → StationeryStats { totalCount, common, rare, high, legend }
    stationery.getStats().then(function (res) {
      if (res.code === 0 && res.data) {
        self.setData({ stationeryCount: res.data.totalCount || 0 });
      }
    }).catch(function (err) {
      console.error('[Profile] stationery stats failed:', err);
    });

    // 成就进度
    // SDK achievement.getStats() → AchievementStats { total, unlocked, progress }
    achievement.getStats().then(function (res) {
      if (res.code === 0 && res.data) {
        var unlocked = res.data.unlocked || 0;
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
    // SDK v0.15.8 FullUserProfile: { id, nickname, avatarUrl, level, levelTitle, points, streakDays }
    this.setData({
      userInfo: {
        nickname: data.nickname || '',
        userId: shortId,
        avatar: data.avatarUrl || '',
        points: data.points || 0,
        levelTitle: data.levelTitle || ('Lv.' + (data.level || 1))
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
