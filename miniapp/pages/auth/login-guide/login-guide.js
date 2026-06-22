var authService = require('../../../services/auth-service');
var STORAGE_KEYS = require('../../../utils/constants').STORAGE_KEYS;
var theme = require('../../../utils/theme');

Page({
  data: {
    theme: 'light',
    logging: false
  },

  onLoad() {
    this.setData({ theme: theme.getEffectiveTheme() });
    var guideShown = wx.getStorageSync(STORAGE_KEYS.GUIDE_SHOWN);
    if (guideShown) {
      this.goHome();
    }
  },

  onShow() {
    this.setData({ theme: theme.getEffectiveTheme() });
  },

  onThemeChange(effective) {
    this.setData({ theme: effective });
  },

  // 微信一键登录 — 直接用 code 换 token，绑定 openid
  onWxLogin() {
    if (this.data.logging) return;
    var that = this;
    this.setData({ logging: true });

    // 每次点击都重新获取 code，避免 code 过期（B）
    wx.login({
      success: function (res) {
        if (!res.code) {
          that.setData({ logging: false });
          wx.showToast({ title: '获取登录凭证失败', icon: 'none' });
          return;
        }
        that.processLogin(res.code);
      },
      fail: function () {
        that.setData({ logging: false });
        wx.showToast({ title: '微信登录失败', icon: 'none' });
      }
    });
  },

  // 处理登录流程
  processLogin(code) {
    var that = this;

    authService.miniappLogin(code).then(function (result) {
      // 登录失败 — 不跳转，提示用户（C）
      if (!result.success) {
        that.setData({ logging: false });
        wx.showToast({ title: result.message || '登录失败', icon: 'none' });
        return;
      }

      // 登录成功，标记引导完成
      wx.setStorageSync(STORAGE_KEYS.GUIDE_SHOWN, true);

      // 拉取最新用户信息（失败不影响跳转）
      getApp().loadUserInfo().catch(function () {});

      // 首次登录引导选择兴趣偏好，已选过则直接进首页（A）
      var prefs = wx.getStorageSync(STORAGE_KEYS.USER_PREFERENCES);
      if (prefs && prefs.length) {
        that.goHome();
      } else {
        that.goUserSetup();
      }
    }).catch(function (err) {
      // 网络异常等非业务错误 — 不跳转（C）
      that.setData({ logging: false });
      console.error('登录失败:', err);
      wx.showToast({ title: '登录失败，请重试', icon: 'none' });
    });
  },

  // 游客模式
  onGuestLogin() {
    wx.setStorageSync(STORAGE_KEYS.GUIDE_SHOWN, true);
    var guestInfo = { nickname: '游客', isGuest: true };
    getApp().setUserInfo(guestInfo);
    this.goHome();
  },

  goHome() {
    wx.reLaunch({ url: '/pages/home/home' });
  },

  goUserSetup() {
    wx.reLaunch({ url: '/pages/auth/user-setup/user-setup' });
  },

  onTapAgreement() {
    wx.navigateTo({ url: '/pages/agreement/agreement?type=user' });
  },

  onTapPrivacy() {
    wx.navigateTo({ url: '/pages/agreement/agreement?type=privacy' });
  }
});
