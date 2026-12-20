var knowledgeApi = require('../../services/knowledge-api');

// 分类卡片图标背景色（按索引轮换）
// ⚠️ 缺口：SDK Category 无 color 字段，前端按索引轮换配色
var CAT_BG_COLORS = ['#B5443A', '#E6B566', '#9BB89C', '#A8C4D8', '#B5443A', '#E6B566'];

// 分类卡片默认兜底数据
var DEFAULT_CATEGORIES = [
  { id: 'cat_01', name: '计算机基础', icon: 'house',     color: '#B5443A', started: true,  progress: 3, total: 5, percent: 60 },
  { id: 'cat_02', name: '编程入门',   icon: 'book-open', color: '#E6B566', started: true,  progress: 2, total: 6, percent: 33 },
  { id: 'cat_03', name: '软件开发',   icon: 'settings',  color: '#9BB89C', started: true,  progress: 1, total: 7, percent: 14 },
  { id: 'cat_04', name: 'Web开发',    icon: 'bookmark',  color: '#A8C4D8', started: false, progress: 0, total: 0, percent: 0 },
  { id: 'cat_05', name: 'AI编程',     icon: 'star',      color: '#B5443A', started: false, progress: 0, total: 0, percent: 0 },
  { id: 'cat_06', name: '实战应用',   icon: 'trophy',    color: '#E6B566', started: false, progress: 0, total: 0, percent: 0 }
];

Page({
  data: {
    safeTop: 88,
    safeOffset: 0,
    overallPct: 68,
    streakDays: 12,
    pendingCount: 24,
    masteredCount: 56,
    accuracy: 82,
    categories: DEFAULT_CATEGORIES.map(function (cat, i) {
      var col = i % 2;
      var row = Math.floor(i / 2);
      return Object.assign({}, cat, {
        _cardLeft: 32 + col * 350,
        _cardTop: 684 + row * 208,
        _shadowLeft: 38 + col * 350,
        _shadowTop: 690 + row * 208
      });
    })
  },

  onLoad: function () {
    this._firstLoad = true;
    this.loadData();
  },

  onShow: function () {
    if (!this._firstLoad) {
      this.loadData();
    }
    this._firstLoad = false;
  },

  loadData: function () {
    var self = this;

    // 学习页统计概览（含 pendingCount/masteredCount/accuracy）
    // 后端 GET /knowledge/learn-stats 实际返回：
    //   { overallPct, streakDays, pendingCount, masteredCount, accuracy }
    knowledgeApi.getLearnStats().then(function (stats) {
      if (stats) {
        self.setData({
          overallPct: stats.overallPct || 0,
          streakDays: stats.streakDays || 0,
          pendingCount: stats.pendingCount || 0,
          masteredCount: stats.masteredCount || 0,
          accuracy: stats.accuracy || 0
        });
      }
    }).catch(function (err) {
      console.error('[Learn] loadLearnStats failed:', err);
    });

    // 知识分类卡片（带进度）
    // 后端 GET /knowledge/categories-with-progress 返回：
    //   { id, name, icon, color, started, progress, total, percent, ... }
    // 如果有已解锁学科则显示进度，否则显示"待开始"
    knowledgeApi.listCategoriesWithProgress().then(function (categories) {
      if (categories && categories.length > 0) {
        var cats = categories.map(function (cat, i) {
          var pos = self._calcCatPosition(i);
          var iconName = 'book-open';
          if (cat.iconType === 'lucide' && typeof cat.icon === 'string' && cat.icon.indexOf('<svg') === -1) {
            iconName = cat.icon;
          } else if (typeof cat.icon === 'string' && cat.icon.indexOf('<svg') === -1) {
            iconName = cat.icon;
          }

          // 有已解锁学科就显示进度
          var progress = cat.unlockedCount || 0;
          var total = cat.subjectCount || 0;
          var started = total > 0;
          var percent = cat.progressPercent || (total > 0 ? Math.round(progress / total * 100) : 0);

          return {
            id: cat.id,
            name: cat.name,
            icon: iconName,
            color: cat.color || CAT_BG_COLORS[i % CAT_BG_COLORS.length],
            started: started,
            progress: progress,
            total: total,
            percent: percent,
            _cardLeft: pos.cardLeft,
            _cardTop: pos.cardTop,
            _shadowLeft: pos.shadowLeft,
            _shadowTop: pos.shadowTop
          };
        });
        self.setData({ categories: cats });
      }
    }).catch(function (err) {
      console.error('[Learn] loadCategories failed:', err);
    });
  },

  _calcCatPosition: function (index) {
    var col = index % 2;
    var row = Math.floor(index / 2);
    return {
      cardLeft: 32 + col * 350,
      cardTop: 684 + row * 208,
      shadowLeft: 38 + col * 350,
      shadowTop: 690 + row * 208
    };
  },

  onCatTap: function (e) {
    var id = e.currentTarget.dataset.id;
    var name = e.currentTarget.dataset.name || '';
    if (id) {
      wx.navigateTo({
        url: '/pages/learn/category-detail/category-detail?id=' + id
          + '&name=' + encodeURIComponent(name)
      });
    } else {
      wx.showToast({ title: name + ' 即将上线', icon: 'none' });
    }
  },

  onTabChange: function () {}
});
