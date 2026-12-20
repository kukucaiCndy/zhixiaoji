var { wrongQuestion } = require('../../services/api-client');
var theme = require('../../utils/theme');

Page({
  data: {
    theme: 'light',
    dashes: (function () { var a = []; for (var i = 0; i < 20; i++) a.push(i); return a; })(),
    filters: [
      { label: '全部', value: 'all', active: true },
      { label: '待复习', value: 'pending', active: false },
      { label: '已复习', value: 'mastered', active: false }
    ],
    currentFilter: 'all',
    wrongQuestions: [],
    totalWrong: 0,
    pendingCount: 0,
    masteredCount: 0
  },

  _allItems: [],

  onLoad() {
    this.setData({ theme: theme.getEffectiveTheme() });
    this.loadWrongQuestions();
  },

  onShow() {
    this.setData({ theme: theme.getEffectiveTheme() });
  },

  onThemeChange(effective) {
    this.setData({ theme: effective });
  },

  loadWrongQuestions() {
    var self = this;
    wrongQuestion.list().then(function (res) {
      if (res.code === 0 && res.data) {
        var items = (res.data.items || []).map(function (q) {
          return {
            id: q.id,
            questionId: q.questionId,
            content: q.content,
            type: q.type,
            category: q.category || q.type,
            status: q.status,
            timeLabel: formatTimeAgo(q.createdAt)
          };
        });
        self._allItems = items;
        self.setData({ totalWrong: res.data.total || items.length });
        self.applyFilter('all');
      }
    }).catch(function (err) {
      console.error('[WrongQuestions] Failed to load:', err);
    });
  },

  applyFilter(filter) {
    var all = this._allItems;
    var filtered;

    if (filter === 'pending') {
      filtered = all.filter(function (q) { return q.status === 'active'; });
    } else if (filter === 'mastered') {
      filtered = all.filter(function (q) { return q.status === 'mastered'; });
    } else {
      filtered = all;
    }

    var pending = all.filter(function (q) { return q.status === 'active'; }).length;
    var mastered = all.filter(function (q) { return q.status === 'mastered'; }).length;

    var filters = this.data.filters.map(function (f) {
      return { label: f.label, value: f.value, active: f.value === filter };
    });

    this.setData({
      wrongQuestions: filtered,
      pendingCount: pending,
      masteredCount: mastered,
      currentFilter: filter,
      filters: filters
    });
  },

  onFilter(e) {
    var filter = e.currentTarget.dataset.filter;
    this.applyFilter(filter);
  },

  onRetryQuestion(e) {
    var index = e.currentTarget.dataset.index;
    var question = this.data.wrongQuestions[index];
    if (!question) return;
    wx.showToast({ title: '开始练习', icon: 'none' });
  },

  onStartRetry() {
    var pending = this._allItems.filter(function (q) { return q.status === 'active'; });
    if (pending.length === 0) {
      wx.showToast({ title: '没有待练习的错题', icon: 'none' });
      return;
    }
    wx.showToast({
      title: '开始重练 ' + pending.length + ' 道错题',
      icon: 'none'
    });
  }
});

/**
 * 计算相对时间文案
 */
function formatTimeAgo(dateStr) {
  if (!dateStr) return '';
  var now = Date.now();
  var then = new Date(dateStr).getTime();
  if (isNaN(then)) return dateStr;
  var diffDays = Math.floor((now - then) / (1000 * 60 * 60 * 24));
  if (diffDays < 0) return '刚刚';
  if (diffDays === 0) return '今天';
  if (diffDays === 1) return '1天前';
  if (diffDays <= 30) return diffDays + '天前';
  if (diffDays <= 365) return Math.floor(diffDays / 30) + '个月前';
  return Math.floor(diffDays / 365) + '年前';
}
