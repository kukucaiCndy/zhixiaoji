/**
 * 答题系统服务层
 * SDK: @zhixiaoji/api-sdk-wechat v0.15.15 QuizApi
 *
 * v0.15.14 变更：
 * - 移除 quiz.answer()，题目数据 QuizQuestion 直接包含 correctAnswer 和 explanation
 * - quiz.complete(sessionId, answers, durationSeconds?) 一次性提交所有答案
 */

var { quiz, challenge } = require('./api-client');

/**
 * 开始每日挑战
 * SDK: quiz.startDailyChallenge() / challenge.start()
 * 返回: QuizSessionResponse { sessionId, mode, totalCount, answeredCount, status, questions }
 */
function startDailyChallenge() {
  return quiz.startDailyChallenge().then(function (res) {
    if (res.code === 0 && res.data) return res.data;
    throw new Error('Invalid response: ' + JSON.stringify(res));
  });
}

/**
 * 开始章节练习
 * SDK: quiz.startChapterPractice(chapterId)
 */
function startChapterPractice(chapterId) {
  return quiz.startChapterPractice(chapterId).then(function (res) {
    if (res.code === 0 && res.data) return res.data;
    throw new Error('Invalid response: ' + JSON.stringify(res));
  });
}

/**
 * 开始错题重练
 * SDK: quiz.startWrongReview(count)
 */
function startWrongReview(count) {
  return quiz.startWrongReview(count).then(function (res) {
    if (res.code === 0 && res.data) return res.data;
    throw new Error('Invalid response: ' + JSON.stringify(res));
  });
}

/**
 * 开始综合测验
 * SDK: quiz.startComprehensive()
 */
function startComprehensive() {
  return quiz.startComprehensive().then(function (res) {
    if (res.code === 0 && res.data) return res.data;
    throw new Error('Invalid response: ' + JSON.stringify(res));
  });
}

/**
 * 开始学科考试
 * SDK: quiz.startSubjectExam(subjectId)
 */
function startSubjectExam(subjectId) {
  return quiz.startSubjectExam(subjectId).then(function (res) {
    if (res.code === 0 && res.data) return res.data;
    throw new Error('Invalid response: ' + JSON.stringify(res));
  });
}

/**
 * 完成刷题会话（一次性提交所有答案、计分、发积分、触发文具掉落）
 * SDK: quiz.complete(sessionId, answers, durationSeconds?)
 * answers: AnswerItem[] = [{ questionId, selectedAnswer }]
 * 返回: CompleteSessionResult { sessionId, mode, totalCount, correctCount, score, durationSeconds, rewards }
 */
function complete(sessionId, answers, durationSeconds) {
  return quiz.complete(sessionId, answers, durationSeconds).then(function (res) {
    if (res.code === 0 && res.data) return res.data;
    throw new Error('Invalid response: ' + JSON.stringify(res));
  });
}

/**
 * 获取会话结果
 * SDK: quiz.getResult(sessionId)
 * 返回: QuizSessionResult { sessionId, mode, status, totalCount, correctCount, wrongCount, score, accuracy, durationSeconds, wrongQuestions, weakPoints }
 */
function getResult(sessionId) {
  return quiz.getResult(sessionId).then(function (res) {
    if (res.code === 0 && res.data) return res.data;
    throw new Error('Invalid response: ' + JSON.stringify(res));
  });
}

module.exports = {
  startDailyChallenge: startDailyChallenge,
  startChapterPractice: startChapterPractice,
  startWrongReview: startWrongReview,
  startComprehensive: startComprehensive,
  startSubjectExam: startSubjectExam,
  complete: complete,
  getResult: getResult
};
