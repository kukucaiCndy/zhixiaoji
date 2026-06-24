# 知晓记小程序 — 后端 API 需求文档（总览）

> **文档版本**：V2.0  
> **创建日期**：2026-06-24  
> **需求方**：前端（知晓记小程序）  
> **交付方**：后端团队  
> **SDK 版本**：@zhixiaoji/api-sdk-wechat v0.15.1  
> **PRD 版本**：V2.0  
> **说明**：本文档合并了此前 8 份独立需求文档，是后端 API 的唯一权威参考。

---

## 一、文档目的

本文档基于对小程序全部页面的代码 Review + 与后端联调验证，梳理：  
1. 当前页面功能实现状态及阻塞原因  
2. SDK 已定义但后端未实现/未部署的接口  
3. 后端实际返回值与前端假设字段的不匹配清单  
4. 建议的优先级与排期

---

## 二、页面实现状态

| # | 页面 | 状态 | 数据来源 | 阻塞原因 |
|:--:|------|:----:|---------|---------|
| 1 | `splash` | ✅ 完整 | 本地存储 | — |
| 2 | `auth/login-guide` | ✅ 完整 | 真实 API | — |
| 3 | `auth/user-setup` | ⚠️ 部分 | 本地存储 | 偏好未上报后端 |
| 4 | `home` | ⚠️ 部分 | 真实 API（部分字段待验证） | 见 §3 |
| 5 | `learn` | ⚠️ 部分 | 真实 API | 分类卡片缺 `color/progress` 字段 |
| 6 | `learn/category-detail` | ⚠️ 部分 | 真实 API | 科目缺 `chapterCount/progressPercent` |
| 7 | `learn/knowledge-chapters` | ✅ 完整 | 真实 API | — |
| 8 | `learn/subject-detail` | ✅ 完整 | 真实 API | — |
| 9 | `learn/lesson-content` | ✅ 完整 | 真实 API | — |
| 10 | `knowledge-card` | ⚠️ 部分 | 真实 API | `onHard()` 未调 API |
| 11 | `practice` | ❌ 空壳 | 无 | 缺 QuizApi 全部接口 |
| 12 | `wrong-questions` | ⚠️ 部分 | 真实 API | 重做功能未实现；薄弱分析页不存在 |
| 13 | `rank` | ❌ 仅 UI | 纯 Mock | 缺 LeaderboardApi |
| 14 | `profile` | ⚠️ 部分 | 部分真实 API | 缺 `levelTitle`（后端不返回，前端已内置映射表） |
| 15 | `profile/edit-profile` | ✅ 完整 | 真实 API | — |
| 16 | `profile/settings` | ⚠️ 部分 | 本地 | 通知/复习间隔 Toast 占位 |
| 17 | `agreement` | ✅ 完整 | 静态 | — |

**统计**：完整 7 / 部分 8 / 空壳 2

---

## 三、联调验证：后端字段不匹配清单

### 3.1 已确认缺失

| API | 缺失字段 | 前端假设值 | 当前处理 |
|-----|---------|-----------|---------|
| `GET /auth/me` | `levelTitle` | `data.levelTitle` | 前端内置 7 级映射表，用 `level` 拼接头衔 |
| `GET /auth/me` | `name` | `data.name` | `updateProfile` 已支持传 `name`，但 `getProfile` 不返回 |

### 3.2 待验证字段（前端已接入，后端返回待确认）

| API | 假设字段 | 使用位置 |
|-----|---------|---------|
| `points.getDailyTasks()` | `checkinDone`, `checkinPoints`, `maxDailyPoints`, `earnedPoints` | task-service.js, home.js |
| `challenge.getStatus()` | `completed`/`done`, `rewardPoints`, `available` | task-service.js |
| `ad.getDailyCount()` | `remaining`, `pointsPerAd` | task-service.js |
| `level.getMyLevel()` | `level`/`currentLevel`, `title`/`levelName` | home.js |
| `review.getPendingCount()` | `count`/`pendingCount`/`total` | home.js |
| `learning.getStats()` | `streakDays`, `quizAccuracy` | home.js, learn.js, profile.js |
| `learning.getContinueLearning()` | `lastSubjectId`, `lastChapterOrder`, `totalLessonsCompleted`, `estimatedMinutes` | home.js |
| `knowledge.getStudyStats()` | `toLearn`, `toReview`, `mastered`, `accuracy` | home.js, learn.js |
| `knowledge.getStudyProgress()` | `totalLessons`, `completedLessons` | home.js |
| `knowledge.getRecommendations()` | `id`, `title`, `description`, `targetId` | home.js |
| `stationery.getStats()` | `total`/`count`/`owned` | profile.js |
| `achievement.getStats()` | `unlocked`/`completed`, `total` | profile.js |

### 3.3 SDK 类型定义问题（v0.15.1 已修复大部分）

| 问题 | v0.15.0 | v0.15.1 |
|------|---------|---------|
| `.d.ts` 缺失 14 个模块类型 | 仅 3 个 | ✅ 17 个全部声明 |
| `uploadFile`/`uploadAvatar` 签名需要 userId | 需要 | ✅ 已移除 userId |
| `updateProfile` 缺少 `name` 参数 | 7 参数 | ✅ 8 参数 |
| `knowledge-api` 缺失 4 方法 | 缺失 | ✅ 已补齐 |
| `learning-api` 缺失 `recordLessonFeedback` | 缺失 | ✅ 已补齐 |

**仍待确认**：
- `/upload` 返回字段名 `fileUrl` vs `url`（前端已双字段兼容）
- `getLearningPath` pathType 三处定义矛盾（运行时 `['main','target','free']`）

---

## 四、功能缺口分类总览

| 缺口类别 | SDK API 类 | 后端状态 | 前端状态 | 优先级 |
|---------|-----------|:-------:|:-------:|:------:|
| 刷题系统 | QuizApi | ❌ 未开始 | ❌ 未封装 | 🔴 P0 |
| 错题管理 | WrongQuestionApi | ❌ 未开始 | ❌ 未封装 | 🔴 P0 |
| 复习系统 | ReviewApi | ❌ 未开始 | ⚠️ 部分（`getPendingCount` 已调） | 🔴 P0 |
| 积分系统 | PointsApi | ⚠️ 待部署 | ✅ 已封装（task-service.js） | 🔴 P0 |
| 等级系统 | LevelApi | ⚠️ 待部署 | ✅ 已调（home.js） | 🔴 P0 |
| 每日挑战 | ChallengeApi | ⚠️ 待部署 | ✅ 已调（task-service.js） | 🔴 P0 |
| 广告系统 | AdApi | ⚠️ 待部署 | ✅ 已调（task-service.js） | 🟡 P1 |
| 文具系统 | StationeryApi | ❌ 未开始 | ✅ 已调 `getStats`（profile.js） | 🟡 P1 |
| 排行榜 | LeaderboardApi | ❌ 未开始 | ❌ 未封装 | 🟡 P1 |
| 成就系统 | AchievementApi | ❌ 未开始 | ✅ 已调 `getStats`（profile.js） | 🟡 P1 |
| 邀请系统 | InviteApi | ❌ 未开始 | ❌ 未封装 | 🟢 P2 |
| 用户偏好 | PreferenceApi | ❌ 未开始 | ❌ 未封装 | 🟡 P1 |
| 应用配置 | ConfigApi | ❌ 未开始 | ❌ 未封装 | 🟡 P1 |
| 积分解锁 | —（无专用 API） | ❌ 未开始 | ❌ 无 | 🔴 P0 |

---

## 五、详细需求清单

### 5.1 知识分类卡片字段扩展（`listCategories` / `listCategoriesWithProgress`）

**现状**：Learn-L1 分类卡片设计稿需要 `color`/`started`/`progress`/`total`/`percent` 5 个字段，但 SDK `Category` 类型不含这些字段。当前前端用硬编码轮换配色，进度全部显示为 0。

**需后端补充**（建议在 `listCategoriesWithProgress` 中返回）：

```typescript
interface CategoryWithProgress extends Category {
  color: string;          // 主题色 hex，如 "#B5443A"
  started: boolean;       // 是否已开始
  progress: number;       // 已学科目数
  total: number;          // 总科目数
  percent: number;        // 进度 0-100
}
```

### 5.2 科目详情字段扩展（`getSubject` / `getSubjectWithProgress`）

**现状**：CategoryDetail-L3 科目列表需展示 `chapterCount`/`learnedChapters`/`progressPercent`/`unlockPoints`，但 `SubjectSummary` 不含这些字段。

**需后端补充**：

```typescript
interface SubjectSummary {
  // ... 现有字段
  chapterCount: number;
  learnedChapters: number;
  progressPercent: number;
  unlockPoints: number;
}
```

### 5.3 刷题系统（QuizApi）— 🔴 P0

SDK 已定义 8 个方法，需后端实现：

| 方法 | 路由 | 说明 |
|------|------|------|
| `startChapterPractice(chapterId)` | `POST /quiz/chapter-practice` | 章节练习（12题） |
| `startDailyChallenge()` | `POST /quiz/daily-challenge` | 每日挑战（12题） |
| `startWrongReview(count)` | `POST /quiz/wrong-review` | 错题重练 |
| `startComprehensive()` | `POST /quiz/comprehensive` | 综合测验（50题） |
| `startSubjectExam(subjectId)` | `POST /quiz/subject-exam` | 学科考试（50题） |
| `answer(sessionId, questionId, selectedAnswer)` | `POST /quiz/sessions/:sessionId/answer` | 提交答案 |
| `complete(sessionId, durationSeconds)` | `POST /quiz/sessions/:sessionId/complete` | 完成会话 |
| `getResult(sessionId)` | `GET /quiz/sessions/:sessionId/result` | 获取结果 |

**关键数据结构**：

```typescript
interface Question {
  id: string;
  type: 'single' | 'multiple' | 'judge';
  stem: string;
  options: { key: string; content: string }[];
  difficulty: 'beginner' | 'basic' | 'advanced';
}

interface QuizResult {
  sessionId: string;
  totalQuestions: number;
  correctCount: number;
  score: number;
  accuracy: number;
  durationSeconds: number;
  passed: boolean;
  pointsEarned: number;
  stationeryDrop?: StationeryDrop;
  wrongDistribution: { subjectId: string; subjectName: string; wrongCount: number }[];
  completedAt: string;
}
```

### 5.4 复习系统（ReviewApi）— 🔴 P0

| 方法 | 路由 | 说明 |
|------|------|------|
| `getPendingCount()` | `GET /review/pending-count` | 待复习数 |
| `getPendingList(page, pageSize)` | `GET /review/pending` | 待复习列表 |
| `getCalendar(month)` | `GET /review/calendar` | 复习日历 |
| `generateSchedule(chapterId, preset)` | `POST /review/generate` | 生成艾宾浩斯复习计划 |
| `completeReview(scheduleId, quizSessionId)` | `POST /review/complete/:scheduleId` | 完成复习 |

### 5.5 积分系统（PointsApi）— 🔴 P0（待部署）

后端 Phase 2 代码已写，需编译部署。

| 方法 | 路由 | 说明 |
|------|------|------|
| `getBalance()` | `GET /points/balance` | 积分余额 |
| `getSummary()` | `GET /points/summary` | 积分汇总 |
| `listTransactions(type, page, pageSize)` | `GET /points/transactions` | 积分流水 |
| `checkin()` | `POST /points/checkin` | 签到（+15，每天1次） |
| `getDailyTasks()` | `GET /points/daily-tasks` | 今日任务状态 |

**积分规则**：

| 获取方式 | 积分 | 频率 |
|---------|:----:|------|
| 每日签到 | +15 | 每天 1 次 |
| 每日挑战 | +5 | 每天 1 次 |
| 看广告 | +30 | 每天 5 次 |
| 学科考试 ≥90分 | +150 | 每学科 1 次 |
| 综合测验 60-79/80-89/90-99/100 | +20/+30/+50/+100 | 每周 1 次 |
| 邀请好友 | +100 | 每人 1 次，上限 500 |

### 5.6 等级系统（LevelApi）— 🔴 P0（待部署）

| 方法 | 路由 | 说明 |
|------|------|------|
| `getMyLevel()` | `GET /levels/my` | 获取等级与称号 |

**等级标准**（PRD 6D.2）：

| 等级 | 称号 | 条件 |
|:----:|------|------|
| Lv.1 | 编程小白 | 注册即得 |
| Lv.2 | 代码学徒 | 累计 10 节课 |
| Lv.3 | 逻辑思考者 | 累计 50 节课 + 10 件文具 |
| Lv.4 | 算法新手 | 累计 100 节课 + 10 次章节练习 |
| Lv.5 | 程序达人 | 累计 200 节课 + 1 件高级文具 |
| Lv.6 | 代码高手 | 累计 500 节课 + 连续 30 天 |
| Lv.7 | 技术大牛 | 累计 1000 节课 + 1 件传说文具 |

### 5.7 每日挑战（ChallengeApi）— 🔴 P0（待部署）

| 方法 | 路由 | 说明 |
|------|------|------|
| `getStatus()` | `GET /challenge/status` | 今日是否可挑战 |
| `start()` | `POST /challenge/start` | 开始挑战（委托 QuizApi） |

### 5.8 广告系统（AdApi）— 🟡 P1（待部署）

| 方法 | 路由 | 说明 |
|------|------|------|
| `getDailyCount()` | `GET /ad/daily-count` | 今日剩余次数 |
| `report(adType)` | `POST /ad/report` | 上报观看完成 |

### 5.9 积分解锁机制 — 🔴 P0（需新增 SDK API）

SDK 无专用解锁 API，建议在 PointsApi 或新建 UnlockApi 中实现：

| 方法 | 路由 | 说明 |
|------|------|------|
| `unlockContent` | `POST /points/unlock` | 积分解锁内容 |
| `checkUnlockStatus` | `GET /points/unlock-status` | 查询解锁状态 |

**业务规则**：积分充足→70%直接扣/30%弹幸运选项；积分不足→提示看广告/赚积分。

### 5.10 文具系统（StationeryApi）— 🟡 P1

| 方法 | 路由 | 说明 |
|------|------|------|
| `listInventory(rarity, page, pageSize)` | `GET /stationery/inventory` | 文具列表 |
| `getStats()` | `GET /stationery/stats` | 文具统计 |
| `getDeskLayout()` | `GET /stationery/desk` | 书桌摆放 |
| `updateDeskLayout(layouts)` | `PUT /stationery/desk` | 更新摆放 |
| `compose(inventoryIds)` | `POST /stationery/compose` | 3合1合成 |

### 5.11 排行榜（LeaderboardApi）— 🟡 P1

| 方法 | 路由 | 说明 |
|------|------|------|
| `getRanking(type, period, limit)` | `GET /leaderboard` | 5 种榜单 × 4 种周期 |
| `getMyRank(type, period)` | `GET /leaderboard/my` | 我的排名 |

### 5.12 成就系统（AchievementApi）— 🟡 P1

| 方法 | 路由 | 说明 |
|------|------|------|
| `list(category)` | `GET /achievements` | 成就列表 |
| `getStats()` | `GET /achievements/stats` | 成就统计 |
| `checkAndUnlock(conditionTypes)` | `POST /achievements/check` | 检查解锁成就 |

### 5.13 用户偏好（PreferenceApi）— 🟡 P1

| 方法 | 路由 | 说明 |
|------|------|------|
| `get()` | `GET /preferences` | 获取偏好 |
| `update(...)` | `PATCH /preferences` | 部分更新 |

### 5.14 应用配置（ConfigApi）— 🟡 P1

| 方法 | 路由 | 说明 |
|------|------|------|
| `getAppConfig()` | `GET /config/app` | 隐私政策 URL、版本信息 |

### 5.15 邀请系统（InviteApi）— 🟢 P2

| 方法 | 路由 | 说明 |
|------|------|------|
| `getInviteCode()` | `GET /invite/code` | 邀请码 |
| `listRecords(page, pageSize)` | `GET /invite/records` | 邀请记录 |
| `getStats()` | `GET /invite/stats` | 邀请统计 |
| `bindInviteCode(code)` | `POST /invite/bind` | 绑定邀请码 |

---

## 六、接口规范

| 维度 | 规范 |
|------|------|
| 响应格式 | `{ code: 0, data: T, message: "ok" }` |
| 分页 | `{ list: T[], total: number, page: number, pageSize: number }` |
| 时间格式 | ISO8601（`2026-06-24T08:30:00.000Z`） |
| ID 格式 | UUID |
| 枚举值 | 小写字符串 |
| 空值 | `null`（非空字符串 `""`） |
| 头像 URL | 完整 HTTPS 地址 |

### 频率限制

| 接口 | 限制 |
|------|------|
| `POST /points/checkin` | 每天 1 次 |
| `POST /quiz/daily-challenge` | 每天 1 次 |
| `POST /quiz/comprehensive` | 每周 1 次 |
| `POST /ad/report` | 每天 5 次 |

---

## 七、后端 Phase 2 部署验证清单

| 模块 | 验证接口 | 备注 |
|------|---------|------|
| PointsModule | `GET /points/balance`、`POST /points/checkin`、`GET /points/daily-tasks` | |
| LevelModule | `GET /levels/my` | 7 级等级定义应自动灌入 |
| AdModule | `GET /ad/daily-count`、`POST /ad/report` | |
| ProfileModule | `GET /profile`、`PATCH /profile` | 聚合数据 |
| ChallengeModule | `GET /challenge/status` | |

---

## 八、优先级与排期

### P0（阻塞核心功能）

| 需求 | 后端工作量 |
|------|:---------:|
| 知识分类卡片字段扩展 | 小 |
| 科目详情字段扩展 | 小 |
| 刷题系统 5 种模式 | 大（2-3周） |
| 错题管理 | 中（1周） |
| 复习系统 | 中（1-2周） |
| 积分系统（部署验证） | 小 |
| 等级系统（部署验证） | 小 |
| 每日挑战（部署验证） | 中 |
| 积分解锁机制 | 中（1周） |

### P1（重要功能）

| 需求 | 后端工作量 |
|------|:---------:|
| 广告系统（部署验证） | 小 |
| 文具系统 | 大（2周） |
| 文具掉落机制（附带返回） | 中（1周） |
| 排行榜 | 中（1周） |
| 成就系统 | 中（1-2周） |
| 用户偏好 | 中（1周） |
| 应用配置 | 小（3天） |

### P2（可延后）

| 需求 | 后端工作量 |
|------|:---------:|
| 邀请系统 | 中（1-2周） |

---

## 九、前端当前适配状态

- `services/api-client.js` — 导出全部 17 个 SDK 模块 ✅
- `services/auth-service.js` — upload 双字段兼容 `fileUrl || url` ✅
- `services/knowledge-api.js` — 14 个方法与 SDK 匹配 ✅
- `services/learning-api.js` — 9 个方法与 SDK 匹配 ✅
- `services/task-service.js` — 签到/挑战/广告 SDK 已接入 ✅
- `pages/home/home.js` — 全部数据源已替换为真实 SDK API ✅
- `pages/profile/profile.js` — 等级映射表 + 连续天数/文具/成就 SDK 已接入 ✅
- `getLearningPath` pathType 取值 — 待后端确认后调整
- `miniapp_npm/` — 需在微信开发者工具中执行"构建 npm"生成

---

## 附录：SDK v0.15.1 API 方法签名汇总

### AuthApi
```
miniappLogin(code) → POST /auth/miniapp/login
refreshToken(refreshToken) → POST /auth/token/refresh
logout() → POST /auth/logout
getProfile() → GET /auth/me
updateProfile(userId, nickname?, email?, address?, bio?, gender?, birthday?, name?) → PATCH /auth/users/:userId
uploadFile(filePath, type?) → POST /upload
uploadAvatar(filePath) → POST /upload (type=avatar)
```

### KnowledgeApi
```
listCategories(params?) → GET /knowledge/categories
getCategory(id) → GET /knowledge/categories/:id
listSubjects(params?) → GET /knowledge/subjects
getSubject(id) → GET /knowledge/subjects/:id
listChapters(params?) → GET /knowledge/chapters
getChapter(id) → GET /knowledge/chapters/:id
listLessons(params?) → GET /knowledge/lessons
getLesson(id) → GET /knowledge/lessons/:id
getStudyStats() → GET /knowledge/stats
getLearnStats() → GET /knowledge/learn-stats
getStudyProgress() → GET /knowledge/progress
getRecommendations() → GET /knowledge/recommendations
getWrongQuestions(status?, category?) → GET /knowledge/wrong-questions
listCategoriesWithProgress() → GET /knowledge/categories-with-progress
getSubjectWithProgress(id) → GET /knowledge/subjects/:id/with-progress
getLessonWithProgress(id) → GET /knowledge/lessons/:id/with-progress
```

### LearningApi
```
markLearned(lessonId, studyMinutes) → POST /learning/lessons/:lessonId/learn
recordLessonFeedback(lessonId, feedback, studyDuration?) → POST /learning/lessons/:lessonId/feedback
toggleBookmark(lessonId) → POST /learning/lessons/:lessonId/bookmark
listBookmarks(params?) → GET /learning/bookmarks
getProgress(subjectId?) → GET /learning/progress
getCalendar(month) → GET /learning/calendar
getStats() → GET /learning/stats
getContinueLearning() → GET /learning/continue
getLearningPath(pathType) → GET /learning/paths
```

### QuizApi
```
startChapterPractice(chapterId) → POST /quiz/chapter-practice
startDailyChallenge() → POST /quiz/daily-challenge
startWrongReview(count) → POST /quiz/wrong-review
startComprehensive() → POST /quiz/comprehensive
startSubjectExam(subjectId) → POST /quiz/subject-exam
answer(sessionId, questionId, selectedAnswer) → POST /quiz/sessions/:sessionId/answer
complete(sessionId, durationSeconds) → POST /quiz/sessions/:sessionId/complete
getResult(sessionId) → GET /quiz/sessions/:sessionId/result
```

### 其他模块
```
PointsApi:    getBalance / getSummary / listTransactions / checkin / getDailyTasks
LevelApi:     getMyLevel
ChallengeApi: getStatus / start
AdApi:        getDailyCount / report
ProfileApi:   getProfile / updateProfile / createDeletionRequest / cancelDeletionRequest / getDeletionRequest
WrongQuestionApi: list / getStats / remove
ReviewApi:    getPendingCount / getPendingList / getCalendar / generateSchedule / completeReview
StationeryApi: listInventory / getStats / getDeskLayout / updateDeskLayout / compose
LeaderboardApi: getRanking / getMyRank
AchievementApi: list / getStats / checkAndUnlock
InviteApi:    getInviteCode / listRecords / getStats / bindInviteCode
PreferenceApi: get / update
ConfigApi:    getAppConfig
```

---

*本文档由前端团队汇总，请后端团队评估后反馈排期。*
