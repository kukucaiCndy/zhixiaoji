# 后端 API 需求

> 本文档由前端根据功能迭代提出，提交后端团队评估实现。

---

## REQ-001: 用户偏好/兴趣标签提交接口

**提出时间**: 2026-06-22  
**优先级**: P0  
**关联页面**: `pages/auth/user-setup/user-setup`（用户引导 - 兴趣选择页）

### 背景

用户在首次使用（或重新设置偏好时），通过 3D 球形标签云页面选择感兴趣的技术方向（如 Python、JavaScript、AI 等）。当前 `onStart`（点击"开始探索"按钮）仅将所选标签存入本地 Storage，**未上报后端**。后端无法获知用户兴趣偏好的完整列表。

### 需求

提供一个 API 用于提交/更新用户选择的兴趣标签。

### 建议方案（二选一）

#### 方案 A：扩展现有 updateProfile 接口

在 `PATCH /auth/users/{userId}` 的请求体中新增 `interests` 字段，类型为 `string[]`：

```json
{
  "interests": ["Python", "JavaScript", "TypeScript", "AI", "机器学习"]
}
```

**SDK 变更**: `AuthApi.updateProfile()` 新增 `interests` 参数

#### 方案 B：新增独立的偏好接口

新增 `PUT /auth/preferences` 接口：

```json
// Request
{
  "interests": ["Python", "JavaScript", "TypeScript"]
}

// Response
{
  "code": 0,
  "message": "success"
}
```

**SDK 变更**: `AuthApi` 新增 `savePreferences(interests)` 方法

### 前端对接信息

| 参数 | 类型 | 说明 |
|------|------|------|
| `interests` | `string[]` | 用户选中的兴趣标签名称列表，来源于 `TAG_DATA` 中 `name` 字段 |

- 如果用户未选择任何标签（`selectedCount === 0`），仍可点击按钮，此时传空前缀 `[]`
- 该接口在 `onStart` 中调用，调用成功后再跳转首页
- 该接口也可能在后续"修改偏好"设置页中被复用
- 对应 LocalStorage key: `STORAGE_KEYS.USER_PREFERENCES`（当前仅前端使用）

### 前端预期调用方式（以方案 B 为例）

```js
// 调用 SDK
auth.savePreferences(interests).then(function(res) {
  if (res.code === 0) {
    wx.reLaunch({ url: '/pages/home/home' });
  }
});
```

### 补充

- `getProfile()` 返回的用户信息中也建议包含 `interests` 字段，用于"编辑偏好"页回显当前已选标签

---

## REQ-002: ContinueLearning 返回值补充进度百分比

**提出时间**: 2026-06-22  
**优先级**: P1  
**关联页面**: `pages/home/home`（首页 - 继续学习卡片）  
**关联接口**: `GET /learning/continue`（SDK `LearningApi.getContinueLearning()`）

### 背景

首页 "继续学习" Hero 卡片需要展示：科目名称、当前章节、当前小节、**总完成进度百分比**。

### 当前返回（v0.14.5）

```json
{
  "lastLessonId": "31e0f6bf-...",
  "lastLessonTitle": "2.6 基本运算符",
  "lastChapterId": "5c0ecb01-...",
  "lastChapterTitle": "第2章 Python基础语法与数据类型",
  "lastSubjectId": "9a94b36b-...",
  "lastSubjectName": "Python基础",
  "totalStudyDays": 2,
  "totalLessonsCompleted": 11
}
```

### 缺失字段

| 缺失字段 | 用途 | 说明 |
|----------|------|------|
| `progress` / `overallPercent` | 展示"已完成 X%"进度 | `totalLessonsCompleted` 只有绝对数，无法计算百分比（不知道总课程数） |

### 建议新增

- `totalLessonsCount` — 当前科目的总课程数（用于计算百分比）
- 或直接返回 `progressPercent` — 后端计算的完成百分比

### 前端影响

当前 Hero 卡片只能展示"已学 X 节"，无法展示百分比进度条。补充后可用于 `hero-progress` 显示。

---

*本文档随功能迭代持续更新。后端评估完成后请回复方案选择及预计交付版本。*
