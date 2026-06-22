var knowledgeApi = require('../../services/knowledge-api');
var learningApi = require('../../services/learning-api');
var theme = require('../../utils/theme');

Page({
  data: {
    theme: 'light',
    username: '',
    avatarUrl: '',
    points: 0,
    stats: { toLearn: 0, toReview: 0, mastered: 0, accuracy: 0 },
    progress: [],
    overallPercent: 0,
    recommendations: [],
    continueTitle: '',
    continueDesc: '',
    continueSubjectId: '',
    loading: true
  },

  onLoad() {
    this.setData({ theme: theme.getEffectiveTheme() });
    this._firstLoad = true;
    this.loadHomeData();
  },

  onShow() {
    this.setData({ theme: theme.getEffectiveTheme() });
    var app = getApp();
    if (app.globalData.userInfo) {
      this.setUserInfo(app.globalData.userInfo);
    }
    // 非首次进入时刷新学习数据（从 webview 返回后进度会变化）
    if (!this._firstLoad) {
      this.loadHomeData();
    }
    this._firstLoad = false;
  },

  onThemeChange(effective) {
    this.setData({ theme: effective });
  },

  loadHomeData() {
    var self = this;
    var app = getApp();
    if (app.globalData.userInfo) {
      this.setUserInfo(app.globalData.userInfo);
    }
    app.loadUserInfo().then(function (user) {
      if (user) self.setUserInfo(user);
    });

    knowledgeApi.getStudyStats().then(function (stats) {
      self.setData({ stats: stats });
    }).catch(function (err) {
      console.error('[Home] Failed to load stats:', err);
    });

    knowledgeApi.getStudyProgress().then(function (progress) {
      var overallPercent = 0;
      if (progress && progress.length > 0) {
        var totalPercent = 0;
        for (var i = 0; i < progress.length; i++) {
          totalPercent += (progress[i].percent || 0);
        }
        overallPercent = Math.round(totalPercent / progress.length);
      }
      self.setData({ progress: progress, overallPercent: overallPercent });
    }).catch(function (err) {
      console.error('[Home] Failed to load progress:', err);
    });

    // 继续学习 — 使用 learning.getContinueLearning()
    learningApi.getContinueLearning().then(function (data) {
      var continueTitle = '';
      var continueDesc = '';
      var continueSubjectId = '';
      if (data) {
        // ContinueLearning v0.14.5 实际返回字段:
        // { lastLessonId, lastLessonTitle, lastChapterId, lastChapterTitle,
        //   lastSubjectId, lastSubjectName, totalStudyDays, totalLessonsCompleted }
        continueSubjectId = data.lastSubjectId || '';
        continueTitle = data.lastSubjectName || data.lastChapterTitle || '继续学习';
        var parts = [];
        if (data.lastChapterTitle) parts.push(data.lastChapterTitle);
        if (data.lastLessonTitle) parts.push(data.lastLessonTitle);
        continueDesc = parts.join(' · ');
        if (data.totalLessonsCompleted) {
          continueDesc += ' | 已学' + data.totalLessonsCompleted + '节';
        }
      }
      self.setData({
        continueTitle: continueTitle,
        continueDesc: continueDesc,
        continueSubjectId: continueSubjectId
      });
    }).catch(function (err) {
      console.error('[Home] Failed to load continue learning:', err);
    });

    knowledgeApi.getRecommendations().then(function (recs) {
      if (recs && recs.length > 0) {
        self.setData({ recommendations: recs });
      } else {
        self.setDefaultRecommendations();
      }
    }).catch(function (err) {
      console.error('[Home] Failed to load recommendations:', err);
      self.setDefaultRecommendations();
    }).then(function () {
      self.setData({ loading: false });
    });
  },

  setDefaultRecommendations() {
    this.setData({
      recommendations: [
        { id: 'python', title: 'Python', desc: '12 个知识点', icon: '🐍', iconType: 'emoji' },
        { id: 'javascript', title: 'JavaScript', desc: '18 个知识点', icon: '📜', iconType: 'emoji' }
      ]
    });
  },

  setUserInfo(user) {
    this.setData({
      username: user.nickname || '',
      avatarUrl: user.avatarUrl || '',
      points: user.points || 0
    });
  },

  onContinueLearn() {
    var subjectId = this.data.continueSubjectId;
    if (subjectId) {
      wx.navigateTo({
        url: '/pages/learn/knowledge-chapters/knowledge-chapters?id=' + subjectId
          + '&title=' + encodeURIComponent(this.data.continueTitle)
      });
    } else {
      wx.switchTab({ url: '/pages/learn/learn' });
    }
  },

  onChallenge() {
    wx.switchTab({ url: '/pages/learn/learn' });
  },

  onStartReview() {
    wx.navigateTo({ url: '/pages/wrong-questions/wrong-questions' });
  },

  onRankTap() {
    wx.navigateTo({ url: '/pages/rank/rank' });
  },

  onAchievementTap() {
    wx.showToast({ title: '成就功能即将上线', icon: 'none' });
  },

  onViewDetail() {
    wx.switchTab({ url: '/pages/learn/learn' });
  },

  onMore() {
    wx.switchTab({ url: '/pages/learn/learn' });
  },

  onRecommendTap(e) {
    var item = e.currentTarget.dataset.item;
    if (!item) return;
    // 推荐的 item 可能包含 subjectId 或直接是 subject 数据
    var subjectId = item.subjectId || item.id;
    var title = item.title || '';
    if (!subjectId) return;
    wx.navigateTo({
      url: '/pages/learn/knowledge-chapters/knowledge-chapters?id=' + subjectId
        + '&title=' + encodeURIComponent(title)
    });
  },

  onTabChange(e) {
    var index = e.detail;
    var urls = [
      '/pages/home/home',
      '/pages/learn/learn',
      '/pages/profile/profile'
    ];
    if (index >= 0 && index < urls.length) {
      wx.switchTab({ url: urls[index] });
    }
  }
});
