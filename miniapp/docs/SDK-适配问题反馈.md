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

## 附：前端当前适配状态

- `services/api-client.js` 已正确导出全部 17 个模块 ✅
- `services/auth-service.js` 的 `uploadAvatar(filePath)` 单参数调用 ✅
- `services/auth-service.js` 的 `updateProfile` 8 参数调用 ✅
- `services/auth-service.js` `uploadAvatar` 返回字段已双字段兼容 `fileUrl || url` ✅
- `services/knowledge-api.js` 14 个方法全部与 SDK v0.15.1 API 匹配 ✅
- `services/learning-api.js` 9 个方法全部与 SDK v0.15.1 API 匹配 ✅
- `getLearningPath` 调用 **待问题二确认后调整**
- `miniapp_npm/` 需在开发者工具中执行"构建 npm"生成
