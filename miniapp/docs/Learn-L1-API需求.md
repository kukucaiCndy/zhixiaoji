# Learn-L1 页面 → SDK API 需求

> 基于设计稿 `design.pen / Learn-L1 (xAXxE)` 1:1 复刻完成，梳理各元素所需 API。
> 当前使用 MONK Mock 数据兜底，待后端 API 扩展后切换。
> 更新日期：2026-06-23

---

## 一、页面元素与 API 映射

| # | 页面元素 | 位置(y) | 数据绑定 | 交互 | 所需 API | 状态 |
|:--:|---------|:------:|---------|------|------|:--:|
| 1 | 页面标题"学习" | 54 | 静态文本 | — | — | ✅ 静态 |
| 2 | 虚线分隔 | 96 | 静态装饰 | — | — | ✅ 静态 |
| 3 | 学习进度卡片 | 118 | `overallPct` `streakDays` `pendingCount` `masteredCount` `accuracy` | — | **NEW** `knowledge.getLearnStats()` | ❌ 未提供 |
| 4 | 知识分类标签 | 310 | 静态文本 | — | — | ✅ 静态 |
| 5 | 分类卡片×6 | 342-646 | `name` `icon` `color` `started` `progress` `total` `percent` | 点击→分类详情 | **扩展** `knowledge.listCategories()` | ⚠ 缺5字段 |
| 6 | TabBar | 728 | — | 点击→切换Tab | — | ✅ 组件 |

---

## 二、当前 Mock 数据（对齐设计稿）

### 2.1 学习进度卡片（`learnStats`）

```javascript
// 文件：services/monk-data.js → mockStore.learnStats
{
  overallPct: 68,        // 总体完成率（%）
  streakDays: 12,        // 连续学习天数
  pendingCount: 24,      // 待学习数量
  masteredCount: 56,     // 已掌握数量
  accuracy: 82           // 正确率（%）
}
```

### 2.2 知识分类卡片（`learnCategories`）

```javascript
// 文件：services/monk-data.js → mockStore.learnCategories
[
  { id: 'cat_01', name: '计算机基础', icon: 'house',     color: '#B5443A', started: true,  progress: 3, total: 5, percent: 60 },
  { id: 'cat_02', name: '编程入门',   icon: 'book-open', color: '#E6B566', started: true,  progress: 2, total: 6, percent: 33 },
  { id: 'cat_03', name: '软件开发',   icon: 'settings',  color: '#9BB89C', started: true,  progress: 1, total: 7, percent: 14 },
  { id: 'cat_04', name: 'Web开发',    icon: 'bookmark',  color: '#A8C4D8', started: false, progress: 0, total: 0, percent: 0 },
  { id: 'cat_05', name: 'AI编程',     icon: 'star',      color: '#B5443A', started: false, progress: 0, total: 0, percent: 0 },
  { id: 'cat_06', name: '实战应用',   icon: 'trophy',    color: '#E6B566', started: false, progress: 0, total: 0, percent: 0 }
]
```

---

## 三、需扩展的已有 API

### 3.1 `knowledge.listCategories()` 扩展（P0 阻塞）

**当前返回类型**（SDK v0.13.1）：
```typescript
interface Category {
  id: string;
  name: string;
  icon: string;           // 通用图标标识，非 lucide 名
  description: string;
  sortOrder: number;
  status: string;
}
```

**需新增字段**（对齐设计稿分类卡片）：
```typescript
interface Category {
  // ... 现有字段
  color: string | null;           // 主题色 hex，如 "#B5443A"（设计稿每张卡片有独立颜色）
  started: boolean;               // 是否已开始学习（决定显示进度条 or "点击开始→"）
  progress: number;               // 已学章节数，如 3
  total: number;                  // 总章节数，如 5
  percent: number;                // 进度百分比，如 60（0-100）
  iconType: 'lucide' | 'custom';  // 图标类型（前端需映射到 lucide 图标名）
}
```

**前端使用方式**：
- `color` → 卡片图标背景色 + 进度条填充色
- `started` → `wx:if` 切换"进度条" / "点击开始→"两种布局
- `progress/total` → 显示"3/5 科"
- `percent` → 进度条宽度 `style="width: {{item.percent}}%"`

**图标映射规则**（前端 `getCatIcon` 已实现，待 API 提供标准 icon 字段后可移除）：
| 分类名关键字 | lucide 图标名 |
|-------------|--------------|
| 计算机 | house |
| 编程 | book-open |
| 软件 | settings |
| web | bookmark |
| ai | star |
| 实战 | trophy |

---

## 四、需要新增的 SDK API

### 4.1 `knowledge.getLearnStats()` 学习页统计（P0 阻塞）

**用途**：学习进度卡片（总体完成率 + 连续天数 + 待学习/已掌握/正确率）

| 方法 | 说明 | 参数 | 返回 |
|------|------|------|------|
| `knowledge.getLearnStats()` | 获取学习页统计概览 | — | `LearnStats` |

```typescript
interface LearnStats {
  overallPct: number;      // 总体完成率 0-100
  streakDays: number;      // 连续学习天数
  pendingCount: number;    // 待学习数量
  masteredCount: number;   // 已掌握数量
  accuracy: number;        // 正确率 0-100
}
```

**与现有 `knowledge.getStudyStats()` 的区别**：
- `getStudyStats()` 返回 `{ toLearn, toReview, mastered, accuracy }`（缺 `overallPct` 和 `streakDays`）
- `getLearnStats()` 需额外提供 `overallPct`（总体完成率）和 `streakDays`（连续天数）

**建议方案**（二选一）：
1. **新增 `getLearnStats()` 方法**（推荐，职责清晰）
2. **扩展 `getStudyStats()`** 增加 `overallPct` 和 `streakDays` 字段

---

## 五、Mock 数据切换策略

当前 `pages/learn/learn.js` 通过 `services/monk-api.js` 的 `learn` 服务获取数据：

```javascript
// 当前（MONK 兜底）
monkApi.learn.getStats()         // → mockStore.learnStats
monkApi.learn.listCategories()   // → mockStore.learnCategories
```

**后端 API 就绪后的切换步骤**：
1. 在 `services/knowledge-api.js` 新增 `getLearnStats()` 方法，调用 `knowledge.getLearnStats()`
2. 扩展 `listCategories()` 的返回字段映射（新增 color/started/progress/total/percent）
3. 在 `pages/learn/learn.js` 的 `loadData()` 中将 `monkApi.learn.*` 替换为 `knowledgeApi.*`
4. 移除 `_useDefaultCategories()` 兜底逻辑

---

## 六、优先级汇总

| 优先级 | 数量 | 内容 |
|:------:|:----:|------|
| **P0（阻塞当前）** | 1 方法 + 5 字段 | `getLearnStats()` 新增 + `listCategories()` 扩展 color/started/progress/total/percent |
| **P1（后续优化）** | — | 图标标准化（icon 字段直接返回 lucide 名，移除前端关键字映射） |
