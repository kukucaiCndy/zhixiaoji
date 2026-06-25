var quizService = require('../../services/quiz-service');
var theme = require('../../utils/theme');

Page({
  data: {
    theme: 'light',
    dashes: (function () { var a = []; for (var i = 0; i < 20; i++) a.push(i); return a; })(),
    sessionId: '',
    success: false,
    score: 0,
    correctCount: 0,
    wrongCount: 0,
    durationText: '0秒',
    rewardPoints: 0
  },

  onLoad(options) {
    this.setData({ theme: theme.getEffectiveTheme() });
    var sessionId = options.sessionId || '';

    this.setData({ sessionId: sessionId });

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
      var rewardPoints = 0;
      if (data.rewards && data.rewards.points) {
        rewardPoints = data.rewards.points;
      }

      // 挑战成功判定：score > 0 或 correctCount >= totalCount/2
      var success = data.score > 0 || data.correctCount >= Math.ceil(data.totalCount / 2);

      that.setData({
        success: success,
        score: data.score || 0,
        correctCount: data.correctCount || 0,
        wrongCount: data.wrongCount || 0,
        durationText: durationText,
        rewardPoints: rewardPoints
      });
    }).catch(function (err) {
      console.error('[ChallengeResult] 加载结果失败:', err);
      wx.showToast({ title: '加载结果失败', icon: 'none' });
    });
  },

  onBackHome() {
    wx.switchTab({ url: '/pages/home/home' });
  },

  onBack() {
    wx.switchTab({ url: '/pages/home/home' });
  }
});

function formatDuration(seconds) {
  if (!seconds || seconds <= 0) return '0秒';
  var m = Math.floor(seconds / 60);
  var s = seconds % 60;
  if (m > 0) {
    return m + '分' + s + '秒';
  }
  return s + '秒';
}
