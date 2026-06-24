# SDK 适配问题反馈清单

> 提交方：前端团队
> 日期：2026-06-24
> SDK 版本：`@zhixiaoji/api-sdk-wechat@0.15.1`（最新）
> 原则：前端不修改 SDK 源码/构建产物，不强行适配。以下问题需后端 SDK 团队确认并修复。

---

## v0.15.1 更新对照（v0.15.0 → v0.15.1 已修复项）

| 问题 | 状态 | 说明 |
|------|------|------|
| `.d.ts` 缺失 14 个模块类型 | ✅ 已修复 | `index.d.ts` 完整声明 17 个 API 模块 + `createWechatApiClient` 返回类型 |
| `auth-api.d.ts` 签名过期 | ✅ 已修复 | `uploadFile`/`uploadAvatar` 不再需要 `userId`，`updateProfile` 含 8 参数 |
| `knowledge-api.d.ts` 缺失 4 方法 | ✅ 已修复 | `getLearnStats`/`listCategoriesWithProgress`/`getSubjectWithProgress`/`getLessonWithProgress` 均已声明 |
| `learning-api.d.ts` 缺失 1 方法 | ✅ 已修复 | `recordLessonFeedback` 已声明 |

---

## 一、`/upload` 接口返回字段名不明确（🔴 仍待确认）

### 现象
SDK 类型定义 `UploadResponse` 声明返回 `fileUrl` 字段：
```typescript
interface UploadResponse {
  fileId: string;
  fileName: string;
  fileUrl: string;   // 类型声明
  fileSize: number;
}
```
前端无法确认后端实际返回的字段名是 `fileUrl` 还是 `url`。

### 前端临时兼容方案
`services/auth-service.js` `uploadAvatar()` 方法已采用双字段兼容：
```js
var avatarUrl = result.data.fileUrl || result.data.url;
```
无论后端返回哪个字段名，前端都能正确获取。**但请注意：此方案仅为临时兜底，后端应统一字段名并同步类型定义。**

### 需后端确认
- `/upload` 接口实际返回 JSON 中，文件 URL 的字段名是什么？
- 若实际返回 `url`，请修正 `UploadResponse` 类型定义为 `url`；若实际返回 `fileUrl`，则无需修改。

### 影响范围
前端 `services/auth-service.js` 的 `uploadAvatar` 方法（已做兼容处理）。

---

## 二、`getLearningPath` 的 pathType 取值三处矛盾（🔴 仍待确认）

### 现象
同一参数 `pathType`，SDK 定义互相矛盾：

| 来源 | 允许值 |
|------|------|
| README.md | `'quick' \| 'interest' \| 'weakness'` |
| `.d.ts` | `string`（无枚举约束） |
| 实际运行代码 | `'main' \| 'target' \| 'free'`（强校验，传错抛 `ValidationError`） |

实际运行代码的校验逻辑（v0.15.1 未变）：
```javascript
validateEnum(pathType, "pathType", ["main", "target", "free"])
```

### 需后端确认
1. `main` / `target` / `free` 三种路径分别对应什么业务含义？（主线？目标？自由？）
2. PRD 中规划了"主线/快速/兴趣/补弱"**四种**学习路径，SDK 只支持三种，是否缺少第四种？还是 PRD 需要调整？
3. 请统一 README、`.d.ts`、运行时代码三处的取值定义。

### 影响范围
前端学习路径选择功能（L3 页面）无法确定正确传参，当前阻塞。

---

## 三、README 文档过期（🟡 待后端更新）

SDK 的 `README.md` 是否已同步 v0.15.1 的变更待确认：
- `uploadFile`/`uploadAvatar` 标注 `userId` 是否为必填参数（实际已不需要）
- `getLearningPath` 的 `pathType` 取值是否与实际校验逻辑一致（问题二）

---

## 四、确认事项汇总

| # | 问题 | 状态 | 需后端动作 |
|---|------|------|------|
| 1 | `/upload` 返回字段名 | 🔴 待确认 | 明确是 `fileUrl` 还是 `url`，并同步类型定义 |
| 2 | `getLearningPath` pathType 取值 | 🔴 待确认 | 统一三处定义，确认业务语义，确认是否缺第四种路径 |
| 3 | `.d.ts` 过期 | 🟢 已修复 (v0.15.1) | — |
| 4 | README 过期 | 🟡 待确认 | 同步 `uploadFile`/`uploadAvatar`/`getLearningPath` 等方法的参数说明 |

---

## 五、后端 API 缺失字段清单（🟡 待后端补充）

基于 2026-06-24 联调验证，以下字段后端返回中不存在或格式不匹配。

### 5.1 `GET /auth/me` (auth.getProfile) — 缺失 `levelTitle`

后端实际返回 `level: number`（如 `1`），但无 `levelTitle: string`。

影响范围：
- `pages/profile/profile.js` — 用户卡头衔展示
- `pages/home/home.js` — 用户信息行头衔展示

前端临时方案：内置 7 级等级头衔映射表（`Lv.1 入门学习者` ~ `Lv.7 智慧导师`），用 `level` 数字拼接头衔。

需后端确认：是否在后端维护等级头衔映射？还是前端维护即可？

### 5.2 其他待验证字段

以下 API 前端已按 SDK 声明接入，但后端实际返回值待验证：

| API | 假设字段 | 使用位置 |
|-----|---------|---------|
| `points.getDailyTasks()` | `checkinDone`, `checkinPoints`, `maxDailyPoints`, `earnedPoints` | task-service.js, home.js |
| `challenge.getStatus()` | `completed`, `done`, `rewardPoints`, `available` | task-service.js, home.js |
| `ad.getDailyCount()` | `remaining`, `pointsPerAd` | task-service.js, home.js |
| `level.getMyLevel()` | `level`, `title`, `levelName` | home.js |
| `review.getPendingCount()` | `count`, `pendingCount`, `total` | home.js |
| `learning.getStats()` | `streakDays`, `quizAccuracy` | home.js, learn.js, profile.js |
| `learning.getContinueLearning()` | `lastSubjectId`, `lastSubjectName`, `lastChapterOrder`, `lastChapterIndex`, `lastChapterTitle`, `totalLessonsCompleted`, `totalLessonsCount`, `estimatedMinutes` | home.js |
| `knowledge.getStudyStats()` | `toLearn`, `toReview`, `mastered`, `accuracy` | home.js, learn.js |
| `knowledge.getStudyProgress()` | `categoryId`, `categoryName`, `totalLessons`, `completedLessons` | home.js |
| `knowledge.getRecommendations()` | `id`, `title`, `description`, `targetId` | home.js |
| `stationery.getStats()` | `total`, `count`, `owned` | profile.js |
| `achievement.getStats()` | `unlocked`, `completed`, `total` | profile.js |

---
## 附：前端当前适配状态

- `services/api-client.js` 已正确导出全部 17 个模块 ✅
- `services/auth-service.js` 的 `uploadAvatar(filePath)` 单参数调用 ✅
- `services/auth-service.js` 的 `updateProfile` 8 参数调用 ✅
- `services/auth-service.js` `uploadAvatar` 返回字段已双字段兼容 `fileUrl || url` ✅
- `services/knowledge-api.js` 14 个方法全部与 SDK v0.15.1 API 匹配 ✅
- `services/learning-api.js` 9 个方法全部与 SDK v0.15.1 API 匹配 ✅
- `services/task-service.js` 签到/挑战/广告三个每日任务已接入真实 SDK ✅
- `pages/home/home.js` 全部数据源已替换为真实 SDK API ✅
- `pages/profile/profile.js` 等级头衔已内置映射表（`levelTitle` 后端缺失）✅
- `pages/profile/profile.js` 连续天数/文具/成就已接入 real SDK ✅
- `getLearningPath` 调用 **待问题二确认后调整**
- `miniapp_npm/` 需在开发者工具中执行"构建 npm"生成
