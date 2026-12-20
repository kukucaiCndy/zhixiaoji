var authService = require('../../../services/auth-service');
var { profile } = require('../../../services/api-client');
var theme = require('../../../utils/theme');

Page({
  data: {
    theme: 'light',
    avatarUrl: '',
    nickname: '',
    name: '',
    bio: '',
    saving: false,
    // 待上传的头像临时路径（用户选择后、提交前仅本地预览）
    pendingAvatarPath: ''
  },

  onLoad() {
    this.setData({ theme: theme.getEffectiveTheme() });
    this.loadUserInfo();
  },

  onShow() {
    this.setData({ theme: theme.getEffectiveTheme() });
  },

  onThemeChange(effective) {
    this.setData({ theme: effective });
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

  // 仅选择头像，本地预览，不调用后端接口
  onChooseAvatar(e) {
    var tempPath = e.detail.avatarUrl;
    if (!tempPath) return;
    this.setData({
      avatarUrl: tempPath,
      pendingAvatarPath: tempPath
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
    if (this.data.saving) return;
    this.setData({ saving: true });
    wx.showLoading({ title: '保存中...', mask: true });

    // 1. 若用户更换了头像，先上传头像，再更新资料
    if (this.data.pendingAvatarPath) {
      authService.uploadAvatar(this.data.pendingAvatarPath).then(function (uploadRes) {
        if (uploadRes.success && uploadRes.avatarUrl) {
          // 上传成功，用后端返回的 URL 更新头像显示
          that.setData({
            avatarUrl: uploadRes.avatarUrl,
            pendingAvatarPath: ''
          });
          that.updateProfile();
        } else {
          wx.hideLoading();
          that.setData({ saving: false });
          wx.showToast({ title: uploadRes.message || '头像上传失败', icon: 'none' });
        }
      }).catch(function () {
        wx.hideLoading();
        that.setData({ saving: false });
        wx.showToast({ title: '头像上传失败', icon: 'none' });
      });
      return;
    }

    // 2. 无头像变更，直接更新资料
    this.updateProfile();
  },

  updateProfile() {
    var that = this;
    // SDK profile.updateProfile() 无需传 userId，从 Token 自动获取
    profile.updateProfile(
      that.data.nickname,
      null,   // email
      null,   // address
      that.data.bio,
      null,   // gender
      null,   // birthday
      that.data.name
    ).then(function (res) {
      wx.hideLoading();
      that.setData({ saving: false });
      if (res.code === 0) {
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
  }
});
