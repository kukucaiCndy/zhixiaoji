/**
 * 每日任务服务层
 * 封装签到打卡、每日挑战、看广告三个每日任务
 * SDK: @zhixiaoji/api-sdk-wechat v0.15.3+
 *
 * SDK 返回类型（以 README 为准）：
 *   points.getDailyTasks() → DailyTaskSummary {
 *     tasks: DailyTask[] {
 *       id, type: 'checkin'|'daily_challenge'|'watch_ad',
 *       label, points, pointsLabel,
 *       status: 'completed'|'pending', statusLabel,
 *       maxCount, doneCount
 *     },
 *     maxDailyPoints, earnedPoints
 *   }
 *   challenge.getStatus() → { available, rewardPoints, completed, sessionId }
 *   ad.getDailyCount()    → { remaining, maxPerDay, rewardPoints }
 *   points.checkin()      → { success, rewardPoints, alreadyClaimed }
 *   ad.report(adType)     → { success, rewardPoints, message }
 *   challenge.start()     → QuizSessionResponse { sessionId, mode, totalCount, answeredCount, status, questions }
 */

var { points, challenge, ad } = require('./api-client');

// 任务 type 常量（SDK v0.15.3 已定义为枚举）
var TASK_TYPE = {
  CHECKIN: 'checkin',
  CHALLENGE: 'daily_challenge',
  AD: 'watch_ad'
};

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
 * 从 DailyTask[] 中查找指定 type 的任务
 */
function _findTask(tasks, type) {
  if (!Array.isArray(tasks)) return null;
  for (var i = 0; i < tasks.length; i++) {
    if (tasks[i].type === type) return tasks[i];
  }
  return null;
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
    var summary = results[0];       // DailyTaskSummary
    var challengeData = results[1]; // ChallengeStatus
    var adData = results[2];        // AdDailyCount

    var tasks = (summary && summary.tasks) || [];
    var checkinTask = _findTask(tasks, TASK_TYPE.CHECKIN) || {};

    return {
      checkin: {
        done: checkinTask.status === 'completed',
        points: checkinTask.points != null ? checkinTask.points : 15
      },
      challenge: {
        done: !!(challengeData && challengeData.completed),
        points: (challengeData && challengeData.rewardPoints != null) ? challengeData.rewardPoints : 5,
        available: !!(challengeData && challengeData.available)
      },
      ad: {
        remaining: adData && adData.remaining != null ? adData.remaining : 5,
        pointsPerAd: adData && adData.rewardPoints != null ? adData.rewardPoints : 30
      },
      maxDailyPoints: (summary && summary.maxDailyPoints) || 170,
      earnedPoints: (summary && summary.earnedPoints) || 0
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
 * SDK points.checkin() → { success, rewardPoints, alreadyClaimed }
 */
function doCheckin() {
  return points.checkin().then(function (res) {
    if (res.code === 0 && res.data) {
      var data = res.data;
      // alreadyClaimed=true 表示今日已签过
      if (data.alreadyClaimed) {
        return { success: false, points: 0, message: '今日已签到' };
      }
      return {
        success: true,
        points: data.rewardPoints != null ? data.rewardPoints : 15,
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
 * SDK challenge.start() → QuizSessionResponse { sessionId, mode, totalCount, ... }
 */
function startChallenge() {
  return challenge.start().then(function (res) {
    if (res.code === 0 && res.data) {
      return {
        success: true,
        sessionId: res.data.sessionId,
        questions: res.data.questions || [],
        totalQuestions: res.data.totalCount || 12,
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
 * SDK ad.report(adType) → { success, rewardPoints, message }
 * @param {string} adType - 广告类型，默认 reward_video
 */
function reportAd(adType) {
  return ad.report(adType || 'reward_video').then(function (res) {
    if (res.code === 0 && res.data) {
      return {
        success: !!res.data.success,
        points: res.data.rewardPoints != null ? res.data.rewardPoints : 30,
        message: res.data.message || '领取成功'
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
