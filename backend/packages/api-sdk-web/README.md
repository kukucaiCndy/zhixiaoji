# @zhixiaoji/api-sdk-web

Web 端 API SDK，适配 Vue3 / Web 应用，提供完整的管理端 API 调用能力。

## 快速开始

```typescript
import { createApiClient } from '@zhixiaoji/api-sdk-web';

const api = createApiClient({
  baseURL: 'http://your-server.com',  // 指向 core-service
  onAuthError: () => {
    // 处理 401 认证错误
    console.log('登录已过期');
  },
});

// 设置 Token
api.setToken('your-access-token');

// 调用接口（知识体系、工作流等均由 core-service 统一代理）
const { data } = await api.knowledge.listCategories();
```

---

### 十一、学习记录与进度 (Learning)

> 路径前缀：`/learning`

| 方法 | 端点 | 说明 |
|------|------|------|
| `learning.markLearned(lessonId, studyMinutes?)` | `POST /learning/lessons/:id/learn` | 标记小结已学习 |
| `learning.getProgress(subjectId?)` | `GET /learning/progress` | 学习进度（按知识体系维度） |
| `learning.getCalendar(month)` | `GET /learning/calendar?month=YYYY-MM` | 学习日历（按月查看） |
| `learning.getStats()` | `GET /learning/stats` | 学习统计（累计天数/正确率/连续打卡） |
| `learning.getContinueLearning()` | `GET /learning/continue` | 最近学习续学入口 |
| `learning.toggleBookmark(lessonId)` | `POST /learning/lessons/:id/bookmark` | 收藏/取消收藏小结 |
| `learning.listBookmarks(params?)` | `GET /learning/bookmarks` | 我的收藏列表（分页） |
| `learning.getLearningPath(pathType)` | `GET /learning/paths?pathType=` | 学习路径（quick/interest/weakness） |

**LearningStats 类型：**

```typescript
interface LearningStats {
  totalStudyDays: number;         // 累计学习天数
  totalLessonsCompleted: number;  // 累计完成小结数
  totalQuizzesAnswered: number;   // 累计答题数
  quizAccuracy: number;           // 答题正确率 0-100
  streakDays: number;             // 连续打卡天数
}
```

**ChapterProgressItem 类型（按章节维度）：**

```typescript
interface ChapterProgressItem {
  chapterId: string;
  chapterTitle: string;
  subjectId: string;
  subjectName: string;
  totalLessons: number;
  completedLessons: number;
  progressPercent: number;        // 0-100
}
```

**CalendarDay 类型：**

```typescript
interface CalendarDay {
  date: string;
  lessonsCompleted: number;
  quizzesAnswered: number;
  quizCorrect: number;
  studyMinutes: number;
}
```

**ContinueLearning 类型：**

```typescript
interface ContinueLearning {
  lastLessonId: string | null;
  lastLessonTitle: string | null;
  lastSubjectId: string | null;
  lastSubjectName: string | null;
}
```

**PathLessonItem 类型：**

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

**使用示例：**

```typescript
// 标记学习
await api.learning.markLearned('lesson-id', 5);

// 获取学习统计
const { data: stats } = await api.learning.getStats();
console.log(stats.totalStudyDays, stats.streakDays);

// 获取学习进度（按章节维度，含百分比）
const { data: progress } = await api.learning.getProgress();
// progress: [{ chapterTitle: '第1章 C++初体验', completedLessons: 1, totalLessons: 10, progressPercent: 10 }, ...]

// 获取学习日历
const { data: calendar } = await api.learning.getCalendar('2026-06');

// 续学入口
const { data: cont } = await api.learning.getContinueLearning();

// 收藏小结
await api.learning.toggleBookmark('lesson-id');

// 获取学习路径
const { data: quickPath } = await api.learning.getLearningPath('quick');
// quickPath: [{ lessonTitle: '1.1 什么是C++', subjectName: 'C++入门', ... }]
```

---

## 通用规范

### 响应格式

所有接口返回统一的 `ApiResponse<T>` 格式：

```typescript
interface ApiResponse<T = any> {
  code: number;       // 0 表示成功，非 0 为业务错误
  data: T | null;     // 响应数据
  message: string;    // 响应消息
  details?: Record<string, any>;
}
```

### 分页格式

列表接口使用 `PaginatedData<T>` 分页响应：

```typescript
interface PaginatedData<T = any> {
  items: T[];
  total: number;
  page: number;
  pageSize: number;
}
```

### 服务架构

```
SDK  →  core-service (baseURL)  →  内部路由到 auth / knowledge / workflow 等服务
```

所有 API 请求统一发往 `baseURL` 指向的 **core-service**，由 core-service 内部代理到各微服务。
SDK 调用者无需关心后端服务拆分细节，只需配置一个服务器地址即可。

### 客户端类型

管理端接口自动添加 `x-client-type: admin` 请求头。小程序端使用 `x-client-type: miniprogram`。

---

## 知识体系状态规则

```
分类 (Category)     →  visible / hidden      ← 独立上下架
  └── 类目 (Subject)     →  draft / published     ← 独立上下架
       └── 章节 (Chapter)     →  无独立状态          ← 跟随父 Subject
            └── 小结 (Lesson)      →  无独立状态          ← 跟随父 Subject
```

- **Category** 和 **Subject** 具有独立的上下架状态控制
- Chapter 和 Lesson **没有** status 字段，其可见性由所属 Subject 的 published/draft 状态决定
- 小程序端访问 Chapter/Lesson 时自动级联检查父 Subject 状态

---

## API 接口列表

---
### 一、认证 (Auth)

| 方法 | 端点 | 说明 |
|------|------|------|
| `auth.adminLogin()` | `POST /auth/admin/login` | 管理员登录 |
| `auth.refreshToken()` | `POST /auth/token/refresh` | 刷新 Token |
| `auth.logout()` | `POST /auth/logout` | 登出 |
| `auth.getProfile()` | `GET /auth/me` | 获取当前用户信息 |
| `auth.getAdminProfile()` | `GET /auth/admin/me` | 获取管理员信息 |
| `auth.updateProfile()` | `PATCH /auth/users/:id` | 更新用户信息 |
| `auth.getUsers()` | `GET /auth/admin/users` | 用户列表（分页） |
| `auth.updateUserStatus()` | `PATCH /auth/admin/users/:id/status` | 更新用户状态 |

---

### 二、知识体系 - 分类 (Category)

| 方法 | 端点 | 说明 |
|------|------|------|
| `knowledge.listCategories(params?)` | `GET /knowledge/categories` | 获取分类列表 |
| `knowledge.getCategory(id)` | `GET /knowledge/categories/:id` | 获取分类详情（含类目列表） |
| `knowledge.createCategory(data)` | `POST /knowledge/categories` | 创建分类 |
| `knowledge.updateCategory(id, data)` | `PUT /knowledge/categories/:id` | 更新分类 |
| `knowledge.deleteCategory(id)` | `DELETE /knowledge/categories/:id` | 删除分类 |
| `knowledge.showCategory(id)` | `PATCH /knowledge/categories/:id/show` | 展示分类 |
| `knowledge.hideCategory(id)` | `PATCH /knowledge/categories/:id/hide` | 隐藏分类 |

**Category 类型：**

```typescript
interface Category {
  id: string;
  name: string;
  icon: string | null;
  description: string | null;
  sortOrder: number;
  status: 'visible' | 'hidden';   // visible=展示, hidden=隐藏
  createdAt: string;
  updatedAt: string;
}

interface CategoryDetail extends Category {
  subjects: SubjectSummary[];
}

interface CreateCategoryRequest {
  name: string;
  icon?: string;
  description?: string;
  sortOrder?: number;             // 默认 0
  status?: 'visible' | 'hidden';  // 默认 'visible'
}
```

---

### 三、知识体系 - 类目 (Subject)

| 方法 | 端点 | 说明 |
|------|------|------|
| `knowledge.listSubjects(params?)` | `GET /knowledge/subjects` | 获取类目列表 |
| `knowledge.getSubject(id)` | `GET /knowledge/subjects/:id` | 获取类目详情（含章节列表） |
| `knowledge.createSubject(data)` | `POST /knowledge/subjects` | 创建类目 |
| `knowledge.updateSubject(id, data)` | `PUT /knowledge/subjects/:id` | 更新类目 |
| `knowledge.deleteSubject(id)` | `DELETE /knowledge/subjects/:id` | 删除类目 |
| `knowledge.publishSubject(id)` | `PATCH /knowledge/subjects/:id/publish` | 上架类目 |
| `knowledge.unpublishSubject(id)` | `PATCH /knowledge/subjects/:id/unpublish` | 下架类目 |

**查询参数：**

```typescript
interface SubjectQueryParams {
  categoryId?: string;               // 按分类筛选
  status?: 'draft' | 'published';    // 按状态筛选
}
```

**Subject 类型：**

```typescript
interface Subject {
  id: string;
  name: string;
  icon: string | null;
  description: string | null;
  categoryId: string;
  difficulty: string;               // beginner | intermediate | advanced
  sortOrder: number;
  status: 'draft' | 'published';    // draft=草稿, published=已发布
  createdAt: string;
  updatedAt: string;
}

interface SubjectDetail extends Subject {
  chapters: ChapterSummary[];
}

interface CreateSubjectRequest {
  name: string;
  categoryId: string;
  icon?: string;
  description?: string;
  difficulty?: string;              // 默认 'beginner'
  sortOrder?: number;               // 默认 0
  status?: 'draft' | 'published';   // 默认 'draft'
}
```

---

### 四、知识体系 - 章节 (Chapter)

| 方法 | 端点 | 说明 |
|------|------|------|
| `knowledge.listChapters(params?)` | `GET /knowledge/chapters` | 获取章节列表 |
| `knowledge.getChapter(id)` | `GET /knowledge/chapters/:id` | 获取章节详情（含小结列表） |
| `knowledge.createChapter(data)` | `POST /knowledge/chapters` | 创建章节 |
| `knowledge.updateChapter(id, data)` | `PUT /knowledge/chapters/:id` | 更新章节 |
| `knowledge.deleteChapter(id)` | `DELETE /knowledge/chapters/:id` | 删除章节 |
| `knowledge.reorderChapters(data)` | `PUT /knowledge/chapters/reorder` | 章节排序 |

**查询参数：**

```typescript
interface ChapterQueryParams {
  subjectId?: string;   // 按类目筛选
}
```

**Chapter 类型：**

```typescript
interface Chapter {
  id: string;
  title: string;
  description: string | null;
  goal: string | null;          // 教学目标
  content: string | null;       // 章节内容
  subjectId: string;
  sortOrder: number;
  unlockPoints: number;         // 解锁所需积分
  createdAt: string;
  updatedAt: string;
}

interface ChapterDetail extends Chapter {
  lessons: LessonSummary[];
}

interface CreateChapterRequest {
  title: string;
  subjectId: string;
  description?: string;
  goal?: string;
  content?: string;
  sortOrder?: number;           // 默认 0
  unlockPoints?: number;        // 默认 0
}

interface ReorderChaptersRequest {
  subjectId: string;            // 所属类目 ID
  order: string[];              // 排序后的章节 ID 列表
}
```

---

### 五、知识体系 - 小结 (Lesson)

| 方法 | 端点 | 说明 |
|------|------|------|
| `knowledge.listLessons(params?)` | `GET /knowledge/lessons` | 获取小结列表 |
| `knowledge.getLesson(id)` | `GET /knowledge/lessons/:id` | 获取小结详情 |
| `knowledge.createLesson(data)` | `POST /knowledge/lessons` | 创建小结 |
| `knowledge.updateLesson(id, data)` | `PUT /knowledge/lessons/:id` | 更新小结 |
| `knowledge.deleteLesson(id)` | `DELETE /knowledge/lessons/:id` | 删除小结 |
| `knowledge.saveLessonHtml(id, htmlContent)` | `PUT /knowledge/lessons/:id/html` | 保存小结 HTML 内容 |
| `knowledge.reorderLessons(data)` | `PUT /knowledge/lessons/reorder` | 小结排序 |

**注意**：Lesson 没有独立的 status 字段，可见性跟随父级 Subject 的 published/draft 状态。

**查询参数：**

```typescript
interface LessonQueryParams {
  chapterId?: string;   // 按章节筛选
}
```

**Lesson 类型：**

```typescript
interface Lesson {
  id: string;
  title: string;
  number: string | null;         // 小结编号，如 "1.1"
  chapterId: string;
  knowledgePoint: string | null; // 知识点
  sortOrder: number;
  unlockPoints: number;          // 解锁所需积分
  htmlUrl: string | null;        // HTML 页面的访问 URL
  latestHtmlContent: string | null; // 最新 HTML 内容
  createdAt: string;
  updatedAt: string;
}

interface CreateLessonRequest {
  title: string;
  chapterId: string;
  number?: string;               // 小结编号
  knowledgePoint?: string;
  sortOrder?: number;            // 默认 0
  unlockPoints?: number;         // 默认 0
}

interface SaveLessonHtmlRequest {
  htmlContent: string;
}

interface ReorderLessonsRequest {
  chapterId: string;             // 所属章节 ID
  order: string[];               // 排序后的小结 ID 列表
}
```

---

### 六、学习统计 (KnowledgeApi 新增)

| 方法 | 端点 | 说明 |
|------|------|------|
| `knowledge.getStudyStats()` | `GET /knowledge/stats` | 学习统计（toLearn/toReview/mastered/accuracy） |
| `knowledge.getStudyProgress()` | `GET /knowledge/progress` | 学习进度（按 Category 维度） |
| `knowledge.getRecommendations()` | `GET /knowledge/recommendations` | 推荐内容（首页继续学习区域） |
| `knowledge.getWrongQuestions(params?)` | `GET /knowledge/wrong-questions` | 错题列表 |

**StudyStats 类型：**

```typescript
interface StudyStats {
  toLearn: number;      // 待学习卡片数
  toReview: number;     // 待复习卡片数
  mastered: number;     // 已掌握卡片数
  accuracy: number;     // 正确率（百分比）
}
```

**使用示例：**

```typescript
// 首页学习统计
const { data: stats } = await api.knowledge.getStudyStats();
// { toLearn: 59, toReview: 1, mastered: 1, accuracy: 0 }

// 推荐内容
const { data: recs } = await api.knowledge.getRecommendations();
// [{ icon: '📖', title: '1.1 什么是C++', type: 'lesson', targetId: '...' }]
```

---

### 七、配色方案 (ColorScheme)

| 方法 | 端点 | 说明 |
|------|------|------|
| `knowledge.listColorSchemes()` | `GET /knowledge/color-schemes` | 获取配色方案列表 |
| `knowledge.getDefaultColorScheme()` | `GET /knowledge/color-schemes/default` | 获取默认配色方案 |
| `knowledge.getColorScheme(schemeId)` | `GET /knowledge/color-schemes/:id` | 获取配色方案详情 |
| `knowledge.createColorScheme(data)` | `POST /knowledge/color-schemes` | 创建配色方案 |
| `knowledge.updateColorScheme(schemeId, data)` | `PUT /knowledge/color-schemes/:id` | 更新配色方案 |
| `knowledge.deleteColorScheme(schemeId)` | `DELETE /knowledge/color-schemes/:id` | 删除配色方案 |

---

### 七、工作流管理 - Provider

| 方法 | 端点 | 说明 |
|------|------|------|
| `workflow.getProviderCount()` | `GET /workflow/providers/count` | 获取供应商数量 |
| `workflow.listProviders(query)` | `GET /workflow/providers` | 获取供应商列表（分页） |
| `workflow.getProviderById(id)` | `GET /workflow/providers/:id` | 获取供应商详情 |
| `workflow.createProvider(data)` | `POST /workflow/providers` | 创建供应商 |
| `workflow.updateProvider(id, data)` | `PUT /workflow/providers/:id` | 更新供应商 |
| `workflow.deleteProvider(id)` | `DELETE /workflow/providers/:id` | 删除供应商 |
| `workflow.updateProviderStatus(id, status)` | `PATCH /workflow/providers/:id/status` | 更新供应商状态 |

---

### 八、工作流管理 - Config

| 方法 | 端点 | 说明 |
|------|------|------|
| `workflow.getConfigCount()` | `GET /workflow/configs/count` | 获取工作流配置数量 |
| `workflow.listConfigs(query)` | `GET /workflow/configs` | 获取配置列表（分页） |
| `workflow.getConfigById(id)` | `GET /workflow/configs/:id` | 获取配置详情 |
| `workflow.createConfig(data)` | `POST /workflow/configs` | 创建配置 |
| `workflow.updateConfig(id, data)` | `PUT /workflow/configs/:id` | 更新配置 |
| `workflow.deleteConfig(id)` | `DELETE /workflow/configs/:id` | 删除配置 |
| `workflow.updateConfigStatus(id, status)` | `PATCH /workflow/configs/:id/status` | 更新配置状态（启用时自动禁用同类型其他配置） |
| `workflow.getConfigsByType(type)` | `GET /workflow/configs/by-type/:type` | 按类型获取配置 |
| `workflow.getConfigsByProviderId(id)` | `GET /workflow/providers/:id/configs` | 获取供应商下的配置 |

**工作流类型 (WorkflowType)：**

```typescript
enum WorkflowType {
  CHAPTER_GENERATION = 'chapter_generation',
  SECTION_CONTENT_GENERATION = 'section_content_generation',
  IMAGE_GENERATION = 'image_generation',
  VIDEO_GENERATION = 'video_generation',
  QUESTIONS_GENERATION = 'questions_generation',
}
```

---

### 九、工作流管理 - ModelConfig

| 方法 | 端点 | 说明 |
|------|------|------|
| `workflow.listModelConfigs(query)` | `GET /workflow/model-configs` | 获取大模型配置列表（分页） |
| `workflow.getModelConfigById(id)` | `GET /workflow/model-configs/:id` | 获取大模型配置详情 |
| `workflow.createModelConfig(data)` | `POST /workflow/model-configs` | 创建大模型配置 |
| `workflow.updateModelConfig(id, data)` | `PUT /workflow/model-configs/:id` | 更新大模型配置 |
| `workflow.deleteModelConfig(id)` | `DELETE /workflow/model-configs/:id` | 删除大模型配置 |
| `workflow.updateModelConfigStatus(id, status)` | `PATCH /workflow/model-configs/:id/status` | 更新大模型配置状态 |
| `workflow.listModels(provider)` | `GET /workflow/models?provider=` | 按供应商查询模型列表 |

---

### 十、工作流执行

| 方法 | 端点 | 说明 |
|------|------|------|
| `workflow.executeWorkflowByType(data, onEvent)` | `POST /workflow/execute` | 按类型执行工作流（SSE 流式输出） |
| `workflow.getExecutionTask(taskId)` | `GET /workflow/executions/:taskId` | 查询执行任务状态 |
| `workflow.listExecutions(query)` | `GET /workflow/executions` | 执行历史列表 |

**SSE 流式执行事件类型：**

```typescript
type StreamEvent = 
  | { type: 'started'; taskId: string }
  | { type: 'progress'; taskId: string; data: any }
  | { type: 'completed'; taskId: string; data: any; executionTimeMs: number }
  | { type: 'error'; taskId: string; error: string }
  | { type: 'ping'; taskId: string };
```

**SSE 使用示例：**

```typescript
await api.workflow.executeWorkflowByType(
  {
    type: WorkflowType.CHAPTER_GENERATION,
    inputParams: { topic: 'Python 基础' },
  },
  (event) => {
    switch (event.type) {
      case 'started':
        console.log('任务已启动:', event.taskId);
        break;
      case 'progress':
        console.log('进度更新:', event.data);
        break;
      case 'completed':
        console.log('执行完成:', event.data);
        break;
      case 'error':
        console.error('执行失败:', event.error);
        break;
    }
  },
);
```
