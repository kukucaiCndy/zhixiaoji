# 知晓记后端 - Phase 2 API 接口清单

> **版本**：V1.0
> **创建日期**：2026-05-25
> **状态**：开发中
> **适用对象**：WebApp 管理后台前端团队、Core Service 开发团队

---

## 概述

本文档为 Phase 2（知识管理服务）的完整 API 接口清单。Phase 2 涉及 **Knowledge Service**，基础路径为 `/api/v1/knowledge`（内部接口）和 `/api/v1/workflow`（工作流管理接口，前端可直接访问）。

### 统一响应格式

```json
{
  "code": 0,
  "data": {},
  "message": "ok"
}
```

分页响应：

```json
{
  "code": 0,
  "data": {
    "items": [],
    "total": 100,
    "page": 1,
    "pageSize": 20
  },
  "message": "ok"
}
```

### 接口鉴权方式

| 接口类别 | 调用方 | 鉴权方式 |
|----------|--------|----------|
| 知识体系 / 卡片 / 题目 | Core Service → Knowledge Service | `x-internal-key` 请求头 |
| AI 内容生成 | Core Service → Knowledge Service | `x-internal-key` 请求头 |
| 内容审核 | Core Service → Knowledge Service | `x-internal-key` 请求头 |
| 定时上下架 | Knowledge Service 内部 | 内部调用 |
| 工作流供应商（读） | WebApp 前端 | 公开 |
| 工作流供应商（写） | Core Service → Knowledge Service | `x-internal-key` 请求头 |
| 大模型配置（读） | WebApp 前端 | 公开 |
| 大模型配置（写） | Core Service → Knowledge Service | `x-internal-key` 请求头 |
| 工作流配置（读） | WebApp 前端 | 公开 |
| 工作流配置（写） | Core Service → Knowledge Service | `x-internal-key` 请求头 |

### 模块概览

| 模块编号 | 模块名称 | API 数量 | 实现状态 |
|:-------:|----------|:-------:|:------:|
| 2.1 | 知识体系管理 | 26 | ✅ 已实现（Category/Subject/Chapter/Lesson） |
| 2.2 | 知识卡片管理 | - | ❌ 废弃 |
| 2.3 | 题目管理 | - | ⬜ 延后 |
| 2.4 | AI 内容生成 | 2 | ✅ 已实现（工作流 SSE 执行） |
| 2.5 | 内容发布审核 | - | ✅ 已实现（Category show/hide + Subject publish/unpublish） |
| 2.6 | 定时上下架 | - | ❌ 废弃 |
| 2.7 | 工作流供应商管理 | 8 | ✅ 已实现 |
| 2.8 | 大模型配置管理 | 6 | ✅ 已实现 |
| 2.9 | 工作流配置管理 | 10 | ✅ 已实现 |

> Phase 2 总计 **约 52 个 API**，全部已实现。

---

## 2.1 知识体系管理（26 个 API）

> 基础路径：`/api/v1/knowledge/categories`、`/api/v1/knowledge/subjects`、`/api/v1/knowledge/chapters`、`/api/v1/knowledge/lessons`
>
> 实现状态：✅ 已实现
>
> **实际命名对应关系**：Category=分类、Subject=类目（知识体系）、Chapter=章节、Lesson=小结

### 2.1.1 GET /api/v1/knowledge/chapters

获取篇章列表。

| 参数 | 类型 | 必填 | 说明 |
|------|------|:----:|------|
| `status` | string | 否 | published / draft / all，默认 all |
| `sortBy` | string | 否 | sortOrder / createdAt，默认 sortOrder |

**响应示例**：

```json
{
  "code": 0,
  "data": [
    {
      "id": "chapter-id",
      "title": "计算机基础认知",
      "description": "了解计算机的基本组成和工作原理",
      "difficulty": "beginner",
      "sortOrder": 1,
      "status": "published",
      "sectionCount": 5,
      "createdAt": "2026-01-01T00:00:00Z",
      "updatedAt": "2026-04-01T00:00:00Z"
    }
  ],
  "message": "ok"
}
```

### 2.1.2 GET /api/v1/knowledge/chapters/:chapterId

获取篇章详情（含章节列表）。

**响应示例**：

```json
{
  "code": 0,
  "data": {
    "id": "chapter-id",
    "title": "计算机基础认知",
    "description": "了解计算机的基本组成和工作原理",
    "difficulty": "beginner",
    "sortOrder": 1,
    "status": "published",
    "sections": [
      {
        "id": "section-id-1",
        "title": "计算机是什么",
        "sortOrder": 1,
        "difficulty": "beginner",
        "cardCount": 3,
        "status": "published"
      }
    ],
    "createdAt": "2026-01-01T00:00:00Z",
    "updatedAt": "2026-04-01T00:00:00Z"
  },
  "message": "ok"
}
```

### 2.1.3 POST /api/v1/knowledge/chapters

创建篇章。

**请求体**：

```json
{
  "title": "新篇章标题",
  "description": "篇章描述",
  "difficulty": "beginner",
  "sortOrder": 7,
  "status": "draft"
}
```

| 字段 | 类型 | 必填 | 说明 |
|------|------|:----:|------|
| `title` | string | 是 | 篇章标题 |
| `description` | string | 否 | 篇章描述 |
| `difficulty` | string | 是 | beginner / intermediate / advanced |
| `sortOrder` | number | 是 | 排序序号 |
| `status` | string | 否 | published / draft，默认 draft |

### 2.1.4 PUT /api/v1/knowledge/chapters/:chapterId

更新篇章。请求体同创建。

### 2.1.5 DELETE /api/v1/knowledge/chapters/:chapterId

删除篇章（仅草稿状态可删除）。

**响应**：

```json
{
  "code": 0,
  "data": null,
  "message": "ok"
}
```

### 2.1.6 PUT /api/v1/knowledge/chapters/reorder

篇章排序。

**请求体**：

```json
{
  "order": ["chapter-id-1", "chapter-id-2", "chapter-id-3"]
}
```

| 字段 | 类型 | 必填 | 说明 |
|------|------|:----:|------|
| `order` | string[] | 是 | 按排序后的篇章 ID 顺序排列 |

### 2.1.7 GET /api/v1/knowledge/sections/:sectionId

获取章节详情。

**响应示例**：

```json
{
  "code": 0,
  "data": {
    "id": "section-id",
    "title": "计算机是什么",
    "chapterId": "chapter-id",
    "difficulty": "beginner",
    "sortOrder": 1,
    "prerequisiteSectionIds": [],
    "unlockPoints": 0,
    "status": "published",
    "createdAt": "2026-01-01T00:00:00Z",
    "updatedAt": "2026-04-01T00:00:00Z"
  },
  "message": "ok"
}
```

### 2.1.8 PUT /api/v1/knowledge/sections/reorder

章节排序（需指定篇章）。

**请求体**：

```json
{
  "chapterId": "chapter-id",
  "order": ["section-id-1", "section-id-2", "section-id-3"]
}
```

| 字段 | 类型 | 必填 | 说明 |
|------|------|:----:|------|
| `chapterId` | string | 是 | 所属篇章 ID |
| `order` | string[] | 是 | 按排序后的章节 ID 顺序排列 |

> 章节的创建/更新/删除通过 Core Service 的内部接口 `POST|PUT|DELETE /api/v1/internal/sections` 完成。

---

## 2.2 知识卡片管理

> 基础路径：`/api/v1/knowledge/cards`
>
> 实现状态：❌ 废弃（不在 Phase 2 范围内）

### 2.2.1 GET /api/v1/knowledge/cards

查询知识卡片列表（分页）。

| 参数 | 类型 | 必填 | 说明 |
|------|------|:----:|------|
| `sectionId` | string | 否 | 按章节筛选 |
| `chapterId` | string | 否 | 按篇章筛选 |
| `status` | string | 否 | published / draft / all |
| `difficulty` | string | 否 | beginner / intermediate / advanced |
| `keyword` | string | 否 | 搜索标题 |
| `page` | number | 否 | 默认 1 |
| `pageSize` | number | 否 | 默认 20 |

**响应示例**：

```json
{
  "code": 0,
  "data": {
    "items": [
      {
        "id": "card-id",
        "title": "什么是 CPU",
        "sectionId": "section-id",
        "difficulty": "beginner",
        "estimatedMinutes": 5,
        "status": "published",
        "createdAt": "2026-01-01T00:00:00Z",
        "updatedAt": "2026-04-01T00:00:00Z"
      }
    ],
    "total": 100,
    "page": 1,
    "pageSize": 20
  },
  "message": "ok"
}
```

### 2.2.2 GET /api/v1/knowledge/cards/:cardId

获取卡片详情。

**响应示例**：

```json
{
  "code": 0,
  "data": {
    "id": "card-id",
    "title": "什么是 CPU",
    "sectionId": "section-id",
    "difficulty": "beginner",
    "estimatedMinutes": 5,
    "content": {
      "concept": "CPU（中央处理器）是计算机的大脑...",
      "analogy": "CPU 就像是餐厅里的厨师...",
      "codeExample": "// CPU 执行指令的简化示例\nconst result = 1 + 1;",
      "codeLanguage": "javascript",
      "illustrationUrl": null,
      "summaryPoints": [
        "CPU 是计算机的核心运算部件",
        "CPU 通过执行指令来工作"
      ],
      "interactiveQuestion": "想一想，如果没有 CPU，计算机还能工作吗？"
    },
    "status": "published",
    "version": 3,
    "relatedCardIds": ["card-id-2", "card-id-3"],
    "createdAt": "2026-01-01T00:00:00Z",
    "updatedAt": "2026-04-01T00:00:00Z"
  },
  "message": "ok"
}
```

### 2.2.3 POST /api/v1/knowledge/cards

创建知识卡片。

**请求体**：

```json
{
  "title": "什么是 CPU",
  "sectionId": "section-id",
  "difficulty": "beginner",
  "estimatedMinutes": 5,
  "content": {
    "concept": "CPU（中央处理器）是计算机的大脑...",
    "analogy": "CPU 就像是餐厅里的厨师...",
    "codeExample": "// 代码示例",
    "codeLanguage": "javascript",
    "illustrationUrl": null,
    "summaryPoints": ["要点1", "要点2", "要点3"],
    "interactiveQuestion": "引导问题"
  },
  "status": "draft",
  "relatedCardIds": ["card-id-2"]
}
```

| 字段 | 类型 | 必填 | 说明 |
|------|------|:----:|------|
| `title` | string | 是 | 卡片标题 |
| `sectionId` | string | 是 | 所属章节 ID |
| `difficulty` | string | 是 | beginner / intermediate / advanced |
| `estimatedMinutes` | number | 否 | 预计学习时长（分钟） |
| `content.concept` | string | 是 | 核心概念阐述 |
| `content.analogy` | string | 否 | 类比解释 |
| `content.codeExample` | string | 否 | 代码示例 |
| `content.codeLanguage` | string | 否 | 代码语言 |
| `content.illustrationUrl` | string | 否 | 插图 URL |
| `content.summaryPoints` | string[] | 是 | 要点总结 |
| `content.interactiveQuestion` | string | 否 | 引导思考问题 |
| `status` | string | 否 | published / draft，默认 draft |
| `relatedCardIds` | string[] | 否 | 关联卡片 ID 列表 |

### 2.2.4 PUT /api/v1/knowledge/cards/:cardId

更新知识卡片。请求体同创建。

### 2.2.5 DELETE /api/v1/knowledge/cards/:cardId

删除知识卡片。

### 2.2.6 PATCH /api/v1/knowledge/cards/:cardId/status

上下架操作。

**请求体**：

```json
{
  "status": "published"
}
```

| 字段 | 类型 | 必填 | 说明 |
|------|------|:----:|------|
| `status` | string | 是 | published / draft / archived |

### 2.2.7 POST /api/v1/knowledge/cards/batch-status

批量上下架。

**请求体**：

```json
{
  "cardIds": ["card-id-1", "card-id-2"],
  "status": "published"
}
```

| 字段 | 类型 | 必填 | 说明 |
|------|------|:----:|------|
| `cardIds` | string[] | 是 | 卡片 ID 列表 |
| `status` | string | 是 | published / draft / archived |

### 2.2.8 GET /api/v1/knowledge/cards/:cardId/versions

获取卡片版本历史列表。

### 2.2.9 GET /api/v1/knowledge/cards/:cardId/versions/:versionId

获取卡片指定版本详情。

---

## 2.3 题目管理

> 基础路径：`/api/v1/knowledge/questions`
>
> 实现状态：⬜ 延后（Phase 3 后重新评估）

### 2.3.1 GET /api/v1/knowledge/questions

查询题目列表（分页）。

| 参数 | 类型 | 必填 | 说明 |
|------|------|:----:|------|
| `cardId` | string | 否 | 按关联卡片筛选 |
| `sectionId` | string | 否 | 按章节筛选 |
| `type` | string | 否 | single_choice / multiple_choice / true_false |
| `difficulty` | string | 否 | beginner / intermediate / advanced |
| `status` | string | 否 | published / draft / all |
| `page` | number | 否 | 默认 1 |
| `pageSize` | number | 否 | 默认 20 |

**响应示例**：

```json
{
  "code": 0,
  "data": {
    "items": [
      {
        "id": "question-id",
        "content": "CPU 的全称是什么？",
        "type": "single_choice",
        "difficulty": "beginner",
        "relatedCardIds": ["card-id-1"],
        "status": "published",
        "createdAt": "2026-01-01T00:00:00Z"
      }
    ],
    "total": 50,
    "page": 1,
    "pageSize": 20
  },
  "message": "ok"
}
```

### 2.3.2 GET /api/v1/knowledge/questions/:questionId

获取题目详情。

**响应示例**：

```json
{
  "code": 0,
  "data": {
    "id": "question-id",
    "content": "CPU 的全称是什么？",
    "type": "single_choice",
    "options": [
      { "key": "A", "content": "Central Processing Unit" },
      { "key": "B", "content": "Computer Personal Unit" },
      { "key": "C", "content": "Central Program Unit" },
      { "key": "D", "content": "Core Processing Unit" }
    ],
    "correctAnswer": "A",
    "explanation": "CPU 是 Central Processing Unit 的缩写...",
    "difficulty": "beginner",
    "relatedCardIds": ["card-id-1"],
    "status": "published",
    "createdAt": "2026-01-01T00:00:00Z",
    "updatedAt": "2026-04-01T00:00:00Z"
  },
  "message": "ok"
}
```

### 2.3.3 POST /api/v1/knowledge/questions

创建题目。

**请求体**：

```json
{
  "content": "CPU 的全称是什么？",
  "type": "single_choice",
  "options": [
    { "key": "A", "content": "Central Processing Unit" },
    { "key": "B", "content": "Computer Personal Unit" },
    { "key": "C", "content": "Central Program Unit" },
    { "key": "D", "content": "Core Processing Unit" }
  ],
  "correctAnswer": "A",
  "explanation": "CPU 是 Central Processing Unit 的缩写...",
  "difficulty": "beginner",
  "relatedCardIds": ["card-id-1"],
  "status": "draft"
}
```

| 字段 | 类型 | 必填 | 说明 |
|------|------|:----:|------|
| `content` | string | 是 | 题目内容 |
| `type` | string | 是 | single_choice / multiple_choice / true_false |
| `options[].key` | string | 是 | 选项标识（A/B/C/D） |
| `options[].content` | string | 是 | 选项内容 |
| `correctAnswer` | string | 是 | 正确答案 |
| `explanation` | string | 否 | 答案解析 |
| `difficulty` | string | 是 | beginner / intermediate / advanced |
| `relatedCardIds` | string[] | 否 | 关联卡片 ID |
| `status` | string | 否 | published / draft，默认 draft |

### 2.3.4 PUT /api/v1/knowledge/questions/:questionId

更新题目。请求体同创建。

### 2.3.5 DELETE /api/v1/knowledge/questions/:questionId

删除题目。

### 2.3.6 POST /api/v1/knowledge/questions/import

批量导入题目。

**请求头**：`Content-Type: multipart/form-data`

| 参数 | 类型 | 必填 | 说明 |
|------|------|:----:|------|
| `file` | File | 是 | Excel 文件（.xlsx） |

**响应示例**：

```json
{
  "code": 0,
  "data": {
    "imported": 50,
    "failed": 2,
    "errors": [
      { "row": 3, "reason": "缺少正确答案字段" },
      { "row": 15, "reason": "选项数量不足" }
    ]
  },
  "message": "ok"
}
```

### 2.3.7 GET /api/v1/knowledge/questions/export

批量导出题目。

| 参数 | 类型 | 必填 | 说明 |
|------|------|:----:|------|
| `sectionId` | string | 否 | 按章节筛选 |
| `difficulty` | string | 否 | 按难度筛选 |
| `status` | string | 否 | 按状态筛选 |

**响应**：Excel 文件（`application/vnd.openxmlformats-officedocument.spreadsheetml.sheet`）

### 2.3.8 POST /api/v1/knowledge/questions/batch

批量查询题目（不含答案，供学习端使用）。

**请求体**：

```json
{
  "cardIds": ["card-id-1", "card-id-2"],
  "type": null,
  "difficulty": null,
  "count": 10,
  "excludeQuestionIds": ["已做过的题目 ID"]
}
```

| 字段 | 类型 | 必填 | 说明 |
|------|------|:----:|------|
| `cardIds` | string[] | 否 | 关联卡片 ID 列表 |
| `type` | string | 否 | 题目类型筛选 |
| `difficulty` | string | 否 | 难度筛选 |
| `count` | number | 否 | 取题数量 |
| `excludeQuestionIds` | string[] | 否 | 排除的题目 ID |

**响应**（不含 `correctAnswer` 和 `explanation`）：

```json
{
  "code": 0,
  "data": [
    {
      "id": "question-id",
      "content": "题目内容",
      "type": "single_choice",
      "options": [...],
      "difficulty": "beginner",
      "relatedCardIds": ["card-id-1"]
    }
  ],
  "message": "ok"
}
```

### 2.3.9 POST /api/v1/knowledge/questions/:questionId/verify

验证答案。

**请求体**：

```json
{
  "selectedAnswer": "A"
}
```

**响应示例**：

```json
{
  "code": 0,
  "data": {
    "correct": true,
    "correctAnswer": "A",
    "explanation": "CPU 是 Central Processing Unit 的缩写...",
    "points": 3
  },
  "message": "ok"
}
```

### 2.3.10 POST /api/v1/knowledge/questions/detect-duplicates

题目查重。

**请求体**：

```json
{
  "content": "要检查的题目内容"
}
```

**响应示例**：

```json
{
  "code": 0,
  "data": {
    "duplicate": false,
    "similarQuestions": []
  },
  "message": "ok"
}
```

---

## 2.4 AI 内容生成

> 基础路径：`/api/v1/workflow`
>
> 实现状态：✅ 已实现（通过工作流模块 `POST /workflow/execute` SSE 流式执行 + `GET /workflow/executions/:taskId` 查询）

### 2.4.1 POST /api/v1/knowledge/ai/generate-card

AI 生成知识卡片（异步）。

**请求体**：

```json
{
  "topic": "什么是 RESTful API",
  "difficulty": "beginner",
  "requirements": "用餐厅点餐的类比来解释",
  "sectionId": "section-id"
}
```

| 字段 | 类型 | 必填 | 说明 |
|------|------|:----:|------|
| `topic` | string | 是 | 生成主题 |
| `difficulty` | string | 是 | beginner / intermediate / advanced |
| `requirements` | string | 否 | 额外要求/提示 |
| `sectionId` | string | 否 | 预关联章节 ID |

**响应**（同步返回任务 ID，异步生成）：

```json
{
  "code": 0,
  "data": {
    "taskId": "task-uuid",
    "status": "processing",
    "estimatedSeconds": 20
  },
  "message": "ok"
}
```

### 2.4.2 POST /api/v1/knowledge/ai/generate-question

AI 生成题目（异步）。

**请求体**：

```json
{
  "topic": "什么是 CPU",
  "difficulty": "beginner",
  "type": "single_choice",
  "cardId": "card-id"
}
```

| 字段 | 类型 | 必填 | 说明 |
|------|------|:----:|------|
| `topic` | string | 是 | 题目主题 |
| `difficulty` | string | 是 | beginner / intermediate / advanced |
| `type` | string | 是 | single_choice / multiple_choice / true_false |
| `cardId` | string | 否 | 关联卡片 ID |

**响应**：

```json
{
  "code": 0,
  "data": {
    "taskId": "task-uuid",
    "status": "processing",
    "estimatedSeconds": 15
  },
  "message": "ok"
}
```

### 2.4.3 GET /api/v1/knowledge/ai/tasks/:taskId

查询 AI 生成结果。

**响应**（处理中）：

```json
{
  "code": 0,
  "data": {
    "taskId": "task-uuid",
    "status": "processing",
    "progress": 50
  },
  "message": "ok"
}
```

**响应**（已完成 - 卡片生成）：

```json
{
  "code": 0,
  "data": {
    "taskId": "task-uuid",
    "status": "completed",
    "result": {
      "cardDraft": {
        "title": "什么是 RESTful API",
        "content": {
          "concept": "RESTful API 是一种 Web API 设计规范...",
          "analogy": "就像餐厅的点餐流程...",
          "codeExample": null,
          "summaryPoints": ["REST 是一种设计风格", "使用 HTTP 方法操作资源"],
          "interactiveQuestion": "..."
        }
      }
    }
  },
  "message": "ok"
}
```

**响应**（已完成 - 题目生成）：

```json
{
  "code": 0,
  "data": {
    "taskId": "task-uuid",
    "status": "completed",
    "result": {
      "questionDraft": {
        "content": "CPU 的全称是什么？",
        "type": "single_choice",
        "options": [
          { "key": "A", "content": "Central Processing Unit" },
          { "key": "B", "content": "Computer Personal Unit" },
          { "key": "C", "content": "Central Program Unit" },
          { "key": "D", "content": "Core Processing Unit" }
        ],
        "correctAnswer": "A",
        "explanation": "CPU 是 Central Processing Unit...",
        "difficulty": "beginner"
      }
    }
  },
  "message": "ok"
}
```

**响应**（失败）：

```json
{
  "code": 0,
  "data": {
    "taskId": "task-uuid",
    "status": "failed",
    "error": "AI 服务超时，请重试"
  },
  "message": "AI 生成失败"
}
```

---

## 2.5 内容发布审核

> 基础路径：`/api/v1/knowledge/`
>
> 实现状态：✅ 已实现（通过 Category show/hide + Subject publish/unpublish 控制，无需独立审核流程）

### 2.5.1 GET /api/v1/knowledge/content-review/pending

查询待审核的内容（卡片/题目）列表。

| 参数 | 类型 | 必填 | 说明 |
|------|------|:----:|------|
| `type` | string | 否 | card / question，默认全部 |
| `page` | number | 否 | 默认 1 |
| `pageSize` | number | 否 | 默认 20 |

**响应示例**：

```json
{
  "code": 0,
  "data": {
    "items": [
      {
        "id": "card-id",
        "type": "card",
        "title": "什么是 CPU",
        "submittedBy": "editor-id",
        "submittedAt": "2026-05-01T00:00:00Z",
        "status": "pending"
      }
    ],
    "total": 10,
    "page": 1,
    "pageSize": 20
  },
  "message": "ok"
}
```

### 2.5.2 POST /api/v1/knowledge/content-review/:contentType/:contentId/approve

审核通过。

| 参数 | 说明 |
|------|------|
| `contentType` | card / question |
| `contentId` | 卡片 ID 或题目 ID |

**响应**：

```json
{
  "code": 0,
  "data": null,
  "message": "ok"
}
```

### 2.5.3 POST /api/v1/knowledge/content-review/:contentType/:contentId/reject

驳回。

**请求体**：

```json
{
  "reason": "内容存在事实性错误，请修正后重新提交"
}
```

| 字段 | 类型 | 必填 | 说明 |
|------|------|:----:|------|
| `reason` | string | 是 | 驳回原因 |

---

## 2.6 定时上下架

> 基础路径：`/api/v1/knowledge/schedule`
>
> 实现状态：❌ 废弃（不在 Phase 2 范围内）

### 2.6.1 GET /api/v1/knowledge/schedule/pending-publish

查询所有已到上架时间的内容（Knowledge Service 内部定时任务调用）。

**响应示例**：

```json
{
  "code": 0,
  "data": {
    "items": [
      {
        "type": "card",
        "id": "card-id",
        "title": "什么是 CPU",
        "scheduledPublishAt": "2026-05-01T00:00:00Z"
      },
      {
        "type": "question",
        "id": "question-id",
        "content": "CPU 的全称是什么？",
        "scheduledPublishAt": "2026-05-01T00:00:00Z"
      }
    ]
  },
  "message": "ok"
}
```

---

## 2.7 工作流供应商管理（8 个 API）

> 基础路径：`/api/v1/knowledge/workflow/providers`
>
> 实现状态：✅ 已实现
>
> 读接口可被前端直接调用，写接口需 `x-internal-key` 鉴权

### 数据库表：`workflow_providers`

| 字段 | 类型 | 说明 |
|------|------|------|
| `id` | UUID | 主键 |
| `name` | varchar(128) | 供应商名称（唯一） |
| `description` | varchar(512) | 供应商描述 |
| `endpointUrl` | varchar(512) | 工作流访问 URL |
| `authType` | enum | api_key / oauth2 / bearer_token / custom |
| `authConfig` | jsonb | 鉴权详细配置 |
| `status` | varchar(32) | active / inactive |
| `createdAt` | datetime | 创建时间 |
| `updatedAt` | datetime | 更新时间 |

### 2.7.1 GET /api/v1/knowledge/workflow/providers/count

获取激活的供应商数量。

**响应示例**：

```json
{
  "code": 0,
  "data": { "count": 5 },
  "message": "ok"
}
```

### 2.7.2 GET /api/v1/knowledge/workflow/providers

获取供应商列表（分页+搜索）。

| 参数 | 类型 | 必填 | 说明 |
|------|------|:----:|------|
| `page` | number | 否 | 默认 1 |
| `pageSize` | number | 否 | 默认 20 |
| `status` | string | 否 | active / inactive |
| `keyword` | string | 否 | 按名称/描述搜索 |

**响应示例**：

```json
{
  "code": 0,
  "data": {
    "items": [
      {
        "id": "provider-uuid",
        "name": "Coze平台",
        "description": "字节跳动旗下 AI Bot 开发平台",
        "endpointUrl": "https://api.coze.cn/v1/workflow/run",
        "authType": "api_key",
        "authConfig": { "headerName": "Authorization", "prefix": "Bearer" },
        "status": "active",
        "createdAt": "2026-05-01T00:00:00Z",
        "updatedAt": "2026-05-20T00:00:00Z"
      }
    ],
    "total": 5,
    "page": 1,
    "pageSize": 20
  },
  "message": "ok"
}
```

### 2.7.3 GET /api/v1/knowledge/workflow/providers/:id

获取供应商详情。

### 2.7.4 POST /api/v1/knowledge/workflow/providers

创建供应商。

**请求头**：`x-internal-key: <密钥>`

**请求体**：

```json
{
  "name": "Coze平台",
  "description": "字节跳动旗下 AI Bot 开发平台",
  "endpointUrl": "https://api.coze.cn/v1/workflow/run",
  "authType": "api_key",
  "authConfig": {
    "headerName": "Authorization",
    "prefix": "Bearer",
    "apiKeyField": "api_key"
  },
  "status": "active"
}
```

| 字段 | 类型 | 必填 | 说明 |
|------|------|:----:|------|
| `name` | string | 是 | 供应商名称（唯一，1-128 字符） |
| `description` | string | 否 | 描述（最多 512 字符） |
| `endpointUrl` | string | 是 | 工作流访问 URL |
| `authType` | string | 是 | api_key / oauth2 / bearer_token / custom |
| `authConfig` | object | 否 | 鉴权配置（JSON 对象） |
| `status` | string | 否 | active / inactive，默认 active |

### 2.7.5 PUT /api/v1/knowledge/workflow/providers/:id

更新供应商。请求头需 `x-internal-key`，请求体字段均可选。

### 2.7.6 DELETE /api/v1/knowledge/workflow/providers/:id

删除供应商。请求头需 `x-internal-key`。

> 删除供应商会级联删除其下所有工作流配置（`ON DELETE CASCADE`）。

### 2.7.7 PATCH /api/v1/knowledge/workflow/providers/:id/status

更新供应商状态。

**请求头**：`x-internal-key: <密钥>`

**请求体**：

```json
{
  "status": "inactive"
}
```

### 2.7.8 GET /api/v1/knowledge/workflow/providers/:id/configs

获取指定供应商下的所有激活的工作流配置。

---

## 2.8 大模型配置管理（6 个 API）

> 基础路径：`/api/v1/knowledge/workflow/model-configs`
>
> 实现状态：✅ 已实现
>
> 读接口可被前端直接调用，写接口需 `x-internal-key` 鉴权

### 数据库表：`workflow_model_configs`

| 字段 | 类型 | 说明 |
|------|------|------|
| `id` | UUID | 主键 |
| `name` | varchar(128) | 配置名称 |
| `llmProvider` | varchar(64) | 大模型提供商（openai / anthropic 等） |
| `model` | varchar(64) | 模型型号（gpt-4 / claude-3-opus 等） |
| `apiKey` | varchar(256) | API Key |
| `inputMaxTokens` | integer | 输入最大 token 数 |
| `inputContextFields` | jsonb | 输入上下文字段列表 |
| `outputFormat` | varchar(32) | 输出格式（json / text / markdown） |
| `outputMaxTokens` | integer | 输出最大 token 数 |
| `thinkingLevel` | varchar(32) | 思考程度（low / medium / high） |
| `status` | varchar(32) | active / inactive |
| `createdAt` | datetime | 创建时间 |
| `updatedAt` | datetime | 更新时间 |

### 2.8.1 GET /api/v1/knowledge/workflow/model-configs

获取大模型配置列表（分页+筛选）。

| 参数 | 类型 | 必填 | 说明 |
|------|------|:----:|------|
| `page` | number | 否 | 默认 1 |
| `pageSize` | number | 否 | 默认 20（最大 100） |
| `llmProvider` | string | 否 | 按提供商筛选 |
| `status` | string | 否 | active / inactive |
| `keyword` | string | 否 | 按名称/提供商/型号搜索 |

**响应示例**：

```json
{
  "code": 0,
  "data": {
    "items": [
      {
        "id": "model-config-uuid",
        "name": "GPT-4 标准配置",
        "llmProvider": "openai",
        "model": "gpt-4",
        "apiKey": "sk-***",
        "inputMaxTokens": 8192,
        "inputContextFields": ["topic", "difficulty", "requirements"],
        "outputFormat": "json",
        "outputMaxTokens": 4096,
        "thinkingLevel": "medium",
        "status": "active",
        "createdAt": "2026-05-01T00:00:00Z",
        "updatedAt": "2026-05-20T00:00:00Z"
      }
    ],
    "total": 3,
    "page": 1,
    "pageSize": 20
  },
  "message": "ok"
}
```

### 2.8.2 GET /api/v1/knowledge/workflow/model-configs/:id

获取大模型配置详情。

### 2.8.3 POST /api/v1/knowledge/workflow/model-configs

创建大模型配置。

**请求头**：`x-internal-key: <密钥>`

**请求体**：

```json
{
  "name": "GPT-4 标准配置",
  "llmProvider": "openai",
  "model": "gpt-4",
  "apiKey": "sk-xxxxxxxxxxxxxxxxxxxxx",
  "inputMaxTokens": 8192,
  "inputContextFields": ["topic", "difficulty"],
  "outputFormat": "json",
  "outputMaxTokens": 4096,
  "thinkingLevel": "medium",
  "status": "active"
}
```

| 字段 | 类型 | 必填 | 说明 |
|------|------|:----:|------|
| `name` | string | 是 | 配置名称（1-128 字符） |
| `llmProvider` | string | 是 | 大模型提供商（openai / anthropic / coze 等） |
| `model` | string | 是 | 模型型号（gpt-4 / claude-3-opus 等） |
| `apiKey` | string | 是 | API Key |
| `inputMaxTokens` | number | 否 | 输入最大 token 数 |
| `inputContextFields` | string[] | 否 | 输入上下文字段列表 |
| `outputFormat` | string | 否 | 输出格式（json / text / markdown） |
| `outputMaxTokens` | number | 否 | 输出最大 token 数 |
| `thinkingLevel` | string | 否 | 思考程度（low / medium / high） |
| `status` | string | 否 | active / inactive |

### 2.8.4 PUT /api/v1/knowledge/workflow/model-configs/:id

更新大模型配置。请求头需 `x-internal-key`，请求体字段均可选。

### 2.8.5 DELETE /api/v1/knowledge/workflow/model-configs/:id

删除大模型配置。请求头需 `x-internal-key`。

### 2.8.6 PATCH /api/v1/knowledge/workflow/model-configs/:id/status

更新大模型配置状态。

**请求头**：`x-internal-key: <密钥>`

**请求体**：

```json
{
  "status": "inactive"
}
```

---

## 2.9 工作流配置管理（10 个 API）

> 基础路径：`/api/v1/knowledge/workflow/configs`
>
> 实现状态：✅ 已实现
>
> 读接口可被前端直接调用，写接口需 `x-internal-key` 鉴权

### 数据模型

一个工作流配置关联一个供应商（WorkflowProvider），包含多个节点（LLMNode），每个节点引用一个大模型配置（WorkflowModelConfig）。

```
WorkflowConfig ──1:N── WorkflowProvider
      │
      └── nodesConfig (jsonb)
            └── LLMNodeConfig[]
                  ├── nodeIndex
                  ├── nodeName
                  ├── modelConfigId → WorkflowModelConfig (查询时自动填充)
                  ├── systemPrompt
                  └── userPrompt
```

### 数据库表：`workflow_configs`

| 字段 | 类型 | 说明 |
|------|------|------|
| `id` | UUID | 主键 |
| `providerId` | UUID → FK | 关联供应商 |
| `type` | enum | chapter_generation / section_content_generation / image_generation / video_generation / questions_generation |
| `name` | varchar(128) | 工作流名称 |
| `nodeCount` | integer | 节点数量 |
| `nodesConfig` | jsonb | 节点配置列表（LLMNodeConfig[]） |
| `status` | varchar(32) | active / inactive |
| `createdAt` | datetime | 创建时间 |
| `updatedAt` | datetime | 更新时间 |

### 工作流类型枚举

| 枚举值 | 说明 |
|--------|------|
| `chapter_generation` | 章节生成（含大纲） |
| `image_generation` | 图片生成 |
| `section_content_generation` | 小节内容生成 |
| `questions_generation` | 题目批量生成 |

### 2.9.1 GET /api/v1/knowledge/workflow/configs/count

获取激活的工作流配置数量。

**响应示例**：

```json
{
  "code": 0,
  "data": { "count": 12 },
  "message": "ok"
}
```

### 2.9.2 GET /api/v1/knowledge/workflow/configs

获取工作流配置列表（分页+多维度筛选）。

| 参数 | 类型 | 必填 | 说明 |
|------|------|:----:|------|
| `page` | number | 否 | 默认 1 |
| `pageSize` | number | 否 | 默认 20（最大 100） |
| `providerId` | string | 否 | 按供应商筛选 |
| `type` | string | 否 | 按工作流类型筛选 |
| `status` | string | 否 | active / inactive |
| `keyword` | string | 否 | 按名称搜索 |

**响应示例**（节点中的 `modelConfigId` 已自动展开为 `modelConfig` 对象）：

```json
{
  "code": 0,
  "data": {
    "items": [
      {
        "id": "config-uuid",
        "providerId": "provider-uuid",
        "provider": {
          "id": "provider-uuid",
          "name": "Coze平台",
          "endpointUrl": "https://api.coze.cn/v1/workflow/run",
          "authType": "api_key",
          "status": "active"
        },
        "type": "chapter_generation",
        "name": "大纲生成-标准模板",
        "nodeCount": 3,
        "nodesConfig": [
          {
            "nodeIndex": 0,
            "nodeName": "主题分析",
            "modelConfigId": "model-config-uuid-1",
            "systemPrompt": "你是一个专业的知识大纲分析师...",
            "userPrompt": "请根据以下主题生成知识大纲：{{topic}}",
            "modelConfig": {
              "id": "model-config-uuid-1",
              "name": "GPT-4 标准配置",
              "llmProvider": "openai",
              "model": "gpt-4",
              "outputFormat": "json"
            }
          },
          {
            "nodeIndex": 1,
            "nodeName": "大纲优化",
            "modelConfigId": "model-config-uuid-2",
            "systemPrompt": "你是一个大纲优化专家...",
            "userPrompt": "请优化以下大纲结构：{{outline}}",
            "modelConfig": {
              "id": "model-config-uuid-2",
              "name": "Claude-3 标准配置",
              "llmProvider": "anthropic",
              "model": "claude-3-opus",
              "outputFormat": "json"
            }
          }
        ],
        "status": "active",
        "createdAt": "2026-05-01T00:00:00Z",
        "updatedAt": "2026-05-20T00:00:00Z"
      }
    ],
    "total": 12,
    "page": 1,
    "pageSize": 20
  },
  "message": "ok"
}
```

### 2.9.3 GET /api/v1/knowledge/workflow/configs/:id

获取工作流配置详情（含 provider 和 nodesConfig 展开后的 modelConfig）。

### 2.9.4 POST /api/v1/knowledge/workflow/configs

创建工作流配置。

**请求头**：`x-internal-key: <密钥>`

**请求体**：

```json
{
  "providerId": "provider-uuid",
  "type": "chapter_generation",
  "name": "大纲生成-标准模板",
  "nodeCount": 2,
  "nodesConfig": [
    {
      "nodeIndex": 0,
      "nodeName": "主题分析",
      "modelConfigId": "model-config-uuid-1",
      "systemPrompt": "你是一个专业的知识大纲分析师...",
      "userPrompt": "请根据以下主题生成知识大纲：{{topic}}"
    },
    {
      "nodeIndex": 1,
      "nodeName": "大纲优化",
      "modelConfigId": "model-config-uuid-2",
      "systemPrompt": "你是一个大纲优化专家...",
      "userPrompt": "请优化以下大纲结构：{{outline}}"
    }
  ],
  "status": "active"
}
```

| 字段 | 类型 | 必填 | 说明 |
|------|------|:----:|------|
| `providerId` | string | 是 | 供应商 ID |
| `type` | string | 是 | 工作流类型（枚举值） |
| `name` | string | 是 | 工作流名称（1-128 字符） |
| `nodeCount` | number | 是 | 节点数量（1-50） |
| `nodesConfig` | array | 是 | 节点配置列表（至少 1 个） |
| `nodesConfig[].nodeIndex` | number | 是 | 节点索引（≥0） |
| `nodesConfig[].nodeName` | string | 是 | 节点名称（≤64 字符） |
| `nodesConfig[].modelConfigId` | string | 是 | 大模型配置 ID |
| `nodesConfig[].systemPrompt` | string | 否 | 系统提示词 |
| `nodesConfig[].userPrompt` | string | 否 | 用户提示词 |
| `status` | string | 否 | active / inactive |

### 2.9.5 PUT /api/v1/knowledge/workflow/configs/:id

更新工作流配置。请求头需 `x-internal-key`，请求体字段均可选。

### 2.9.6 DELETE /api/v1/knowledge/workflow/configs/:id

删除工作流配置。请求头需 `x-internal-key`。

### 2.9.7 PATCH /api/v1/knowledge/workflow/configs/:id/status

更新工作流配置状态。

**请求头**：`x-internal-key: <密钥>`

**请求体**：

```json
{
  "status": "inactive"
}
```

### 2.9.8 GET /api/v1/knowledge/workflow/configs/by-type/:type

按工作流类型获取所有激活的配置。

| 路径参数 | 说明 |
|----------|------|
| `type` | chapter_generation / section_content_generation / image_generation / video_generation / questions_generation |

**响应**：配置数组，每个节点均包含展开后的 `modelConfig`。

### 2.9.9 GET /api/v1/knowledge/workflow/providers/:id/configs

获取指定供应商下的所有激活工作流配置（同 2.7.8）。

### 2.9.10 GET /api/v1/knowledge/workflow/configs/:id（详情）

已包含在 2.9.3。

---

## 附录

### A. 错误码定义

| 错误码 | 含义 |
|:-----:|------|
| 0 | 成功 |
| 20001 | 知识内容不存在 |
| 20002 | 参数校验失败 |
| 20003 | 资源状态冲突（如删除已上架内容） |
| 20004 | 操作不允许（如删除非草稿状态内容） |
| 20005 | AI 生成超时 |
| 20006 | AI 生成失败 |
| 20007 | 文件格式不支持 |
| 20008 | 批量导入格式错误 |
| 21001 | 工作流供应商不存在 |
| 21002 | 工作流配置不存在 |
| 21003 | 大模型配置不存在 |
| 25000 | 内部服务错误 |

### B. 实现优先级建议

| 优先级 | 模块 | 说明 |
|:----:|------|------|
| ✅ | 知识体系管理（2.1） | Category/Subject/Chapter/Lesson 全部实现 |
| ✅ | AI 内容生成（2.4） | 通过工作流 SSE 流式执行实现 |
| ✅ | 内容发布审核（2.5） | 通过 Category show/hide + Subject publish/unpublish |
| ✅ | 工作流供应商（2.7） | 已完成 |
| ✅ | 大模型配置（2.8） | 已完成 |
| ✅ | 工作流配置（2.9） | 已完成 |
| ❌ | 知识卡片管理（2.2） | 废弃 |
| ⬜ | 题目管理（2.3） | 延后 |
| ❌ | 定时上下架（2.6） | 废弃 |

### C. 接口总览表

| 序号 | 方法 | 路径 | 模块 | 实现 |
|:---:|:----:|------|------|:----:|
| 1 | GET | `/api/v1/knowledge/chapters` | 知识体系 | ✅ |
| 2 | GET | `/api/v1/knowledge/chapters/:chapterId` | 知识体系 | ✅ |
| 3 | POST | `/api/v1/knowledge/chapters` | 知识体系 | ✅ |
| 4 | PUT | `/api/v1/knowledge/chapters/:chapterId` | 知识体系 | ✅ |
| 5 | DELETE | `/api/v1/knowledge/chapters/:chapterId` | 知识体系 | ✅ |
| 6 | PUT | `/api/v1/knowledge/chapters/reorder` | 知识体系 | ✅ |
| 7 | GET | `/api/v1/knowledge/sections/:sectionId` | 知识体系 | ✅ |
| 8 | PUT | `/api/v1/knowledge/sections/reorder` | 知识体系 | ✅ |
| 9 | GET | `/api/v1/knowledge/cards` | 知识卡片 | ❌ 废弃 |
| 10 | GET | `/api/v1/knowledge/cards/:cardId` | 知识卡片 | ❌ 废弃 |
| 11 | POST | `/api/v1/knowledge/cards` | 知识卡片 | ❌ 废弃 |
| 12 | PUT | `/api/v1/knowledge/cards/:cardId` | 知识卡片 | ❌ 废弃 |
| 13 | DELETE | `/api/v1/knowledge/cards/:cardId` | 知识卡片 | ❌ 废弃 |
| 14 | PATCH | `/api/v1/knowledge/cards/:cardId/status` | 知识卡片 | ❌ 废弃 |
| 15 | POST | `/api/v1/knowledge/cards/batch-status` | 知识卡片 | ❌ 废弃 |
| 16 | GET | `/api/v1/knowledge/cards/:cardId/versions` | 知识卡片 | ❌ 废弃 |
| 17 | GET | `/api/v1/knowledge/cards/:cardId/versions/:versionId` | 知识卡片 | ❌ 废弃 |
| 18 | GET | `/api/v1/knowledge/questions` | 题目 | ⬜ 延后 |
| 19 | GET | `/api/v1/knowledge/questions/:questionId` | 题目 | ⬜ 延后 |
| 20 | POST | `/api/v1/knowledge/questions` | 题目 | ⬜ 延后 |
| 21 | PUT | `/api/v1/knowledge/questions/:questionId` | 题目 | ⬜ 延后 |
| 22 | DELETE | `/api/v1/knowledge/questions/:questionId` | 题目 | ⬜ 延后 |
| 23 | POST | `/api/v1/knowledge/questions/import` | 题目 | ⬜ 延后 |
| 24 | GET | `/api/v1/knowledge/questions/export` | 题目 | ⬜ 延后 |
| 25 | POST | `/api/v1/knowledge/questions/batch` | 题目 | ⬜ 延后 |
| 26 | POST | `/api/v1/knowledge/questions/:questionId/verify` | 题目 | ⬜ 延后 |
| 27 | POST | `/api/v1/knowledge/questions/detect-duplicates` | 题目 | ⬜ 延后 |
| 28 | POST | `/api/v1/workflow/execute` | AI 生成 | ✅ |
| 29 | GET | `/api/v1/workflow/executions/:taskId` | AI 生成 | ✅ |
| 30 | GET | `/api/v1/knowledge/subjects/:id` | 内容审核 | ✅ |
| 31 | PATCH | `/api/v1/knowledge/subjects/:id/publish` | 内容审核 | ✅ |
| 32 | PATCH | `/api/v1/knowledge/subjects/:id/unpublish` | 内容审核 | ✅ |
| 33 | GET | `/api/v1/knowledge/schedule/pending-publish` | 定时上下架 | ❌ 废弃 |
| 34 | GET | `/api/v1/knowledge/workflow/providers/count` | 工作流供应商 | ✅ |
| 35 | GET | `/api/v1/knowledge/workflow/providers` | 工作流供应商 | ✅ |
| 36 | GET | `/api/v1/knowledge/workflow/providers/:id` | 工作流供应商 | ✅ |
| 37 | POST | `/api/v1/knowledge/workflow/providers` | 工作流供应商 | ✅ |
| 38 | PUT | `/api/v1/knowledge/workflow/providers/:id` | 工作流供应商 | ✅ |
| 39 | DELETE | `/api/v1/knowledge/workflow/providers/:id` | 工作流供应商 | ✅ |
| 40 | PATCH | `/api/v1/knowledge/workflow/providers/:id/status` | 工作流供应商 | ✅ |
| 41 | GET | `/api/v1/knowledge/workflow/providers/:id/configs` | 工作流供应商 | ✅ |
| 42 | GET | `/api/v1/knowledge/workflow/model-configs` | 大模型配置 | ✅ |
| 43 | GET | `/api/v1/knowledge/workflow/model-configs/:id` | 大模型配置 | ✅ |
| 44 | POST | `/api/v1/knowledge/workflow/model-configs` | 大模型配置 | ✅ |
| 45 | PUT | `/api/v1/knowledge/workflow/model-configs/:id` | 大模型配置 | ✅ |
| 46 | DELETE | `/api/v1/knowledge/workflow/model-configs/:id` | 大模型配置 | ✅ |
| 47 | PATCH | `/api/v1/knowledge/workflow/model-configs/:id/status` | 大模型配置 | ✅ |
| 48 | GET | `/api/v1/knowledge/workflow/configs/count` | 工作流配置 | ✅ |
| 49 | GET | `/api/v1/knowledge/workflow/configs` | 工作流配置 | ✅ |
| 50 | GET | `/api/v1/knowledge/workflow/configs/:id` | 工作流配置 | ✅ |
| 51 | POST | `/api/v1/knowledge/workflow/configs` | 工作流配置 | ✅ |
| 52 | PUT | `/api/v1/knowledge/workflow/configs/:id` | 工作流配置 | ✅ |
| 53 | DELETE | `/api/v1/knowledge/workflow/configs/:id` | 工作流配置 | ✅ |
| 54 | PATCH | `/api/v1/knowledge/workflow/configs/:id/status` | 工作流配置 | ✅ |
| 55 | GET | `/api/v1/knowledge/workflow/configs/by-type/:type` | 工作流配置 | ✅ |
| 56 | GET | `/api/v1/knowledge/workflow/providers/:id/configs` | 工作流配置 | ✅ |
| 57 | GET | `/api/v1/knowledge/workflow/configs/:id` | 工作流配置 | ✅ |
