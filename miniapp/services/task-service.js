/**
 * 每日任务服务层
 * 封装签到打卡、每日挑战、看广告三个每日任务
 * SDK: @zhixiaoji/api-sdk-wechat v0.15.1+
 */

var { points, challenge, ad } = require('./api-client');

/**
 * 安全获取数据，失败返回 null
 */
function _safe(fn) {
  return fn().then(function (res) {
    return (res.code === 0 && res.data) ? res.data : null;
  }).catch(function (err) {
    console.error('[TaskService] API 调用失败:', err);
    return null;
  });
}

/**
 * 获取今日任务完整状态
 */
function getTaskStatus() {
  return Promise.all([
    _safe(function () { return points.getDailyTasks(); }),
    _safe(function () { return challenge.getStatus(); }),
    _safe(function () { return ad.getDailyCount(); })
  ]).then(function (results) {
    var tasksData = results[0];
    var challengeData = results[1];
    var adData = results[2];

    return {
      checkin: {
        done: !!(tasksData && tasksData.checkinDone),
        points: tasksData && tasksData.checkinPoints != null ? tasksData.checkinPoints : 15
      },
      challenge: {
        done: !!(challengeData && (challengeData.completed || challengeData.done)),
        points: challengeData && challengeData.rewardPoints != null ? challengeData.rewardPoints : 5,
        available: !!(challengeData && challengeData.available !== false)
      },
      ad: {
        remaining: adData && adData.remaining != null ? adData.remaining : 5,
        pointsPerAd: adData && adData.pointsPerAd != null ? adData.pointsPerAd : 30
      },
      // 积分概览（从 getDailyTasks 提取）
      maxDailyPoints: tasksData && tasksData.maxDailyPoints != null ? tasksData.maxDailyPoints : 170,
      earnedPoints: tasksData && tasksData.earnedPoints != null ? tasksData.earnedPoints : 0
    };
  }).catch(function (err) {
    console.error('[TaskService] 获取任务状态失败:', err);
    return {
      checkin: { done: false, points: 15 },
      challenge: { done: false, points: 5, available: true },
      ad: { remaining: 5, pointsPerAd: 30 },
      maxDailyPoints: 170,
      earnedPoints: 0
    };
  });
}

/**
 * 签到打卡
 */
function doCheckin() {
  return points.checkin().then(function (res) {
    if (res.code === 0) {
      return {
        success: true,
        points: (res.data && res.data.points) || 15,
        totalPoints: res.data && res.data.totalPoints,
        message: '签到成功'
      };
    }
    return { success: false, points: 0, message: res.message || '签到失败' };
  }).catch(function (err) {
    return { success: false, points: 0, message: err.message || '网络异常' };
  });
}

/**
 * 开始每日挑战
 */
function startChallenge() {
  return challenge.start().then(function (res) {
    if (res.code === 0 && res.data) {
      return {
        success: true,
        sessionId: res.data.sessionId || res.data.id,
        totalQuestions: res.data.totalQuestions || res.data.questionCount || 12,
        message: '挑战开始'
      };
    }
    return { success: false, message: res.message || '挑战暂不可用' };
  }).catch(function (err) {
    return { success: false, message: err.message || '网络异常' };
  });
}

/**
 * 上报广告观看完成
 * @param {string} adType - 广告类型，默认 reward_video
 */
function reportAd(adType) {
  return ad.report(adType || 'reward_video').then(function (res) {
    if (res.code === 0) {
      return {
        success: true,
        points: (res.data && res.data.points) || 30,
        remaining: res.data && res.data.remaining != null ? res.data.remaining : 0,
        message: '领取成功'
      };
    }
    return { success: false, points: 0, message: res.message || '领取失败' };
  }).catch(function (err) {
    return { success: false, points: 0, message: err.message || '网络异常' };
  });
}

module.exports = {
  getTaskStatus: getTaskStatus,
  doCheckin: doCheckin,
  startChallenge: startChallenge,
  reportAd: reportAd
};
