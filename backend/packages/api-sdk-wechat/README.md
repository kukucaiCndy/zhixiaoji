# @zhixiaoji/api-sdk-wechat

微信小程序 API SDK，适配微信小程序运行环境，提供小程序端 API 调用能力。

## 快速开始

```typescript
import { createWechatApiClient } from '@zhixiaoji/api-sdk-wechat';

const api = createWechatApiClient({
  baseURL: 'https://your-server.com',  // 指向 core-service
  onAuthError: () => {
    // 处理 401 认证错误
    wx.showToast({ title: '登录已过期，请重新登录', icon: 'none' });
  },
});

// 设置 Token
api.setToken('your-access-token');

// 调用接口（知识体系由 core-service 统一代理）
const { data } = await api.knowledge.listCategories();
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
  details?: Record<string, any>;  // 错误详情
}
```

### 服务架构

```
SDK  →  core-service (baseURL)  →  内部路由到 auth / knowledge 等服务
```

所有 API 请求统一发往 `baseURL` 指向的 **core-service**，由 core-service 内部代理到各微服务。
SDK 调用者无需关心后端服务拆分细节，只需配置一个服务器地址即可。

### 客户端类型

小程序端所有知识接口默认携带 `x-client-type: miniprogram` 请求头，自动过滤下架/隐藏内容。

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
- 小程序端访问 Chapter/Lesson 时自动级联检查父 Subject 状态，未发布的 Subject 下所有子级均返回 404

---

## API 接口列表

### 一、认证 (Auth)

| 方法 | 端点 | 说明 |
|------|------|------|
| `auth.miniappLogin(data)` | `POST /auth/miniapp/login` | 微信小程序登录 |
| `auth.refreshToken()` | `POST /auth/token/refresh` | 刷新 Token |
| `auth.logout()` | `POST /auth/logout` | 登出 |
| `auth.getProfile()` | `GET /auth/me` | 获取当前用户信息 |
| `auth.updateProfile(id, data)` | `PATCH /auth/users/:id` | 更新用户信息 |
| `auth.uploadFile(tempFilePath)` | `POST /upload` | 上传文件（wx.uploadFile） |
| `auth.uploadAvatar(tempFilePath)` | `POST /upload/avatar` | 上传头像 |

---

### 二、知识体系 - 分类 (Category)

> 小程序端自动添加 `x-client-type: miniprogram`，只返回 visible 的分类。

| 方法 | 端点 | 说明 |
|------|------|------|
| `knowledge.listCategories(params?)` | `GET /knowledge/categories` | 获取分类列表（自动过滤 hidden） |
| `knowledge.getCategory(id)` | `GET /knowledge/categories/:id` | 获取分类详情（含类目列表，自动过滤） |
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
  subjects: SubjectSummary[];      // 该分类下的类目列表
}

interface CategoryQueryParams {
  status?: 'visible' | 'hidden';   // 状态筛选
}
```

---

### 三、知识体系 - 类目 (Subject)

> 小程序端只返回 published 的类目，draft 类目不展示。

| 方法 | 端点 | 说明 |
|------|------|------|
| `knowledge.listSubjects(params?)` | `GET /knowledge/subjects` | 获取类目列表（自动过滤 draft） |
| `knowledge.getSubject(id)` | `GET /knowledge/subjects/:id` | 获取类目详情（含章节列表，自动过滤） |
| `knowledge.publishSubject(id)` | `PATCH /knowledge/subjects/:id/publish` | 上架类目 |
| `knowledge.unpublishSubject(id)` | `PATCH /knowledge/subjects/:id/unpublish` | 下架类目 |

**查询参数：**

```typescript
interface SubjectQueryParams {
  categoryId?: string;                // 按分类筛选
  status?: 'draft' | 'published';     // 按状态筛选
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
  difficulty: 'beginner' | 'intermediate' | 'advanced';
  sortOrder: number;
  status: 'draft' | 'published';      // draft=草稿, published=已发布
  createdAt: string;
  updatedAt: string;
}

interface SubjectDetail extends Subject {
  chapters: ChapterSummary[];          // 该类目下的章节列表
}

interface SubjectSummary {
  id: string;
  name: string;
  icon: string | null;
  difficulty: 'beginner' | 'intermediate' | 'advanced';
  sortOrder: number;
  status: 'draft' | 'published';
}
```

---

### 四、知识体系 - 章节 (Chapter)

> 小程序端访问时自动检查父 Subject 是否为 published 状态。

| 方法 | 端点 | 说明 |
|------|------|------|
| `knowledge.listChapters(params?)` | `GET /knowledge/chapters` | 获取章节列表 |
| `knowledge.getChapter(id)` | `GET /knowledge/chapters/:id` | 获取章节详情（含小结列表） |
| `knowledge.reorderChapters(subjectId, order)` | `PUT /knowledge/chapters/reorder` | 章节排序 |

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
  lessons: LessonSummary[];     // 该章节下的小结列表
}

interface ChapterSummary {
  id: string;
  title: string;
  sortOrder: number;
  unlockPoints: number;
}
```

---

### 五、知识体系 - 小结 (Lesson)

> Lesson 没有独立的 status 字段，可见性跟随父级 Subject 的 published/draft 状态。

| 方法 | 端点 | 说明 |
|------|------|------|
| `knowledge.listLessons(params?)` | `GET /knowledge/lessons` | 获取小结列表 |
| `knowledge.getLesson(id)` | `GET /knowledge/lessons/:id` | 获取小结详情 |
| `knowledge.updateLessonHtml(id, htmlContent)` | `PUT /knowledge/lessons/:id/html` | 保存小结 HTML 内容 |
| `knowledge.reorderLessons(chapterId, order)` | `PUT /knowledge/lessons/reorder` | 小结排序 |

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

interface LessonSummary {
  id: string;
  title: string;
  number: string | null;
  sortOrder: number;
  unlockPoints: number;
}
```

---

## 错误处理

```typescript
try {
  const res = await api.knowledge.getCategory(id);
  if (res.code === 0) {
    // 成功
    console.log(res.data);
  } else {
    // 业务错误
    wx.showToast({ title: res.message, icon: 'none' });
  }
} catch (err) {
  // 网络错误或 HTTP 异常
  wx.showToast({ title: '网络错误', icon: 'none' });
}
```

## 文件上传

```typescript
// 上传文件
const res = await api.auth.uploadFile(tempFilePath);
console.log('文件 URL:', res.data);

// 上传头像
const avatarRes = await api.auth.uploadAvatar(tempFilePath);
console.log('头像 URL:', avatarRes.data);
```
