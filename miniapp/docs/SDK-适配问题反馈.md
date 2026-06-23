# SDK 适配问题反馈清单

> 提交方：前端团队
> 日期：2026-06-24
> SDK 版本：`@zhixiaoji/api-sdk-wechat@0.15.0`
> 原则：前端不修改 SDK 源码/构建产物，不强行适配。以下问题需后端 SDK 团队确认并修复。

---

## 一、`/upload` 接口返回字段名不明确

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
但前端按此类型取 `result.data.fileUrl` 时无法确认是否与后端实际返回一致，需后端明确 `/upload` 接口实际返回的字段名是 `fileUrl` 还是 `url`。

### 需后端确认
- `/upload` 接口实际返回 JSON 中，文件 URL 的字段名是什么？
- 若实际返回 `url`，请修正 `UploadResponse` 类型定义为 `url`；若实际返回 `fileUrl`，前端将统一改为 `fileUrl`。

### 影响范围
前端 `services/auth-service.js` 的 `uploadAvatar` 方法，影响头像上传后本地用户信息更新。

---

## 二、`getLearningPath` 的 pathType 取值三处矛盾

### 现象
同一参数 `pathType`，SDK 三处定义互相矛盾：

| 来源 | 允许值 |
|------|------|
| README.md | `'quick' \| 'interest' \| 'weakness'` |
| `learning-api.d.ts` | `string`（无枚举约束） |
| 实际运行代码 `dist/index.js` | `'main' \| 'target' \| 'free'`（强校验，传错抛 `ValidationError`） |

实际运行代码的校验逻辑：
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

## 三、`.d.ts` 类型定义严重过期

### 现象
`dist/` 下多个 `.d.ts` 文件与实际 JS 实现脱节，导致 TS 项目和 IDE 类型提示错误。建议后端执行 `npm run build:types` 重新生成。

### 具体差异清单

#### 3.1 `dist/index.d.ts` 缺失 14 个模块的类型导出

实际 `dist/index.js` 导出 17 个 API 模块，但 `index.d.ts` 仅声明 3 个（auth/knowledge/learning）。

缺失模块类型：
`PointsApi`、`LevelApi`、`ChallengeApi`、`AdApi`、`ProfileApi`、`QuizApi`、`WrongQuestionApi`、`ReviewApi`、`StationeryApi`、`LeaderboardApi`、`AchievementApi`、`InviteApi`、`PreferenceApi`、`ConfigApi`

同时 `createWechatApiClient` 返回类型也只声明了 `auth/knowledge/learning`，缺失其余 14 个属性的类型。

#### 3.2 `auth-api.d.ts` 签名过期

| 方法 | `.d.ts` 声明 | 实际 JS 实现 |
|------|------|------|
| `uploadFile` | `(filePath, userId, type?)` — 需要 userId | `(filePath, type='other')` — 不需要 userId，基于 Token 识别用户 |
| `uploadAvatar` | `(filePath, userId)` — 需要 userId | `(filePath)` — 不需要 userId |
| `updateProfile` | 7 参数（无 `name`） | 8 参数，第 8 个为 `name` |

#### 3.3 `knowledge-api.d.ts` 缺失 4 个方法

实际 JS 实现但 `.d.ts` 未声明的方法：
- `getLearnStats()` → `GET /knowledge/learn-stats`
- `listCategoriesWithProgress()` → `GET /knowledge/categories-with-progress`
- `getSubjectWithProgress(id)` → `GET /knowledge/subjects/:id/with-progress`
- `getLessonWithProgress(id)` → `GET /knowledge/lessons/:id/with-progress`

#### 3.4 `learning-api.d.ts` 缺失 1 个方法

实际 JS 实现但 `.d.ts` 未声明的方法：
- `recordLessonFeedback(lessonId, feedback, studyDuration)` → `POST /learning/lessons/:lessonId/feedback`

#### 3.5 README 文档过期

- README 中 `uploadFile`/`uploadAvatar` 仍标注 `userId` 为必填参数，与实际实现不符
- README 中 `getLearningPath` 的 pathType 取值与实际校验逻辑不符（见问题二）

### 修复建议
后端执行 `npm run build:types` 重新生成 `.d.ts`，并同步更新 README.md，确保三处一致：
1. 实际运行代码（`dist/index.js`）
2. 类型定义（`dist/*.d.ts`）
3. 文档（`README.md`）

---

## 四、确认事项汇总

| # | 问题 | 需后端动作 |
|---|------|------|
| 1 | `/upload` 返回字段名 | 明确是 `fileUrl` 还是 `url`，并同步类型定义 |
| 2 | `getLearningPath` pathType 取值 | 统一三处定义，确认业务语义，确认是否缺第四种路径 |
| 3 | `.d.ts` 过期 | 重新 `build:types`，补齐 14 个模块类型 + 修正 auth/knowledge/learning 签名 |
| 4 | README 过期 | 同步 `uploadFile`/`uploadAvatar`/`getLearningPath` 等方法的参数说明 |

---

## 附：前端当前适配状态

- `services/api-client.js` 已正确导出全部 17 个模块 ✅
- `services/auth-service.js` 的 `uploadAvatar(filePath)` 单参数调用 ✅（与实际 JS 一致）
- `services/auth-service.js` 的 `updateProfile` 8 参数调用 ✅（与实际 JS 一致）
- `uploadAvatar` 返回字段取值（`url` vs `fileUrl`）**待问题一确认后修改**
- `getLearningPath` 调用 **待问题二确认后修改**

前端在 SDK 修复前不做任何绕过/强适配，保持现状等待后端确认。
