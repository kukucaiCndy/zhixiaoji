/**
 * API 客户端配置
 * 使用 @zhixiaoji/api-sdk-wechat 创建微信小程序专用客户端
 * 需先在开发者工具中执行: 工具 → 构建 npm
 *
 * SDK v0.15.0 使用 host 参数指向 core-service（12302），
 * 所有 API 请求统一由 core-service 代理转发到对应微服务。
 */

const { createWechatApiClient, setLoggerEnabled } = require('@zhixiaoji/api-sdk-wechat');
var storage = require('../utils/storage');

// 按环境控制 SDK 日志：开发/体验环境开启，正式环境关闭
var _envVersion = (typeof __wxConfig !== 'undefined' && __wxConfig.envVersion) || 'develop';
setLoggerEnabled(_envVersion !== 'release');

// 环境配置（host 指向 core-service，SDK 自动拼接 /api/v1）
var ENV_CONFIG = {
  development: {
    host: 'http://192.168.16.129:12302',
    timeout: 10000
  },
  test: {
    host: 'https://api-test.zhixiaoji.com',
    timeout: 10000
  },
  production: {
    host: 'https://api.zhixiaoji.com',
    timeout: 10000
  }
};

// 当前环境（基于微信运行环境自动判断）
var CURRENT_ENV = (function () {
  var v = (typeof __wxConfig !== 'undefined' && __wxConfig.envVersion) || 'develop';
  if (v === 'release') return 'production';
  if (v === 'trial') return 'test';
  return 'development';
})();
var config = ENV_CONFIG[CURRENT_ENV];

// 创建 API 客户端（SDK 自动拼接 host + /api/v1）
var _refreshing = false;

var apiClient = createWechatApiClient({
  host: config.host,
  timeout: config.timeout,
  onAuthError: function () {
    // 防止并发刷新
    if (_refreshing) return;
    _refreshing = true;

    console.log('[Auth] Token 过期(onAuthError)，尝试刷新...');
    var refreshTokenVal = storage.getRefreshToken();
    if (!refreshTokenVal) {
      console.log('[Auth] 无刷新令牌，跳转登录页');
      _refreshing = false;
      storage.clearTokens();
      storage.clearUserInfo();
      wx.reLaunch({ url: '/pages/auth/login-guide/login-guide' });
      return;
    }

    apiClient.auth.refreshToken(refreshTokenVal).then(function (res) {
      _refreshing = false;
      if (res.code === 0 && res.data) {
        var newToken = res.data.accessToken;
        var newRefreshToken = res.data.refreshToken;
        if (newToken) {
          apiClient.setToken(newToken);
          storage.setToken(newToken);  // 持久化到 storage
          storage.setRefreshToken(newRefreshToken || refreshTokenVal);
          console.log('[Auth] Token 刷新成功');
        }
      } else {
        console.log('[Auth] 刷新失败，跳转登录页');
        storage.clearTokens();
        storage.clearUserInfo();
        wx.reLaunch({ url: '/pages/auth/login-guide/login-guide' });
      }
    }).catch(function (err) {
      _refreshing = false;
      console.error('[Auth] 刷新异常:', err);
      storage.clearTokens();
      storage.clearUserInfo();
      wx.reLaunch({ url: '/pages/auth/login-guide/login-guide' });
    });
  }
});

module.exports = {
  apiClient,
  auth: apiClient.auth,
  knowledge: apiClient.knowledge,
  learning: apiClient.learning,
  points: apiClient.points,
  level: apiClient.level,
  challenge: apiClient.challenge,
  ad: apiClient.ad,
  profile: apiClient.profile,
  quiz: apiClient.quiz,
  wrongQuestion: apiClient.wrongQuestion,
  review: apiClient.review,
  stationery: apiClient.stationery,
  leaderboard: apiClient.leaderboard,
  achievement: apiClient.achievement,
  invite: apiClient.invite,
  preference: apiClient.preference,
  config: apiClient.config,
  home: apiClient.home,
  setToken: apiClient.setToken,
  clearToken: apiClient.clearToken,
  host: config.host,
  env: CURRENT_ENV
};
