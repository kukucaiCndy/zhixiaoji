# 知晓记后端 - Phase 3 API 接口清单

> **版本**：V1.0
> **创建日期**：2026-06-09
> **状态**：开发中
> **适用对象**：WebApp 管理后台前端团队、微信小程序前端团队、Core Service 开发团队

---

## 概述

本文档为 Phase 3（学习核心）的完整 API 接口清单。Phase 3 接口在 **Core Service** 实现（题库 CRUD 代理转发至 knowledge-service），基础路径为 `/api/v1/learning`、`/api/v1/knowledge`。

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
| 题库管理 | 小程序 / WebApp | JWT Bearer Token |
| 学习记录与进度 | 小程序 / WebApp | JWT Bearer Token |
| 复习系统 | 小程序 | JWT Bearer Token |
| 每日挑战 | 小程序 | JWT Bearer Token |
| 学习路径 | 小程序 | JWT Bearer Token |
| 错题本 | 小程序 | JWT Bearer Token |
| 学习统计 | 小程序 / WebApp | JWT Bearer Token |
| 知识体系数据 | Core Service → Knowledge Service | `x-internal-key` 请求头 |

### 模块概览

| 模块编号 | 模块名称 | API 数量 | 实现状态 |
|:-------:|----------|:-------:|:------:|
| 3.1 | 题库管理 | 7 | ⬜ 未实现 |
| 3.2 | 学习记录与进度 | 7 | ✅ 已实现 |
| 3.3 | 复习系统 | 5 | ⬜ 未实现 |
| 3.4 | 每日挑战 | 4 | ⬜ 未实现 |
| 3.5 | 学习路径 | 3 | ✅ 已实现 |
| 3.6 | 错题本 | 4 | ⬜ 未实现 |
| 3.7 | 文件上传 | 1 | ⬜ 未实现 |
| 3.8 | 学习统计（KnowledgeApi） | 4 | ✅ 已实现 |

> Phase 3 总计 **31 个 API + 4 个统计接口**，其中 14 个已实现，21 个待实现。

---

## 3.1 题库管理（7 个 API）

> 基础路径：`/api/v1/knowledge`
>
> 实现状态：⬜ 未实现
>
> 说明：题库实体存储在 knowledge-service（`questions` 表），API 通过 Core Service 代理转发。题目管理层级与知识体系完全对齐：Category → Subject → Chapter → Lesson → Question，每道题目必定归属某个小节（Lesson），每个小节建议生成约 10 道题目。题目支持三种类型：单选题（single_choice）、多选题（multiple_choice）、判断题（true_false）。

### 3.1.1 GET /api/v1/knowledge/questions

题目列表（分页，支持多条件筛选）。

| 参数 | 类型 | 必填 | 说明 |
|------|------|:----:|------|
| `page` | number | 否 | 默认 1 |
| `pageSize` | number | 否 | 默认 20 |
| `subjectId` | string | 否 | 按类目筛选 |
| `chapterId` | string | 否 | 按章节筛选 |
| `lessonId` | string | 否 | 按小节筛选 |
| `type` | string | 否 | single_choice / multiple_choice / true_false |
| `difficulty` | string | 否 | easy / medium / hard |
| `status` | string | 否 | draft / published |
| `keyword` | string | 否 | 按题干内容搜索 |

**响应示例**：

```json
{
  "code": 0,
  "data": {
    "items": [
      {
        "id": "question-uuid",
        "type": "single_choice",
        "content": "CPU 的全称是什么？",
        "options": [
          { "key": "A", "text": "Central Processing Unit" },
          { "key": "B", "text": "Computer Personal Unit" },
          { "key": "C", "text": "Central Program Unit" },
          { "key": "D", "text": "Core Processing Unit" }
        ],
        "correctAnswer": "A",
        "explanation": "CPU 是 Central Processing Unit 的缩写",
        "difficulty": "easy",
        "subjectId": "subject-uuid",
        "subjectName": "C++入门",
        "chapterId": "chapter-uuid",
        "chapterTitle": "第1章 C++编程初体验",
        "lessonId": "lesson-uuid",
        "lessonTitle": "1.1 什么是C++",
        "status": "published",
        "createdAt": "2026-06-10T00:00:00Z"
      }
    ],
    "total": 50,
    "page": 1,
    "pageSize": 20
  },
  "message": "ok"
}
```

### 3.1.2 GET /api/v1/knowledge/questions/:id

获取题目详情（含完整选项、正确答案和解析）。

### 3.1.3 POST /api/v1/knowledge/questions

手动创建题目。

**请求体**：

```json
{
  "type": "single_choice",
  "content": "CPU 的全称是什么？",
  "options": [
    { "key": "A", "text": "Central Processing Unit" },
    { "key": "B", "text": "Computer Personal Unit" },
    { "key": "C", "text": "Central Program Unit" },
    { "key": "D", "text": "Core Processing Unit" }
  ],
  "correctAnswer": "A",
  "explanation": "CPU 是 Central Processing Unit 的缩写",
  "difficulty": "easy",
  "subjectId": "subject-uuid",
  "chapterId": "chapter-uuid",
  "lessonId": "lesson-uuid"
}
```

| 字段 | 类型 | 必填 | 说明 |
|------|------|:----:|------|
| `type` | string | 是 | single_choice / multiple_choice / true_false |
| `content` | string | 是 | 题干内容 |
| `options` | array | 否 | 选项列表，判断题可不传 |
| `correctAnswer` | string | 是 | 单选题如"A"，多选题如"[\"A\",\"C\"]"，判断题"true"/"false" |
| `explanation` | string | 否 | 答案解析 |
| `difficulty` | string | 否 | easy / medium / hard，默认 medium |
| `subjectId` | string | 是 | 所属类目 ID（由后端根据 lessonId 自动填充） |
| `chapterId` | string | 是 | 所属章节 ID（由后端根据 lessonId 自动填充） |
| `lessonId` | string | 是 | 所属小节 ID（每道题目必定关联一个小节） |

### 3.1.4 PUT /api/v1/knowledge/questions/:id

更新题目。请求体字段同创建接口，所有字段可选。

### 3.1.5 DELETE /api/v1/knowledge/questions/:id

删除题目（硬删除）。

### 3.1.6 PATCH /api/v1/knowledge/questions/:id/publish

上架题目（状态设为 `published`）。仅 `draft` 状态题目可操作。

### 3.1.7 PATCH /api/v1/knowledge/questions/:id/unpublish

下架题目（状态设为 `draft`）。仅 `published` 状态题目可操作。

> **题目生成**：通过工作流模块 `POST /workflow/execute { type: "questions_generation", inputParams: { subjectId } }` 调用 AI 批量生成题目，SSE 流式返回生成进度。工作流输入为某类目的全部章节和小节内容，输出为题目数据自动写入 `questions` 表。

---

## 3.2 学习记录与进度（7 个 API）

> 基础路径：`/api/v1/learning`
>
> 实现状态：✅ 已实现

| 序号 | 方法 | 路径 | 说明 |
|:---:|:----:|------|------|
| 1 | POST | `/learning/lessons/:lessonId/learn` | 标记小结已学习 |
| 2 | GET | `/learning/progress` | 学习进度（按知识体系维度） |
| 3 | GET | `/learning/calendar?month=` | 学习日历（按月查看） |
| 4 | GET | `/learning/stats` | 学习统计（累计/正确率/连续打卡） |
| 5 | POST | `/learning/lessons/:lessonId/bookmark` | 收藏/取消收藏小结 |
| 6 | GET | `/learning/bookmarks` | 我的收藏列表（分页） |
| 7 | GET | `/learning/continue` | 最近学习续学入口 |

**LearningStats 类型**：

```typescript
interface LearningStats {
  totalStudyDays: number;         // 累计学习天数
  totalLessonsCompleted: number;  // 累计完成小结数
  totalQuizzesAnswered: number;   // 累计答题数
  quizAccuracy: number;           // 答题正确率 0-100
  streakDays: number;             // 连续打卡天数
}
```

**SubjectProgress 类型**：

```typescript
interface SubjectProgress {
  subjectId: string;
  subjectName: string;
  totalLessons: number;
  completedLessons: number;
  progressPercent: number;        // 0-100
}
```

**ContinueLearning 类型**：

```typescript
interface ContinueLearning {
  lastLessonId: string | null;
  lastLessonTitle: string | null;
  lastSubjectId: string | null;
  lastSubjectName: string | null;
}
```

---

## 3.3 复习系统（5 个 API）

> 基础路径：`/api/v1/review`
>
> 实现状态：⬜ 未实现

### 3.4.1 GET /api/v1/review/today

获取今日待复习列表（基于艾宾浩斯遗忘曲线）。

**响应示例**：

```json
{
  "code": 0,
  "data": [
    {
      "lessonId": "lesson-uuid",
      "lessonTitle": "1.1 什么是C++编程语言",
      "chapterId": "chapter-uuid",
      "chapterTitle": "第1章 C++编程初体验",
      "subjectId": "subject-uuid",
      "subjectName": "C++入门",
      "knowledgePoint": "C++概述",
      "learnedAt": "2026-06-08T00:00:00Z",
      "reviewStage": 2,
      "nextReviewAt": "2026-06-11T00:00:00Z"
    }
  ],
  "message": "ok"
}
```

| 字段 | 说明 |
|------|------|
| `reviewStage` | 复习阶段（1-5），对应遗忘曲线的时间间隔 |
| `nextReviewAt` | 下次应复习的时间 |

### 3.4.2 POST /api/v1/review/lessons/:lessonId/complete

标记复习完成（更新复习计划，进入下一阶段）。

**请求体**：

```json
{
  "quality": 4
}
```

| 字段 | 类型 | 必填 | 说明 |
|------|------|:----:|------|
| `quality` | number | 否 | 复习质量评分 0-5，默认 4。影响下次复习间隔 |

### 3.4.3 GET /api/v1/review/weak-points

薄弱点诊断（正确率低于阈值的小结列表）。

**参数**：

| 参数 | 类型 | 必填 | 说明 |
|------|------|:----:|------|
| `threshold` | number | 否 | 正确率阈值（%），默认 60 |

### 3.4.4 GET /api/v1/review/settings

获取当前用户的复习计划设置。

**响应示例**：

```json
{
  "code": 0,
  "data": {
    "dailyReviewLimit": 20,
    "reminderEnabled": true,
    "reminderTime": "09:00"
  },
  "message": "ok"
}
```

### 3.4.5 PUT /api/v1/review/settings

更新复习计划设置。

**请求体**：

```json
{
  "dailyReviewLimit": 15,
  "reminderEnabled": true,
  "reminderTime": "08:30"
}
```

---

## 3.4 每日挑战（4 个 API）

> 基础路径：`/api/v1/challenge`
>
> 实现状态：⬜ 未实现

### 3.5.1 GET /api/v1/challenge/today

获取今日挑战题目（10 道随机题目，不含答案）。

**响应示例**：

```json
{
  "code": 0,
  "data": {
    "challengeId": "challenge-uuid",
    "questions": [
      {
        "id": "question-id",
        "content": "CPU 的全称是什么？",
        "type": "single_choice",
        "options": [
          { "key": "A", "content": "Central Processing Unit" },
          { "key": "B", "content": "Computer Personal Unit" },
          { "key": "C", "content": "Central Program Unit" },
          { "key": "D", "content": "Core Processing Unit" }
        ],
        "difficulty": "beginner"
      }
    ],
    "totalCount": 10,
    "completed": false
  },
  "message": "ok"
}
```

### 3.5.2 POST /api/v1/challenge/submit

提交挑战答案。

**请求体**：

```json
{
  "challengeId": "challenge-uuid",
  "answers": [
    { "questionId": "question-id-1", "selected": "A" },
    { "questionId": "question-id-2", "selected": "C" }
  ]
}
```

**响应**：

```json
{
  "code": 0,
  "data": {
    "score": 80,
    "correct": 8,
    "total": 10,
    "pointsEarned": 5,
    "details": [
      {
        "questionId": "question-id-1",
        "correct": true,
        "correctAnswer": "A",
        "explanation": "CPU 是 Central Processing Unit 的缩写"
      }
    ]
  },
  "message": "ok"
}
```

### 3.5.3 GET /api/v1/challenge/result/:recordId

查看历史挑战结果详情。

### 3.5.4 GET /api/v1/challenge/rank

今日挑战排行榜。

| 参数 | 类型 | 必填 | 说明 |
|------|------|:----:|------|
| `scope` | string | 否 | `global`（全局）/ `friends`（好友），默认 global |
| `limit` | number | 否 | 返回人数，默认 20 |

---

## 3.5 学习路径（3 个 API）

> 基础路径：`/api/v1/learning/paths`
>
> 实现状态：✅ 已实现

| 序号 | 方法 | 路径 | 说明 |
|:---:|:----:|------|------|
| 1 | GET | `/learning/paths?pathType=quick` | 快速路径（按知识体系顺序推荐） |
| 2 | GET | `/learning/paths?pathType=interest` | 兴趣路径（基于收藏偏好推荐） |
| 3 | GET | `/learning/paths?pathType=weakness` | 补弱路径（重点学习薄弱内容） |

**PathLessonItem 类型**：

```typescript
interface PathLessonItem {
  lessonId: string;
  lessonTitle: string;
  chapterId: string;
  chapterTitle: string;
  subjectId: string;
  subjectName: string;
  knowledgePoint: string | null;
}
```

---

## 3.6 错题本（4 个 API）

> 基础路径：`/api/v1/wrong-questions`
>
> 实现状态：⬜ 未实现

### 3.7.1 GET /api/v1/wrong-questions

错题列表（分页，可按知识体系/难度筛选）。

| 参数 | 类型 | 必填 | 说明 |
|------|------|:----:|------|
| `page` | number | 否 | 默认 1 |
| `pageSize` | number | 否 | 默认 20 |
| `subjectId` | string | 否 | 按知识体系筛选 |
| `difficulty` | string | 否 | beginner / intermediate / advanced |
| `status` | string | 否 | `pending`（待重练）/ `mastered`（已掌握） |

**响应示例**：

```json
{
  "code": 0,
  "data": {
    "items": [
      {
        "id": "record-id",
        "questionId": "question-id",
        "questionContent": "CPU 的全称是什么？",
        "userAnswer": "B",
        "correctAnswer": "A",
        "explanation": "CPU 是 Central Processing Unit 的缩写",
        "diffulty": "beginner",
        "subjectName": "C++入门",
        "wrongCount": 2,
        "retryCount": 1,
        "status": "pending",
        "lastWrongAt": "2026-06-09T00:00:00Z"
      }
    ],
    "total": 15,
    "page": 1,
    "pageSize": 20
  },
  "message": "ok"
}
```

### 3.7.2 GET /api/v1/wrong-questions/:id

错题详情（含题目、选项、正确答案、解析）。

### 3.7.3 POST /api/v1/wrong-questions/:id/retry

重新作答（答对自动移出错题本）。

**请求体**：

```json
{
  "selectedAnswer": "A"
}
```

### 3.7.4 DELETE /api/v1/wrong-questions/:id

移除错题（手动标记已掌握）。

---

## 3.7 文件上传（1 个 API）

> 基础路径：`/api/v1/files`
>
> 实现状态：⬜ 未实现

### 3.8.1 POST /api/v1/files/upload

上传文件（图片/附件）。

**请求头**：`Content-Type: multipart/form-data`

| 参数 | 类型 | 必填 | 说明 |
|------|------|:----:|------|
| `file` | File | 是 | 上传文件 |
| `type` | string | 否 | `image` / `attachment`，默认 image |

**响应**：

```json
{
  "code": 0,
  "data": {
    "url": "/uploads/2026/06/uuid.jpg",
    "filename": "uuid.jpg",
    "size": 102400,
    "mimeType": "image/jpeg"
  },
  "message": "ok"
}
```

---

## 3.8 学习统计（KnowledgeApi — 4 个 API）

> 基础路径：`/api/v1/knowledge`
>
> 实现状态：✅ 已实现

| 序号 | 方法 | 路径 | 说明 |
|:---:|:----:|------|------|
| 1 | GET | `/knowledge/stats` | 学习统计（toLearn/toReview/mastered/accuracy） |
| 2 | GET | `/knowledge/progress` | 学习进度（按 Category 维度） |
| 3 | GET | `/knowledge/recommendations` | 推荐内容（首页继续学习区域） |
| 4 | GET | `/knowledge/wrong-questions` | 错题列表（占位返回空） |

**StudyStats 类型**：

```typescript
interface StudyStats {
  toLearn: number;      // 待学习卡片数
  toReview: number;     // 待复习卡片数
  mastered: number;     // 已掌握卡片数
  accuracy: number;     // 正确率（百分比）
}
```

**StudyProgressItem 类型**：

```typescript
interface StudyProgressItem {
  categoryId: string;
  categoryName: string;
  totalLessons: number;
  completedLessons: number;
}
```

---

## 附录

### A. 错误码定义

| 错误码 | 含义 |
|:-----:|------|
| 0 | 成功 |
| 30002 | 参数校验失败 |
| 30004 | 每日挑战已提交 |
| 30005 | 挑战已过期 |
| 30006 | 文件上传失败 |
| 30007 | 文件类型不支持 |
| 30008 | 文件大小超限 |

### B. 实现优先级建议

| 优先级 | 模块 | 说明 |
|:----:|------|------|
| ✅ | 学习记录与进度（3.2） | 已完成 |
| ✅ | 学习路径（3.5） | 已完成 |
| ✅ | 学习统计（3.8） | 已完成 |
| P0 | 题库管理（3.1） | 题目 CRUD + AI 生成，后续模块的基础依赖 |
| P0 | 复习系统（3.3） | 基于艾宾浩斯遗忘曲线，依赖学习记录 |
| P1 | 每日挑战（3.4） | 依赖题库数据 |
| P1 | 错题本（3.6） | 依赖题库数据 |
| P2 | 文件上传（3.7） | 非核心流程，可后置 |

### C. 数据库表

| 表名 | 所属服务 | 说明 | 状态 |
|------|:------:|------|:----:|
| `questions` | knowledge_db | 题库（单选/多选/判断） | ⬜ |
| `user_learning_stats` | core_db | 用户学习统计 | ✅ |
| `study_calendar` | core_db | 学习日历记录 | ✅ |
| `review_schedule` | core_db | 复习计划（基于艾宾浩斯） | ⬜ |
| `user_bookmarks` | core_db | 用户收藏 | ✅ |
| `user_progress` | core_db | 用户分类进度（缓存） | ✅ |
| `daily_challenge_records` | core_db | 每日挑战记录 | ⬜ |
| `daily_challenge_answers` | core_db | 每日挑战答题明细 | ⬜ |
| `wrong_questions` | core_db | 错题本 | ⬜ |
| `learning_paths` | core_db | 学习路径推荐缓存 | ✅ |

### D. 接口总览表

| 序号 | 方法 | 路径 | 模块 | 实现 |
|:---:|:----:|------|------|:----:|
| 1 | GET | `/api/v1/knowledge/questions` | 题库管理 | ⬜ |
| 2 | GET | `/api/v1/knowledge/questions/:id` | 题库管理 | ⬜ |
| 3 | POST | `/api/v1/knowledge/questions` | 题库管理 | ⬜ |
| 4 | PUT | `/api/v1/knowledge/questions/:id` | 题库管理 | ⬜ |
| 5 | DELETE | `/api/v1/knowledge/questions/:id` | 题库管理 | ⬜ |
| 6 | PATCH | `/api/v1/knowledge/questions/:id/publish` | 题库管理 | ⬜ |
| 7 | PATCH | `/api/v1/knowledge/questions/:id/unpublish` | 题库管理 | ⬜ |
| 8 | POST | `/api/v1/learning/lessons/:id/learn` | 学习记录 | ✅ |
| 9 | GET | `/api/v1/learning/progress` | 学习记录 | ✅ |
| 10 | GET | `/api/v1/learning/calendar` | 学习记录 | ✅ |
| 11 | GET | `/api/v1/learning/stats` | 学习记录 | ✅ |
| 12 | POST | `/api/v1/learning/lessons/:id/bookmark` | 学习记录 | ✅ |
| 13 | GET | `/api/v1/learning/bookmarks` | 学习记录 | ✅ |
| 14 | GET | `/api/v1/learning/continue` | 学习记录 | ✅ |
| 15 | GET | `/api/v1/review/today` | 复习系统 | ⬜ |
| 16 | POST | `/api/v1/review/lessons/:id/complete` | 复习系统 | ⬜ |
| 17 | GET | `/api/v1/review/weak-points` | 复习系统 | ⬜ |
| 18 | GET | `/api/v1/review/settings` | 复习系统 | ⬜ |
| 19 | PUT | `/api/v1/review/settings` | 复习系统 | ⬜ |
| 20 | GET | `/api/v1/challenge/today` | 每日挑战 | ⬜ |
| 21 | POST | `/api/v1/challenge/submit` | 每日挑战 | ⬜ |
| 22 | GET | `/api/v1/challenge/result/:id` | 每日挑战 | ⬜ |
| 23 | GET | `/api/v1/challenge/rank` | 每日挑战 | ⬜ |
| 24 | GET | `/api/v1/learning/paths` | 学习路径 | ✅ |
| 25 | GET | `/api/v1/wrong-questions` | 错题本 | ⬜ |
| 26 | GET | `/api/v1/wrong-questions/:id` | 错题本 | ⬜ |
| 27 | POST | `/api/v1/wrong-questions/:id/retry` | 错题本 | ⬜ |
| 28 | DELETE | `/api/v1/wrong-questions/:id` | 错题本 | ⬜ |
| 29 | POST | `/api/v1/files/upload` | 文件上传 | ⬜ |
| 30 | GET | `/api/v1/knowledge/stats` | 学习统计 | ✅ |
| 31 | GET | `/api/v1/knowledge/progress` | 学习统计 | ✅ |
| 32 | GET | `/api/v1/knowledge/recommendations` | 学习统计 | ✅ |
| 33 | GET | `/api/v1/knowledge/wrong-questions` | 学习统计 | ✅ |
