var authService = require('../../../services/auth-service');
var theme = require('../../../utils/theme');

Page({
  data: {
    theme: 'light',
    avatarUrl: '',
    nickname: '',
    name: '',
    bio: '',
    saving: false,
    uploading: false,
    statusBarHeight: 44,
    navBarHeight: 48,
    dashes: new Array(20).fill(0)
  },

  onLoad() {
    this.setData({ theme: theme.getEffectiveTheme() });
    this.initNavBar();
    this.loadUserInfo();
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

  loadUserInfo() {
    var that = this;
    getApp().loadUserInfo().then(function (user) {
      if (user) {
        that.setData({
          avatarUrl: user.avatarUrl || '',
          nickname: user.nickname || '',
          name: user.name || '',
          bio: user.bio || ''
        });
      }
    }).catch(function () {
      var userInfo = wx.getStorageSync('userInfo') || {};
      that.setData({
        avatarUrl: userInfo.avatarUrl || '',
        nickname: userInfo.nickname || '',
        name: userInfo.name || '',
        bio: userInfo.bio || ''
      });
    });
  },

  onChooseAvatar() {
    var that = this;
    wx.chooseImage({
      count: 1,
      sizeType: ['compressed'],
      sourceType: ['album', 'camera'],
      success(chooseRes) {
        var tempPath = chooseRes.tempFilePaths[0];
        that.setData({ uploading: true });
        wx.showLoading({ title: '上传中...', mask: true });
        authService.uploadAvatar(tempPath).then(function (uploadRes) {
          wx.hideLoading();
          that.setData({ uploading: false });
          if (uploadRes.success) {
            getApp().loadUserInfo().then(function (user) {
              if (user) {
                that.setData({ avatarUrl: user.avatarUrl || '' });
              }
            });
            wx.showToast({ title: '头像已更新', icon: 'success' });
          } else {
            wx.showToast({ title: uploadRes.message || '上传失败', icon: 'none' });
          }
        }).catch(function () {
          wx.hideLoading();
          that.setData({ uploading: false });
          wx.showToast({ title: '头像上传失败', icon: 'none' });
        });
      }
    });
  },

  onEditNickname() {
    var that = this;
    wx.showModal({
      title: '修改昵称',
      content: that.data.nickname,
      editable: true,
      placeholderText: '请输入昵称',
      success(res) {
        if (res.confirm && res.content) {
          that.setData({ nickname: res.content });
        }
      }
    });
  },

  onEditName() {
    var that = this;
    wx.showModal({
      title: '修改姓名',
      content: that.data.name,
      editable: true,
      placeholderText: '请输入姓名',
      success(res) {
        if (res.confirm && res.content) {
          that.setData({ name: res.content });
        }
      }
    });
  },

  onEditBio() {
    var that = this;
    wx.showModal({
      title: '修改个性签名',
      content: that.data.bio,
      editable: true,
      placeholderText: '一句话介绍自己',
      success(res) {
        if (res.confirm && res.content) {
          that.setData({ bio: res.content });
        }
      }
    });
  },

  onSave() {
    var that = this;
    this.setData({ saving: true });
    wx.showLoading({ title: '保存中...', mask: true });
    var userInfo = getApp().globalData.userInfo || {};
    var userId = userInfo.id || userInfo._id || userInfo.userId || '';
    if (!userId) {
      wx.hideLoading();
      that.setData({ saving: false });
      wx.showToast({ title: '用户信息异常，请重新登录', icon: 'none' });
      return;
    }

    var data = {
      nickname: that.data.nickname,
      name: that.data.name,
      bio: that.data.bio,
      email: '',
      address: '',
      gender: '',
      birthday: ''
    };

    authService.updateUser(userId, data).then(function (res) {
      wx.hideLoading();
      that.setData({ saving: false });
      if (res.success) {
        wx.showToast({ title: '保存成功', icon: 'success' });
        getApp().loadUserInfo().then(function () {
          wx.navigateBack();
        });
      } else {
        wx.showToast({ title: res.message || '保存失败', icon: 'none' });
      }
    }).catch(function () {
      wx.hideLoading();
      that.setData({ saving: false });
      wx.showToast({ title: '网络异常，请重试', icon: 'none' });
    });
  },

  onBack() {
    wx.navigateBack();
  }
});
