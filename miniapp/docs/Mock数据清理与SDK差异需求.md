# Mock 数据清理与 SDK API 差异需求文档

> **生成时间**：2026-06-24
> **SDK 版本**：@zhixiaoji/api-sdk-wechat v0.15.0
> **背景**：全面 Review 项目中所有 Mock 数据（monk-api.js / monk-data.js / business-api.js），对比 SDK v0.15.0 API 能力，记录 SDK 无法满足的业务需求。

---

## 一、Mock 数据现状总览

### 1.1 Mock 文件清单

| 文件 | 用途 | 当前状态 |
|------|------|---------|
| `services/monk-data.js` | 纯 Mock 数据存储（user/tokens/learnStats/learnCategories/categoryDetails） | 已无页面直接引用，仅 monk-api.js 和 business-api.js 内部依赖 |
| `services/monk-api.js` | Mock 聚合服务（study/learn/points/rank/achievements/stationery） | 已无页面直接引用，所有页面已切换到真实 SDK API |
| `services/business-api.js` | 复用 SDK HttpClient 的通用请求封装 + Mock 兜底 | 仅被 monk-api.js 引用 |

### 1.2 页面引用情况

| 页面 | 原 Mock 引用 | 当前 SDK 引用 | 状态 |
|------|-------------|--------------|------|
| `pages/home/home.js` | ~~monkApi~~ | `knowledgeApi` + `learningApi` | ✅ 已适配 |
| `pages/learn/learn.js` | ~~monkApi.learn~~ | `knowledgeApi` + `learningApi` | ✅ 已适配 |
| `pages/learn/category-detail/category-detail.js` | ~~monkApi.learn~~ | `knowledgeApi` | ✅ 已适配 |
| `pages/learn/subject-detail/subject-detail.js` | ~~MOCK_SUBJECT_DETAIL~~ | `knowledgeApi` | ✅ 已适配 |
| `pages/learn/lesson-content/lesson-content.js` | ~~MOCK_LESSON~~ | `knowledgeApi` + `learningApi` | ✅ 已适配 |
| `pages/learn/knowledge-chapters/knowledge-chapters.js` | 无 Mock | `knowledgeApi` | ✅ 已适配 |
| `pages/knowledge-card/knowledge-card.js` | 无 Mock | `knowledgeApi` + `learningApi` | ✅ 已适配 |
| `pages/wrong-questions/wrong-questions.js` | 无 Mock | `knowledgeApi` | ✅ 已适配 |
| `pages/profile/profile.js` | 无 Mock | `auth.getProfile()`（via app.loadUserInfo） | ✅ 已适配 |
| `pages/profile/edit-profile/edit-profile.js` | 无 Mock | `auth.uploadAvatar` + `auth.updateProfile` | ✅ 已适配 |
| `pages/profile/settings/settings.js` | 无 Mock | `auth.logout` | ✅ 已适配 |
| `pages/auth/login-guide/login-guide.js` | 无 Mock | `auth.miniappLogin` | ✅ 已适配 |

---

## 二、SDK API 能力对比分析

### 2.1 已满足的 Mock 数据 → SDK 映射

| Mock 数据/接口 | SDK 替代方案 | 状态 |
|---------------|-------------|------|
| `mockStore.learnStats` (overallPct/streakDays/pendingCount/masteredCount/accuracy) | `learningApi.getStats()` (streakDays/quizAccuracy) + `knowledgeApi.getStudyStats()` (toLearn/toReview/mastered/accuracy) 组合计算 | ✅ 已满足（字段拆分到两个接口） |
| `mockStore.learnCategories` (id/name/icon/color/started/progress/total/percent) | `knowledgeApi.listCategories()` (id/name/icon/description/sortOrder/status) | ⚠️ 部分满足（见 2.2） |
| `mockStore.categoryDetails` (含 subjects: chapterCount/learnedChapters/progressPercent/unlockPoints) | `knowledgeApi.getCategory(id)` (含 subjects: id/name/icon/difficulty/sortOrder/status) | ⚠️ 部分满足（见 2.2） |
| `mockStore.user` (level/levelTitle/nextLevelExp/learnedCards/stats) | `auth.getProfile()` (id/nickname/avatarUrl/email/address/bio/gender/birthday/level/points/learnedCards/createdAt/lastActiveAt) | ⚠️ 部分满足（见 2.3） |

### 2.2 知识体系数据 — SDK 缺失字段

#### 问题 1：Category 缺少进度和展示字段

| 设计稿/Mock 需要的字段 | SDK Category 类型字段 | 差异 |
|----------------------|---------------------|------|
| `color` (主题色，用于卡片配色) | ❌ 无 | 缺失 |
| `started` (是否已开始学习) | ❌ 无 | 缺失 |
| `progress` (已学章节数) | ❌ 无 | 缺失 |
| `total` (总章节数) | ❌ 无 | 缺失 |
| `percent` (完成百分比) | ❌ 无 | 缺失 |

**影响页面**：`pages/learn/learn.js`（学习页分类卡片）
**当前处理**：使用前端硬编码 `CAT_BG_COLORS` 轮换配色，`progress/total/percent` 设为 0
**需求**：Category 接口或配套接口需返回每个分类的学习进度数据

#### 问题 2：SubjectSummary 缺少进度字段

| 设计稿/Mock 需要的字段 | SDK SubjectSummary 类型字段 | 差异 |
|----------------------|---------------------------|------|
| `chapterCount` (章节数) | ❌ 无 | 缺失 |
| `learnedChapters` (已学章节数) | ❌ 无 | 缺失 |
| `progressPercent` (进度百分比) | ❌ 无 | 缺失 |
| `unlockPoints` (解锁积分数) | ❌ 无 | 缺失（ChapterSummary 有，SubjectSummary 无） |

**影响页面**：`pages/learn/category-detail/category-detail.js`（分类详情页科目列表）
**当前处理**：进度字段全部省略，仅展示 `difficulty` 和 `status`
**需求**：SubjectSummary 需补充章节数和学习进度字段

#### 问题 3：StudyProgressItem 缺少 percent 字段

| 设计稿/Mock 需要的字段 | SDK StudyProgressItem 类型字段 | 差异 |
|----------------------|------------------------------|------|
| `percent` (完成百分比) | ❌ 无 | 缺失（有 totalLessons 和 completedLessons，但无直接 percent） |

**影响页面**：`pages/home/home.js` 第 91 行 `progress[i].percent`
**当前处理**：home.js 中直接使用 `progress[i].percent`，实际 SDK 返回的是 `completedLessons / totalLessons`，需前端计算
**需求**：前端需修复为 `Math.round(completedLessons / totalLessons * 100)`，或 SDK 补充 `percent` 字段

### 2.3 用户数据 — SDK 缺失字段

#### 问题 4：UserProfile 缺少设计稿需要的字段

| 设计稿/Mock 需要的字段 | SDK UserProfile 类型字段 | 差异 |
|----------------------|------------------------|------|
| `levelTitle` (等级标题，如"Lv.3 逻辑思考者") | ❌ 无 | 缺失（有 level 数字，无标题文本） |
| `nextLevelExp` (下一级所需经验) | ❌ 无 | 缺失 |
| `streakDays` (连续学习天数) | ❌ 无（在 LearningStats 中） | 需前端组合调用 |
| `name` (真实姓名) | ❌ 无（updateProfile 支持 name 参数，但 UserProfile 类型无 name 字段） | 类型定义不一致 |

**影响页面**：`pages/profile/profile.js`（等级标题展示）、`pages/profile/edit-profile/edit-profile.js`（姓名字段）
**当前处理**：levelTitle 硬编码为 'Lv.3 逻辑思考者'，name 字段可提交但 getProfile 不返回
**需求**：UserProfile 需补充 `name` 和 `levelTitle` 字段

### 2.4 SDK 完全无对应接口的业务模块

#### 问题 5：以下 Mock 服务在 SDK 中完全没有对应接口

| Mock 服务 | 路径 | 用途 | SDK 状态 | 影响功能 |
|----------|------|------|---------|---------|
| `pointsService` | `/points` | 积分获取/消耗/明细 | ❌ 无接口 | 积分商城、积分明细 |
| `rankService` | `/rank` | 5种排行榜 | ❌ 无接口 | 排行榜页面 |
| `achievementService` | `/achievements` | 成就系统 | ❌ 无接口 | 成就页面 |
| `stationeryService` | `/stationery` | 文具系统 | ❌ 无接口 | 我的书桌、文具详情 |

**影响页面**：当前这些功能页面的入口均为 `wx.showToast({ title: '功能即将上线' })`，尚未开发
**需求**：需后端补充积分、排行榜、成就、文具四个业务模块的 API

### 2.5 SDK 类型定义与实际实现不一致

#### 问题 6：UploadResponse 类型定义过时

| SDK .d.ts 定义 | SDK 实际运行时（index.js） | README 文档 |
|---------------|-------------------------|-------------|
| `{ fileId, fileName, fileUrl, fileSize }` | `{ url, filename, originalName, size, mimetype, type, processed }` | `{ fileId, fileName, fileUrl, fileSize }`（与 .d.ts 一致，但与运行时不一致） |

**影响**：前端已按运行时实际字段 `result.data.url` 适配，但 .d.ts 和 README 仍是旧定义
**需求**：SDK 需更新 .d.ts 类型定义和 README 文档

#### 问题 7：uploadAvatar / uploadFile .d.ts 签名过时

| SDK .d.ts 定义 | SDK 实际运行时（index.js） |
|---------------|-------------------------|
| `uploadAvatar(filePath: string, userId: string)` | `uploadAvatar(filePath: string)` — 无 userId |
| `uploadFile(filePath: string, userId: string, type?)` | `uploadFile(filePath: string, type?)` — 无 userId |

**影响**：前端已按运行时实际签名适配
**需求**：SDK 需更新 .d.ts 类型定义

#### 问题 8：updateProfile .d.ts 缺少 name 参数

| SDK .d.ts 定义 | SDK 实际运行时（index.js） |
|---------------|-------------------------|
| `updateProfile(userId, nickname?, email?, address?, bio?, gender?, birthday?)` | `updateProfile(userId, nickname?, email?, address?, bio?, gender?, birthday?, name?)` — 多一个 name |

**影响**：前端已按运行时实际签名适配
**需求**：SDK 需更新 .d.ts 类型定义

---

## 三、需求汇总

### 3.1 前端需修复（SDK 可满足，前端代码有 Bug）

| 编号 | 问题 | 文件 | 修复方案 |
|------|------|------|---------|
| F-1 | `home.js` 使用 `progress[i].percent` 但 SDK 无此字段 | `pages/home/home.js:91` | 改为 `Math.round(progress[i].completedLessons / progress[i].totalLessons * 100)` |

### 3.2 后端 SDK 需补充（SDK 无法满足）

| 编号 | 问题 | 优先级 | 建议方案 |
|------|------|--------|---------|
| B-1 | Category 缺少 color/started/progress/total/percent 字段 | P1 | 方案A：`listCategories` 返回值补充进度字段；方案B：新增 `getCategoryProgress()` 接口 |
| B-2 | SubjectSummary 缺少 chapterCount/learnedChapters/progressPercent/unlockPoints | P1 | `getCategory` 返回的 subjects 补充进度字段 |
| B-3 | UserProfile 缺少 levelTitle/nextLevelExp/name 字段 | P2 | `getProfile` 返回值补充，或新增 `getUserLevel()` 接口 |
| B-4 | 积分模块 API（/points）完全缺失 | P1 | 新增 PointsApi：获取积分余额、积分明细、消耗积分 |
| B-5 | 排行榜模块 API（/rank）完全缺失 | P2 | 新增 RankApi：5种榜单查询 |
| B-6 | 成就模块 API（/achievements）完全缺失 | P2 | 新增 AchievementApi：成就列表、达成进度 |
| B-7 | 文具模块 API（/stationery）完全缺失 | P2 | 新增 StationeryApi：文具列表、文具详情、合成 |
| B-8 | SDK .d.ts 类型定义与实际运行时不一致（UploadResponse/uploadAvatar/updateProfile） | P1 | 更新 .d.ts 文件和 README.md |

### 3.3 Mock 文件清理建议

`monk-api.js` 和 `monk-data.js` 已无页面直接引用，但 `business-api.js` 仍被 `monk-api.js` 引用。待确认以下子服务无其他引用后可清理：

- `monk-api.js` 导出的 `points/rank/achievements/stationery` 服务通过 `createService` 复用 SDK HttpClient，后端接口就绪后可直接使用
- 建议保留 `business-api.js` 的 `createService` 封装（复用 SDK HttpClient），清理 `monk-data.js` 中的纯 Mock 数据
