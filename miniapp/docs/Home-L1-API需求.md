# Home-L1 页面 → SDK API 需求

> 基于设计稿 `design.pen / Home-L1 (kb3Xu)` 1:1 复刻完成，梳理各元素所需 API。
> 更新日期：2026-06-23

---

## 一、页面元素与 API 映射

| # | 页面元素 | 位置(y) | 数据绑定 | 交互 | 所需 API | 状态 |
|:--:|---------|:------:|---------|------|------|:--:|
| 1 | 头像 | 54 | `avatarUrl` | — | `auth.getProfile()` | ✅ 已有 |
| 2 | 用户名·等级 | 58 | `username` `level` | — | `auth.getProfile()` 扩展 `level` | ⚠ 缺 level |
| 3 | 称号·连续天数 | 78 | `userTitle` `loginDays` | — | `auth.getProfile()` 扩展 | ⚠ 缺字段 |
| 4 | 积分胶囊 | 51 | `points` | — | **NEW** `points.getBalance()` | ❌ 未提供 |
| 5 | 续学卡片 | 130 | `continueTitle` `continueDesc` | 点击→章节详情 | `learning.getContinueLearning()` | ⚠ 缺3字段 |
| 6 | 今日可获积分 | 266 | `maxPoints` | — | **NEW** `points.getDailyQuota()` | ❌ 未提供 |
| 7 | 积分进度条 | 294 | `earnedPts` `maxPoints` `overallPercent` | — | ↑ 同上 | ❌ |
| 8 | 签到打卡 | 336 | 任务状态·奖励 | 点击→签到 | **NEW** `points.checkin()` | ❌ 未提供 |
| 9 | 每日挑战 | 336 | 任务状态·奖励 | 点击→挑战 | **NEW** `challenge.getStatus()` | ❌ 未提供 |
| 10 | 看广告 | 336 | 任务状态·奖励 | 点击→看广告 | **NEW** `ad.getDailyCount()` | ❌ 未提供 |
| 11 | 复习条 | 432 | `reviewCount` | 点击→复习 | **NEW** `review.getPendingCount()` | ❌ 未提供 |
| 12 | 快捷·排行 | 542 | — | 点击→排行页 | `ranking.getList()`（后续） | 🔜 P2 |
| 13 | 快捷·书桌 | 542 | — | 点击→书桌页 | `stationery.list()`（后续） | 🔜 P2 |
| 14 | 快捷·成就 | 542 | — | 点击→成就页 | `achievement.list()`（后续） | 🔜 P2 |
| 15 | 快捷·邀请 | 542 | — | 点击→邀请页 | `invitation.getProgress()`（后续） | 🔜 P2 |
| 16 | 推荐列表 | 640 | `recommendations` | 点击→章节详情 | `knowledge.getRecommendations()` | ✅ 已有 |
| 17 | 学习统计 | — | `stats` | — | `knowledge.getStudyStats()` | ✅ 已有 |
| 18 | 学习进度 | — | `progress` `overallPercent` | — | `knowledge.getStudyProgress()` | ✅ 已有 |

---

## 二、需扩展的已有 API

### 2.1 ContinueLearning（P0 立即）

**当前类型**：
```typescript
interface ContinueLearning {
  lastLessonId: string | null;
  lastLessonTitle: string | null;
  lastSubjectId: string | null;
  lastSubjectName: string | null;
}
```

**需新增字段**：
```typescript
interface ContinueLearning {
  // ... 现有字段
  lastChapterOrder: number | null;    // 章节序号，如 3 → 显示"第3章"
  totalLessonsCount: number | null;   // 课程总数，如 24
  estimatedMinutes: number | null;    // 预计剩余学习时长，如 45
}
```

**前端格式**：
- 标题：`"学科名·第N章"`（无此字段时走 WXML 兜底 `"HTML基础·第3章"`）
- 进度：`"已学 N/M 节 · 预计 X 分钟"`（无此字段时走 WXML 兜底）

### 2.2 UserProfile（P1）

**需扩展字段**：
```typescript
interface UserProfile {
  // ... 现有字段
  level: number | null;              // 用户等级，如 3
  loginDays: number | null;          // 连续登录天数，如 12
  userTitle: string | null;          // 当前称号，如 "逻辑思考者"
}
```

**前端格式**：
- `"小明 · Lv.3"`
- `"逻辑思考者 · 连续12天"`

---

## 三、需要新增的 SDK API

### 3.1 points 积分模块（P1）

| 方法 | 说明 | 参数 | 返回 |
|------|------|------|------|
| `points.getBalance()` | 获取积分余额 | — | `{ balance: number }` |
| `points.getDailyQuota()` | 获取今日积分配额 | — | `{ maxPoints: number, earnedPoints: number }` |
| `points.checkin()` | 每日签到 | — | `{ success: boolean, reward: number, alreadyClaimed: boolean }` |
| `points.getHistory(params?)` | 积分流水（后续） | `{ page?, size? }` | `{ list: PointRecord[], total: number }` |

### 3.2 challenge 挑战模块（P1）

| 方法 | 说明 | 参数 | 返回 |
|------|------|------|------|
| `challenge.getStatus()` | 获取今日挑战状态 | — | `{ available: boolean, reward: number, completed: boolean }` |
| `challenge.start()` | 开始每日挑战 | — | `{ challengeId: string, questions: Question[] }` |

### 3.3 ad 广告模块（P1）

| 方法 | 说明 | 参数 | 返回 |
|------|------|------|------|
| `ad.getDailyCount()` | 获取今日广告剩余次数 | — | `{ remaining: number, maxPerDay: number, rewardPerView: number }` |
| `ad.report()` | 上报广告观看完成 | `{ adType: string }` | `{ success: boolean, reward: number }` |

### 3.4 review 复习模块（P1）

| 方法 | 说明 | 参数 | 返回 |
|------|------|------|------|
| `review.getPendingCount()` | 获取待复习数量 | — | `{ count: number }` |
| `review.getPendingList(params?)` | 获取待复习列表（复习页详情） | `{ page?, size? }` | `{ list: ReviewItem[], total: number }` |

### 3.5 ranking 排行模块（P2 后续）

| 方法 | 说明 | 参数 | 返回 |
|------|------|------|------|
| `ranking.getList(params)` | 获取排行榜 | `{ type: string, page?, size? }` | `{ list: RankItem[], myRank: RankItem, total: number }` |

### 3.6 stationery 文具模块（P2 后续）

| 方法 | 说明 | 参数 | 返回 |
|------|------|------|------|
| `stationery.list()` | 获取文具列表 | — | `{ list: StationeryItem[] }` |
| `stationery.getDropRate()` | 获取文具掉落概率 | — | `{ rates: DropRate[] }` |

### 3.7 achievement 成就模块（P2 后续）

| 方法 | 说明 | 参数 | 返回 |
|------|------|------|------|
| `achievement.list()` | 获取成就列表 | — | `{ list: AchievementItem[], total: number }` |

### 3.8 invitation 邀请模块（P2 后续）

| 方法 | 说明 | 参数 | 返回 |
|------|------|------|------|
| `invitation.getProgress()` | 获取邀请进度 | — | `{ invitedCount: number, reward: string }` |
| `invitation.generatePoster()` | 生成邀请海报 | — | `{ posterUrl: string }` |

---

## 四、优先级汇总

| 优先级 | 数量 | 内容 |
|:------:|:----:|------|
| **P0（阻塞当前）** | 1 方法 + 3 字段 | `ContinueLearning` 字段扩展 |
| **P1（首页数据）** | 8 方法 + 3 字段 | 积分(3) / 挑战(1) / 广告(2) / 复习(2) / UserProfile(3) |
| **P2（入口页）** | 4 方法 | 排行 / 文具 / 成就 / 邀请 |
