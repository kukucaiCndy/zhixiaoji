var STORAGE_KEYS = require('../../../utils/constants').STORAGE_KEYS;
var theme = require('../../../utils/theme');
var { preference } = require('../../../services/api-client');

var TAG_DATA = [
  { name: 'Python', color: 'blue' },
  { name: 'JavaScript', color: 'warm' },
  { name: 'TypeScript', color: 'blue' },
  { name: 'React', color: 'blue' },
  { name: 'Vue', color: 'green' },
  { name: '前端开发', color: 'blue' },
  { name: 'CSS', color: 'purple' },
  { name: 'HTML', color: 'warm' },
  { name: '后端开发', color: 'gray' },
  { name: '计算机基础', color: 'gray' },
  { name: '算法', color: 'purple' },
  { name: '数据结构', color: 'gray' },
  { name: 'SQL', color: 'green' },
  { name: 'Git', color: 'purple' },
  { name: 'Node.js', color: 'green' },
  { name: 'Go', color: 'blue' },
  { name: 'Rust', color: 'warm' },
  { name: 'Java', color: 'warm' },
  { name: '机器学习', color: 'purple' },
  { name: 'AI', color: 'purple' },
  { name: '云计算', color: 'gray' },
  { name: '测试', color: 'green' },
  { name: 'Docker', color: 'blue' },
  { name: 'Linux', color: 'gray' },
  { name: '网络安全', color: 'warm' }
];

// 球半径(rpx)
var SPHERE_R = 230;

// 在球面上随机均匀分布点（黄金角度螺旋 + 轻微随机扰动）
function buildSpherePoints() {
  var n = TAG_DATA.length;
  var points = [];
  var golden = Math.PI * (3 - Math.sqrt(5));
  for (var i = 0; i < n; i++) {
    // 黄金角度螺旋保证均匀
    var y = 1 - (i / (n - 1)) * 2; // y from 1 to -1
    var radius = Math.sqrt(1 - y * y);
    var theta = golden * i;
    var x = Math.cos(theta) * radius;
    var z = Math.sin(theta) * radius;

    // 轻微随机扰动，避免过于规整（视觉更自然）
    var jitter = 0.08;
    x += (Math.random() - 0.5) * jitter;
    y += (Math.random() - 0.5) * jitter;
    z += (Math.random() - 0.5) * jitter;
    // 归一化保持球面
    var len = Math.sqrt(x * x + y * y + z * z);
    x /= len; y /= len; z /= len;

    points.push({ x: x, y: y, z: z });
  }
  return points;
}

// 将3D球面点投影到2D屏幕坐标
function project(p) {
  return {
    x: Math.round(p.x * SPHERE_R),
    y: Math.round(p.y * SPHERE_R),
    scale: (p.z + 2) / 3,  // z=-1 时 0.33, z=1 时 1
    opacity: (p.z + 1.5) / 2.5,  // z=-1 时 0.2, z=1 时 1
    z: p.z
  };
}

// 绕Y轴旋转
function rotY(p, a) {
  var c = Math.cos(a), s = Math.sin(a);
  return { x: p.x * c + p.z * s, y: p.y, z: -p.x * s + p.z * c };
}
// 绕X轴旋转
function rotX(p, a) {
  var c = Math.cos(a), s = Math.sin(a);
  return { x: p.x, y: p.y * c - p.z * s, z: p.y * s + p.z * c };
}

Page({
  data: {
    theme: 'light',
    tags: [],
    selectedCount: 0
  },

  _selectedNames: {},
  _spherePoints: [],
  _rotX: 0,
  _rotY: 0,
  _lastTouchX: 0,
  _lastTouchY: 0,
  _isDragging: false,

  onLoad() {
    this.setData({ theme: theme.getEffectiveTheme() });
    var saved;
    try { saved = wx.getStorageSync(STORAGE_KEYS.USER_PREFERENCES); } catch (e) {}
    if (!saved || !saved.length) saved = [];
    var sel = {};
    saved.forEach(function (k) { sel[k] = true; });
    this._selectedNames = sel;

    this._spherePoints = buildSpherePoints();
    this.renderTags();
    this.updateCount();
  },

  onShow() {
    this.setData({ theme: theme.getEffectiveTheme() });
  },

  onThemeChange(effective) {
    this.setData({ theme: effective });
  },

  renderTags() {
    var sel = this._selectedNames;
    var tags = this._spherePoints.map(function (p, i) {
      var rp = rotY(p, 0);
      rp = rotX(rp, 0);
      var proj = project(rp);
      return {
        id: i,  // 原始索引，排序后仍能定位
        name: TAG_DATA[i].name,
        color: TAG_DATA[i].color,
        x: proj.x,
        y: proj.y,
        scale: proj.scale.toFixed(3),
        opacity: proj.opacity.toFixed(3),
        z: proj.z,
        selected: !!sel[TAG_DATA[i].name]
      };
    });
    // 按z排序，远的先渲染
    tags.sort(function (a, b) { return a.z - b.z; });
    this.setData({ tags: tags });
  },

  updateSphere() {
    var rx = this._rotX;
    var ry = this._rotY;
    var sel = this._selectedNames;
    var tags = this._spherePoints.map(function (p, i) {
      var rp = rotY(p, ry);
      rp = rotX(rp, rx);
      var proj = project(rp);
      return {
        id: i,  // 原始索引，排序后仍能定位
        name: TAG_DATA[i].name,
        color: TAG_DATA[i].color,
        x: proj.x,
        y: proj.y,
        scale: proj.scale.toFixed(3),
        opacity: proj.opacity.toFixed(3),
        z: proj.z,
        selected: !!sel[TAG_DATA[i].name]
      };
    });
    tags.sort(function (a, b) { return a.z - b.z; });
    this.setData({ tags: tags });
  },

  onTagTap(e) {
    var index = e.currentTarget.dataset.id;
    var name = TAG_DATA[index].name;
    if (this._selectedNames[name]) {
      delete this._selectedNames[name];
    } else {
      this._selectedNames[name] = true;
    }
    this.updateSphere();
    this.updateCount();
    var sel = [];
    for (var k in this._selectedNames) {
      if (this._selectedNames[k]) sel.push(k);
    }
    wx.setStorageSync(STORAGE_KEYS.USER_PREFERENCES, sel);
  },

  // 拖动控制球体旋转
  onTouchStart(e) {
    if (e.touches.length !== 1) return;
    this._isDragging = true;
    this._lastTouchX = e.touches[0].clientX;
    this._lastTouchY = e.touches[0].clientY;
  },

  onTouchMove(e) {
    if (!this._isDragging || e.touches.length !== 1) return;
    var dx = e.touches[0].clientX - this._lastTouchX;
    var dy = e.touches[0].clientY - this._lastTouchY;
    this._lastTouchX = e.touches[0].clientX;
    this._lastTouchY = e.touches[0].clientY;
    // 拖动距离转角度（0.01 rad/px）
    this._rotY += dx * 0.01;
    this._rotX -= dy * 0.01;
    this.updateSphere();
  },

  onTouchEnd() {
    this._isDragging = false;
  },

  updateCount() {
    var count = 0;
    for (var k in this._selectedNames) {
      if (this._selectedNames[k]) count++;
    }
    this.setData({ selectedCount: count });
  },

  onSkip() {
    wx.setStorageSync(STORAGE_KEYS.GUIDE_SHOWN, true);
    wx.reLaunch({ url: '/pages/home/home' });
  },

  onStart() {
    var sel = [];
    for (var k in this._selectedNames) {
      if (this._selectedNames[k]) sel.push(k);
    }
    // 本地存储
    wx.setStorageSync(STORAGE_KEYS.USER_PREFERENCES, sel);
    wx.setStorageSync(STORAGE_KEYS.GUIDE_SHOWN, true);

    // 上报兴趣偏好到后端
    if (sel.length > 0) {
      preference.update(null, null, null, null, null, sel).catch(function (err) {
        console.error('[UserSetup] 偏好上报失败:', err);
      });
    }

    wx.reLaunch({ url: '/pages/home/home' });
  }
});
