/**
 * 认证服务层
 * 封装用户认证相关 API 调用
 */

const { auth, setToken, clearToken, profile } = require('./api-client');
const storage = require('../utils/storage');
const { STORAGE_KEYS } = require('../utils/constants');

/**
 * 微信小程序登录
 */
async function miniappLogin(code) {
  try {
    const result = await auth.miniappLogin(code);
    
    if (result.code === 0 && result.data) {
      const { accessToken, refreshToken, user } = result.data;
      
      setToken(accessToken);
      storage.setSync(STORAGE_KEYS.USER_INFO, user);
      storage.setSync(STORAGE_KEYS.REFRESH_TOKEN, refreshToken);
      
      return {
        success: true,
        data: result.data,
        message: '登录成功'
      };
    }
    
    return {
      success: false,
      data: null,
      message: result.message || '登录失败'
    };
  } catch (error) {
    console.error('登录失败:', error);
    return {
      success: false,
      data: null,
      message: error.message || '网络错误，请重试'
    };
  }
}

/**
 * 刷新 Token
 */
async function refreshToken() {
  try {
    const refreshTokenVal = storage.getRefreshToken();
    
    if (!refreshTokenVal) {
      return { success: false, message: '无刷新令牌' };
    }
    
    const result = await auth.refreshToken(refreshTokenVal);
    
    if (result.code === 0 && result.data) {
      const { accessToken, refreshToken: newRefreshToken } = result.data;
      setToken(accessToken);
      storage.setToken(accessToken);  // 持久化到 storage（下次启动可用）
      storage.setSync(STORAGE_KEYS.REFRESH_TOKEN, newRefreshToken);
      return { success: true, data: result.data };
    }
    
    return { success: false, message: result.message || '刷新失败' };
  } catch (error) {
    console.error('刷新 Token 失败:', error);
    return { success: false, message: error.message || '刷新失败' };
  }
}

/**
 * 判断是否 401 未授权错误
 */
function is401Error(error) {
  if (!error) return false;
  if (error.statusCode === 401 || error.status === 401 || error.code === 401) return true;
  var msg = error.message || '';
  return msg.indexOf('401') !== -1;
}

/**
 * 强制退出登录：清理本地凭据并跳转登录页
 * 防并发重入
 */
var _isLoggingOut = false;
function forceLogout() {
  if (_isLoggingOut) return;
  _isLoggingOut = true;
  clearToken();
  storage.clearTokens();
  storage.clearUserInfo();
  wx.reLaunch({
    url: '/pages/auth/login-guide/login-guide',
    complete: function () { _isLoggingOut = false; }
  });
}

/**
 * 检查错误是否为 401，是则强制登出
 * 页面/service catch 中调用：if (authService.handle401OrLogout(err)) return;
 * @returns {boolean} true=已处理(401) false=非401
 */
function handle401OrLogout(error) {
  if (is401Error(error)) {
    forceLogout();
    return true;
  }
  return false;
}

/**
 * 获取当前用户信息
 * 401 时自动刷新 token 并重试一次，刷新失败则跳转登录页
 */
async function getCurrentUser() {
  try {
    const result = await auth.getProfile();
    
    if (result.code === 0 && result.data) {
      storage.setSync(STORAGE_KEYS.USER_INFO, result.data);
      return { success: true, data: result.data };
    }
    
    return { success: false, data: null, message: result.message || '获取用户信息失败' };
  } catch (error) {
    // 401: 尝试刷新 token 后重试一次
    if (is401Error(error)) {
      var refreshResult = await refreshToken();
      if (refreshResult.success) {
        try {
          const retryResult = await auth.getProfile();
          if (retryResult.code === 0 && retryResult.data) {
            storage.setSync(STORAGE_KEYS.USER_INFO, retryResult.data);
            return { success: true, data: retryResult.data };
          }
        } catch (retryErr) {
          // 重试仍失败，跳转登录
        }
      }
      // 刷新失败或重试失败 → 跳转登录页
      forceLogout();
      return { success: false, data: null, message: '登录已过期，请重新登录' };
    }
    console.error('获取用户信息失败:', error);
    return { success: false, data: null, message: error.message || '网络错误' };
  }
}

/**
 * 更新用户信息
 * SDK 0.15.0+: updateProfile 新增 name 参数（第 8 位）
 */
async function updateUser(userId, data) {
  try {
    const result = await auth.updateProfile(
      userId,
      data.nickname,
      data.email,
      data.address,
      data.bio,
      data.gender,
      data.birthday,
      data.name
    );

    if (result.code === 0) {
      storage.setSync(STORAGE_KEYS.USER_INFO, result.data);
      return { success: true, data: result.data, message: '更新成功' };
    }

    return { success: false, message: result.message || '更新失败' };
  } catch (error) {
    console.error('更新用户信息失败:', error);
    return { success: false, message: error.message || '网络错误' };
  }
}

/**
 * 退出登录
 */
async function logout() {
  // 先立即清理本地 token，防止 app.js 启动守卫重复调用
  clearToken();
  storage.removeSync(STORAGE_KEYS.USER_INFO);
  storage.removeSync(STORAGE_KEYS.REFRESH_TOKEN);
  
  try {
    // 再调用服务端 logout（可选，失败不影响本地退出）
    await auth.logout();
  } catch (error) {
    console.error('服务端登出接口调用失败:', error);
  }
  
  return { success: true, message: '已退出登录' };
}

/**
 * 检查登录状态
 */
async function checkLoginStatus() {
  try {
    var token = storage.getToken();
    if (!token) return false;
    const result = await auth.getProfile();
    return result.code === 0;
  } catch (error) {
    return false;
  }
}

/**
 * 上传头像
 * @param {string} filePath - 图片临时路径
 * SDK 0.15.15: 使用 profile.uploadAvatar 走 /me/avatar 端点
 * @returns {Promise<{success: boolean, avatarUrl?: string, message?: string}>}
 */
async function uploadAvatar(filePath) {
  try {
    const result = await profile.uploadAvatar(filePath);

    if (result.code === 0 && result.data) {
      var avatarUrl = result.data.fileUrl || result.data.url || result.data.avatarUrl;
      var userInfo = storage.getSync(STORAGE_KEYS.USER_INFO);
      if (userInfo) {
        userInfo.avatarUrl = avatarUrl;
        storage.setSync(STORAGE_KEYS.USER_INFO, userInfo);
      }
      return {
        success: true,
        avatarUrl: avatarUrl,
        message: '上传成功'
      };
    }

    return {
      success: false,
      message: result.message || '上传失败'
    };
  } catch (error) {
    console.error('[Upload Avatar] 上传失败:', error);
    return {
      success: false,
      message: error.message || '网络错误'
    };
  }
}

module.exports = {
  miniappLogin,
  refreshToken,
  getCurrentUser,
  updateUser,
  logout,
  checkLoginStatus,
  uploadAvatar,
  forceLogout,
  is401Error,
  handle401OrLogout
};
