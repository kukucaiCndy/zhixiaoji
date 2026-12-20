var theme = require('../../../utils/theme');
var authService = require('../../../services/auth-service');

Page({
  data: {
    theme: 'light',
    notificationTime: '每日09:00',
    themeLabel: '暖纸',
    reviewIntervalLabel: '默认',
    darkModeLabel: '关闭',
    version: 'v1.0.0'
  },

  onLoad() {
    this.loadTheme();
    this.loadUserInfo();
  },

  onShow() {
    this.loadTheme();
  },

  onThemeChange(effective) {
    this.setData({ theme: effective });
  },

  loadTheme() {
    var mode = theme.getUserTheme();
    var effective = theme.getEffectiveTheme();
    var labelMap = { auto: '跟随系统', light: '暖纸', dark: '暗色' };
    var darkModeMap = { on: '开启', off: '关闭' };
    this.setData({
      theme: effective,
      themeLabel: labelMap[mode] || '暖纸',
      darkModeLabel: darkModeMap[mode] || '关闭'
    });
  },

  loadUserInfo() {
    var storage = require('../../../utils/storage');
    var constants = require('../../../utils/constants');
    var userInfo = storage.getSync(constants.STORAGE_KEYS.USER_INFO);
    if (userInfo && userInfo.version) {
      this.setData({ version: userInfo.version });
    }
  },

  onTapNotification() {
    wx.showToast({ title: '功能开发中', icon: 'none' });
  },

  showThemePicker() {
    var self = this;
    var items = ['暖纸', '暗色', '跟随系统'];
    wx.showActionSheet({
      itemList: items,
      success: function (res) {
        var modes = ['light', 'dark', 'auto'];
        var labels = ['暖纸', '暗色', '跟随系统'];
        var mode = modes[res.tapIndex];
        if (mode) {
          var effective = theme.setTheme(mode);
          self.setData({
            theme: effective,
            themeLabel: labels[res.tapIndex]
          });
        }
      }
    });
  },

  onTapReviewInterval() {
    wx.showToast({ title: '功能开发中', icon: 'none' });
  },

  onTapDarkMode() {
    this.showThemePicker();
  },

  onTapPrivacy() {
    wx.showToast({ title: '功能开发中', icon: 'none' });
  },

  onTapAbout() {
    wx.showToast({ title: '知晓记 v1.0.0', icon: 'none' });
  },

  onLogout() {
    var that = this;
    wx.showModal({
      title: '提示',
      content: '确定要退出登录吗？',
      success: function (res) {
        if (res.confirm) {
          authService.logout().then(function () {
            wx.redirectTo({ url: '/pages/auth/login-guide/login-guide' });
          }).catch(function () {
            wx.redirectTo({ url: '/pages/auth/login-guide/login-guide' });
          });
        }
      }
    });
  }
});
