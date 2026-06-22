var monkApi = require('../../services/monk-api');

// 设计稿 6 张分类卡片默认数据（对齐 design.pen / Learn-L1）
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
    // 学习进度卡片数据（对齐 design.pen ProgCard）
    overallPct: 68,
    streakDays: 12,
    pendingCount: 24,
    masteredCount: 56,
    accuracy: 82,
    // 知识分类卡片 — 初始化即为设计稿 6 张完整数据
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
    // 学习页无遮挡，状态栏背景固定为设计稿值(44px=88rpx)，不动态计算
    this.loadData();
  },

  onShow: function () {
    this.loadData();
  },

  // 加载学习页数据 — 异步更新（可选，默认已渲染设计稿数据）
  loadData: function () {
    var self = this;

    // 1. 学习进度卡片数据（异步刷新）
    monkApi.learn.getStats().then(function (res) {
      if (res && res.code === 0 && res.data) {
        var s = res.data;
        self.setData({
          overallPct: s.overallPct,
          streakDays: s.streakDays,
          pendingCount: s.pendingCount,
          masteredCount: s.masteredCount,
          accuracy: s.accuracy
        });
      }
    }).catch(function (err) {
      console.error('[Learn] loadStats failed:', err);
    });

    // 2. 知识分类卡片数据（异步刷新，失败时保持默认数据不变）
    monkApi.learn.listCategories().then(function (res) {
      if (res && res.code === 0 && res.data && Array.isArray(res.data)) {
        var categories = res.data.map(function (cat, i) {
          var pos = self._calcCatPosition(i);
          return {
            id: cat.id || ('cat_' + String(i).padStart(2, '0')),
            name: cat.name,
            icon: cat.icon,
            color: cat.color,
            started: cat.started,
            progress: cat.progress,
            total: cat.total,
            percent: cat.percent,
            _cardLeft: pos.cardLeft,
            _cardTop: pos.cardTop,
            _shadowLeft: pos.shadowLeft,
            _shadowTop: pos.shadowTop
          };
        });
        self.setData({ categories: categories });
      }
    }).catch(function (err) {
      console.error('[Learn] loadCategories failed:', err);
      // 失败时保持 DEFAULT_CATEGORIES 不变
    });
  },

  // 计算分类卡片的绝对定位坐标（基于设计稿 snapshot_layout）
  // 设计稿：2列布局，卡片 w=168px, h=96px, 行间距104px
  // Row0 y=342, Row1 y=446, Row2 y=550 (每行+104px)
  // 左列 x=16, 右列 x=191; 阴影偏移 +3,+3
  _calcCatPosition: function (index) {
    var col = index % 2;
    var row = Math.floor(index / 2);
    return {
      cardLeft: 32 + col * 350,       // 左列16*2=32, 右列191*2=382
      cardTop: 684 + row * 208,       // Row0:342*2=684, 每行+104*2=208
      shadowLeft: 38 + col * 350,     // 卡片x + 3*2=6
      shadowTop: 690 + row * 208      // 卡片y + 3*2=6
    };
  },

  // MONK 数据加载失败的兜底（与 monk-data.js learnCategories 一致）
  _useDefaultCategories: function () {
    var self = this;
    var defaultCats = [
      { id: 'cat_01', name: '计算机基础', icon: 'house',     color: '#B5443A', started: true,  progress: 3, total: 5, percent: 60 },
      { id: 'cat_02', name: '编程入门',   icon: 'book-open', color: '#E6B566', started: true,  progress: 2, total: 6, percent: 33 },
      { id: 'cat_03', name: '软件开发',   icon: 'settings',  color: '#9BB89C', started: true,  progress: 1, total: 7, percent: 14 },
      { id: 'cat_04', name: 'Web开发',    icon: 'bookmark',  color: '#A8C4D8', started: false, progress: 0, total: 0, percent: 0 },
      { id: 'cat_05', name: 'AI编程',     icon: 'star',      color: '#B5443A', started: false, progress: 0, total: 0, percent: 0 },
      { id: 'cat_06', name: '实战应用',   icon: 'trophy',    color: '#E6B566', started: false, progress: 0, total: 0, percent: 0 }
    ];
    var categories = defaultCats.map(function (cat, i) {
      var pos = self._calcCatPosition(i);
      return Object.assign({}, cat, {
        _cardLeft: pos.cardLeft,
        _cardTop: pos.cardTop,
        _shadowLeft: pos.shadowLeft,
        _shadowTop: pos.shadowTop
      });
    });
    this.setData({ categories: categories });
  },

  onCatTap: function (e) {
    var id = e.currentTarget.dataset.id;
    var name = e.currentTarget.dataset.name || '';
    if (id) {
      wx.navigateTo({
        url: '/pages/learn/categories/categories?id=' + id
          + '&name=' + encodeURIComponent(name)
      });
    } else {
      wx.showToast({ title: name + ' 即将上线', icon: 'none' });
    }
  },

  onTabChange: function () {
    // tab-bar 组件内部已处理导航
  }
});
