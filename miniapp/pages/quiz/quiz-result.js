var quizService = require('../../services/quiz-service');
var theme = require('../../utils/theme');

Page({
  data: {
    theme: 'light',
    dashes: (function () { var a = []; for (var i = 0; i < 20; i++) a.push(i); return a; })(),
    sessionId: '',
    mode: '',
    score: 0,
    correctCount: 0,
    wrongCount: 0,
    durationText: '0秒',
    errorDistribution: []
  },

  onLoad(options) {
    this.setData({ theme: theme.getEffectiveTheme() });
    var sessionId = options.sessionId || '';
    var mode = options.mode || '';

    this.setData({
      sessionId: sessionId,
      mode: mode
    });

    if (sessionId) {
      this.loadResult(sessionId);
    }
  },

  onShow() {
    this.setData({ theme: theme.getEffectiveTheme() });
  },

  loadResult(sessionId) {
    var that = this;
    quizService.getResult(sessionId).then(function (data) {
      var durationText = formatDuration(data.durationSeconds || 0);

      // 错题分布（按科目）
      var errorDist = [];
      if (data.weakPoints && data.weakPoints.length > 0) {
        errorDist = data.weakPoints.map(function (wp) {
          return {
            name: wp.chapterId || wp.subjectName || '未知科目',
            count: wp.wrongCount || 0
          };
        });
      }

      that.setData({
        score: data.score || 0,
        correctCount: data.correctCount || 0,
        wrongCount: data.wrongCount || 0,
        durationText: durationText,
        errorDistribution: errorDist
      });
    }).catch(function (err) {
      console.error('[QuizResult] 加载结果失败:', err);
      wx.showToast({ title: '加载结果失败', icon: 'none' });
    });
  },

  /** 再来一次 */
  onRetry() {
    var that = this;
    var mode = this.data.mode;
    var promise;

    if (mode === 'daily_challenge') {
      promise = quizService.startDailyChallenge();
    } else if (mode === 'chapter_practice') {
      promise = quizService.startChapterPractice(this.data.chapterId);
    } else if (mode === 'wrong_review') {
      promise = quizService.startWrongReview();
    } else {
      // 其他模式不支持再来一次
      wx.navigateBack({ delta: 1 });
      return;
    }

    promise.then(function (data) {
      var questionsStr = encodeURIComponent(JSON.stringify(data.questions || []));
      wx.redirectTo({
        url: '/pages/quiz/quiz?mode=' + mode
          + '&sessionId=' + data.sessionId
          + '&questions=' + questionsStr
      });
    }).catch(function (err) {
      console.error('[QuizResult] 重新开始失败:', err);
      wx.showToast({ title: err.message || '启动失败', icon: 'none' });
    });
  },

  /** 查看错题 */
  onViewWrong() {
    wx.navigateTo({
      url: '/pages/wrong-questions/wrong-questions'
    });
  },

  onBack() {
    wx.navigateBack({ delta: 1 });
  }
});

/** 格式化时长 */
function formatDuration(seconds) {
  if (!seconds || seconds <= 0) return '0秒';
  var m = Math.floor(seconds / 60);
  var s = seconds % 60;
  if (m > 0) {
    return m + '分' + s + '秒';
  }
  return s + '秒';
}
