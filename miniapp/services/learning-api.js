/**
 * 学习进度 API 封装层
 * SDK: @zhixiaoji/api-sdk-wechat (v0.13.5+) LearningApi
 */

var { learning } = require('./api-client');

/**
 * 标记课程已完成学习
 * @param {string} lessonId - 课程 ID
 * @param {number} studyMinutes - 学习时长（分钟）
 * SDK: learning.markLearned(lessonId, studyMinutes)
 */
function markLearned(lessonId, studyMinutes) {
  return learning.markLearned(lessonId, studyMinutes).then(function (res) {
    if (res.code === 0) return res.data;
    throw new Error('Invalid response: ' + JSON.stringify(res));
  });
}

/**
 * 获取学习进度
 * @param {string} [subjectId] - 科目 ID（可选）
 * SDK: learning.getProgress(subjectId)
 */
function getProgress(subjectId) {
  return learning.getProgress(subjectId).then(function (res) {
    if (res.code === 0) return res.data;
    throw new Error('Invalid response: ' + JSON.stringify(res));
  });
}

/**
 * 获取继续学习推荐
 * SDK: learning.getContinueLearning()
 */
function getContinueLearning() {
  return learning.getContinueLearning().then(function (res) {
    if (res.code === 0 && res.data) return res.data;
    throw new Error('Invalid response: ' + JSON.stringify(res));
  });
}

/**
 * 获取学习统计
 * SDK: learning.getStats()
 */
function getStats() {
  return learning.getStats().then(function (res) {
    if (res.code === 0 && res.data) return res.data;
    throw new Error('Invalid response: ' + JSON.stringify(res));
  });
}

/**
 * 收藏/取消收藏小结
 * @param {string} lessonId - 小结 ID
 * SDK: learning.toggleBookmark(lessonId)
 * 返回: { bookmarked: boolean }
 */
function toggleBookmark(lessonId) {
  return learning.toggleBookmark(lessonId).then(function (res) {
    if (res.code === 0 && res.data) return res.data;
    throw new Error('Invalid response: ' + JSON.stringify(res));
  });
}

/**
 * 获取收藏列表（分页）
 * @param {object} [params] - 查询参数 { page?, pageSize? }
 * SDK: learning.listBookmarks(page, pageSize)
 * 返回: BookmarkListData { items, total, page, pageSize }
 */
function listBookmarks(params) {
  var p = params || {};
  return learning.listBookmarks(p.page, p.pageSize).then(function (res) {
    if (res.code === 0 && res.data) return res.data;
    throw new Error('Invalid response: ' + JSON.stringify(res));
  });
}

/**
 * 获取学习日历（按月查看）
 * @param {string} month - 月份 (YYYY-MM)
 * SDK: learning.getCalendar(month)
 * 返回: CalendarDay[]
 */
function getCalendar(month) {
  return learning.getCalendar(month).then(function (res) {
    if (res.code === 0 && res.data) return res.data;
    throw new Error('Invalid response: ' + JSON.stringify(res));
  });
}

/**
 * 获取学习路径
 * @param {string} pathType - 路径类型: 'main' | 'target' | 'free'
 * SDK: learning.getLearningPath(pathType)
 * 返回: PathLessonItem[]
 */
function getLearningPath(pathType) {
  return learning.getLearningPath(pathType).then(function (res) {
    if (res.code === 0 && res.data) return res.data;
    throw new Error('Invalid response: ' + JSON.stringify(res));
  });
}

/**
 * 记录课程难度反馈（理解了 / 有点难）
 * @param {string} lessonId - 课程 ID
 * @param {string} feedback - 反馈类型: 'understood' | 'hard'
 * @param {number} [studyDuration] - 学习时长（秒，可选）
 * SDK v0.15.0: learning.recordLessonFeedback(lessonId, feedback, studyDuration)
 * 业务：understood 等价 markLearned 触发下一节解锁；hard 记录薄弱点
 */
function recordLessonFeedback(lessonId, feedback, studyDuration) {
  return learning.recordLessonFeedback(lessonId, feedback, studyDuration).then(function (res) {
    if (res.code === 0) return res.data;
    throw new Error('Invalid response: ' + JSON.stringify(res));
  });
}

module.exports = {
  markLearned: markLearned,
  getProgress: getProgress,
  getContinueLearning: getContinueLearning,
  getStats: getStats,
  toggleBookmark: toggleBookmark,
  listBookmarks: listBookmarks,
  getCalendar: getCalendar,
  getLearningPath: getLearningPath,
  recordLessonFeedback: recordLessonFeedback
};
