var mockStore = {
  user: {
    id: 'mock_user_001',
    nickname: '小知同学',
    userId: '10086',
    avatarUrl: 'https://img.zhixiaoji.com/avatars/default.png',
    level: 5,
    levelTitle: '知识探索者',
    nextLevelExp: 320,
    points: 1280,
    learnedCards: 47,
    stats: {
      streakDays: 12,
      completedCards: 156,
      accuracy: '67%',
      learnDays: 42,
      wrongCount: 23,
      favoriteCount: 15,
      stationeryCount: 8,
      pendingAchievements: '6项未达成'
    },
    createdAt: '2026-01-15T08:30:00.000Z',
    lastActiveAt: new Date().toISOString()
  },
  tokens: {
    accessToken: 'mock_access_token_eyJhbGciOiJIUzI1NiJ9',
    refreshToken: 'mock_refresh_token_eyJhbGciOiJIUzI1NiJ9',
    expiresIn: 7200
  },
  // ===== Learn-L1 学习页 Mock 数据（对齐 design.pen / Learn-L1）=====
  // 学习进度卡片数据
  learnStats: {
    overallPct: 68,        // 总体完成率
    streakDays: 12,        // 连续学习天数
    pendingCount: 24,      // 待学习
    masteredCount: 56,     // 已掌握
    accuracy: 82           // 正确率
  },
  // 知识分类卡片数据（6张，2列3行）
  // 字段对齐设计稿：icon(lucide名) + color(主题色) + started + progress/total/percent
  learnCategories: [
    { id: 'cat_01', name: '计算机基础', icon: 'house',     color: '#B5443A', started: true,  progress: 3, total: 5, percent: 60 },
    { id: 'cat_02', name: '编程入门',   icon: 'book-open', color: '#E6B566', started: true,  progress: 2, total: 6, percent: 33 },
    { id: 'cat_03', name: '软件开发',   icon: 'settings',  color: '#9BB89C', started: true,  progress: 1, total: 7, percent: 14 },
    { id: 'cat_04', name: 'Web开发',    icon: 'bookmark',  color: '#A8C4D8', started: false, progress: 0, total: 0, percent: 0 },
    { id: 'cat_05', name: 'AI编程',     icon: 'star',      color: '#B5443A', started: false, progress: 0, total: 0, percent: 0 },
    { id: 'cat_06', name: '实战应用',   icon: 'trophy',    color: '#E6B566', started: false, progress: 0, total: 0, percent: 0 }
  ]
};

function delay() {
  var ms = Math.floor(Math.random() * 300);
  return new Promise(function (resolve) {
    setTimeout(resolve, ms);
  });
}

function success(data) {
  return {
    code: 0,
    data: data,
    message: 'success'
  };
}

function fail(message) {
  return {
    code: -1,
    data: null,
    message: message || 'error'
  };
}

function setMockData(key, value) {
  mockStore[key] = value;
}

function getMockData(key) {
  return mockStore[key];
}

module.exports = {
  delay: delay,
  success: success,
  fail: fail,
  setMockData: setMockData,
  getMockData: getMockData,
  mockStore: mockStore
};
