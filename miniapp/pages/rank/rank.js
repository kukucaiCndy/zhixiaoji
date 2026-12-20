var { leaderboard } = require('../../services/api-client');
var theme = require('../../utils/theme');

var TABS = [
  { key: 'points', label: '积分' },
  { key: 'streak', label: '打卡' },
  { key: 'stationery', label: '文具' },
  { key: 'accuracy', label: '正确率' },
  { key: 'study_time', label: '时长' }
];

var PERIODS = [
  { key: 'daily', label: '今日' },
  { key: 'weekly', label: '本周' },
  { key: 'monthly', label: '本月' },
  { key: 'total', label: '总计' }
];

Page({
  data: {
    theme: 'light',
    currentTab: 'points',
    currentPeriod: 'weekly',
    tabs: TABS,
    periods: PERIODS,
    topList: [],
    rankList: [],
    myRank: null,
    loading: false
  },

  onLoad: function () {
    this.setData({ theme: theme.getEffectiveTheme() });
    this._loadData();
  },

  onShow: function () {
    this.setData({ theme: theme.getEffectiveTheme() });
  },

  onThemeChange: function (effective) {
    this.setData({ theme: effective });
  },

  onTabChange: function (e) {
    var tab = e.currentTarget.dataset.tab;
    if (tab === this.data.currentTab) return;
    this.setData({ currentTab: tab });
    this._loadData();
  },

  onPeriodChange: function (e) {
    var period = e.currentTarget.dataset.period;
    if (period === this.data.currentPeriod) return;
    this.setData({ currentPeriod: period });
    this._loadData();
  },

  _loadData: function () {
    var self = this;
    var type = this.data.currentTab;
    var period = this.data.currentPeriod;

    self.setData({ loading: true });

    Promise.all([
      leaderboard.getRanking(type, period, 20),
      leaderboard.getMyRank(type, period)
    ]).then(function (results) {
      var rankRes = results[0];
      var myRankRes = results[1];

      var allItems = self._parseRankData(rankRes);
      var topList = allItems.slice(0, 3);
      while (topList.length < 3) {
        topList.push(null);
      }

      var rankList = allItems.slice(3);

      var myRank = null;
      if (myRankRes && myRankRes.code === 0 && myRankRes.data) {
        myRank = myRankRes.data;
      }

      // 如果自己在 Top3 中，从 rankList 中移除自己，且不显示底部 my-rank 卡片
      if (myRank && myRank.rank != null && myRank.rank <= 3) {
        rankList = rankList.filter(function (item) {
          return item.userId !== myRank.userId;
        });
        myRank = null;
      }

      self.setData({
        topList: topList,
        rankList: rankList,
        myRank: myRank,
        loading: false
      });
    }).catch(function (err) {
      console.error('[Rank] _loadData failed:', err);
      self.setData({ loading: false });
    });
  },

  _parseRankData: function (res) {
    if (!res || res.code !== 0 || !res.data) return [];
    if (Array.isArray(res.data)) return res.data;
    var rows = res.data.rows || res.data.items || res.data.list || res.data.entries;
    if (Array.isArray(rows)) return rows;
    return [];
  }
});
