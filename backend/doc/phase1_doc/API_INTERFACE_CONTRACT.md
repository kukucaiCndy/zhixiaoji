# 知晓记 Auth Service - 接口契约文档

> **版本**: V1.0  
> **日期**: 2026-05-12  
> **服务**: Auth Service (Port: 3001)  
> **Swagger UI**: http://<SERVER_IP>:3001/api/docs  
> **OpenAPI JSON**: http://<SERVER_IP>:3001/api/docs-json

---

## 目录

1. [通用规范](#一通用规范)
2. [接口清单](#二接口清单)
3. [请求/响应契约](#三请求响应契约)
4. [枚举值定义](#四枚举值定义)
5. [错误码](#五错误码)

---

## 一、通用规范

### 1.1 基础信息

| 项目 | 值 |
|------|-----|
| 基础 URL | `http://<SERVER_IP>:3001/api/v1` |
| 内容类型 | `application/json` |
| 认证方式 | Bearer Token |

### 1.2 请求头

| 请求头 | 必填 | 示例值 |
|--------|------|--------|
| `Content-Type` | 是 | `application/json` |
| `Authorization` | 是（需认证接口） | `Bearer eyJhbGciOiJIUzI1NiIs...` |

### 1.3 统一响应格式

```typescript
interface ApiResponse<T> {
  code: number;      // 0 表示成功，非 0 表示错误
  data: T | null;    // 响应数据
  message: string;   // 提示信息
}
```

---

## 二、接口清单

### 2.1 认证授权接口

| 方法 | 路径 | 说明 | 需认证 |
|------|------|------|--------|
| POST | `/auth/miniapp/login` | 微信小程序登录 | 否 |
| POST | `/auth/token/refresh` | 刷新 Token | 否 |
| POST | `/auth/admin/login` | 管理后台登录 | 否 |
| POST | `/auth/logout` | 退出登录 | 是 |

### 2.2 用户信息接口

| 方法 | 路径 | 说明 | 需认证 |
|------|------|------|--------|
| GET | `/auth/me` | 获取当前用户信息 | 是 |
| PATCH | `/auth/users/:userId` | 更新用户信息 | 是 |

### 2.3 文件上传接口

| 方法 | 路径 | 说明 | 需认证 |
|------|------|------|--------|
| POST | `/upload/avatar` | 上传头像 | 是 |

---

## 三、请求/响应契约

### 3.1 微信小程序登录

**接口**: `POST /auth/miniapp/login`

#### 请求体 (Request Body)

```typescript
interface MiniappLoginRequest {
  /** 微信临时登录凭证 */
  code: string;
}
```

| 字段 | 类型 | 必填 | 说明 | 示例 |
|------|------|------|------|------|
| code | string | 是 | 微信临时登录凭证 | `"071XXXXXXXXX"` |

#### 响应数据 (Response Data)

```typescript
interface MiniappLoginResponse {
  accessToken: string;
  refreshToken: string;
  expiresIn: number;
  user: {
    id: string;
    nickname: string | null;
    avatarUrl: string | null;
  };
}
```

| 字段 | 类型 | 说明 | 示例 |
|------|------|------|------|
| accessToken | string | JWT Token | `"eyJhbGciOiJIUzI1NiIs..."` |
| refreshToken | string | 刷新 Token | `"dGhpcyBpcyBhIHJlZnJlc2g..."` |
| expiresIn | number | 过期时间（秒） | `7200` |
| user.id | string | 用户 ID | `"916a10c3-6153-4b76-b338-5e0f6076f6f5"` |
| user.nickname | string \| null | 用户昵称 | `"张三"` |
| user.avatarUrl | string \| null | 头像 URL | `"https://example.com/avatar.jpg"` |

---

### 3.2 获取当前用户信息

**接口**: `GET /auth/me`

#### 响应数据 (Response Data)

```typescript
interface UserProfile {
  id: string;
  nickname: string | null;
  avatarUrl: string | null;
  email: string | null;
  address: string | null;
  bio: string | null;
  gender: string | null;
  birthday: string | null;
  level: number;
  points: number;
  learnedCards: number;
  createdAt: string;
  lastActiveAt: string | null;
}
```

| 字段 | 类型 | 说明 | 示例 |
|------|------|------|------|
| id | string | 用户 ID | `"916a10c3-6153-4b76-b338-5e0f6076f6f5"` |
| nickname | string \| null | 用户昵称 | `"张三"` |
| avatarUrl | string \| null | 头像 URL | `"https://example.com/avatar.jpg"` |
| email | string \| null | 邮箱 | `"user@example.com"` |
| address | string \| null | **地址**（⚠️ 不是 `location`） | `"北京市朝阳区"` |
| bio | string \| null | 个性签名 | `"这是我的签名"` |
| gender | string \| null | **性别**（⚠️ 枚举值见下方） | `"male"` |
| birthday | string \| null | 生日（YYYY-MM-DD） | `"1990-01-01"` |
| level | number | 用户等级 | `3` |
| points | number | 积分余额 | `500` |
| learnedCards | number | 已学习卡片数 | `45` |
| createdAt | string | 创建时间（ISO 8601） | `"2026-01-01T00:00:00.000Z"` |
| lastActiveAt | string \| null | 最后活跃时间 | `"2026-05-12T10:00:00.000Z"` |

---

### 3.3 更新用户信息

**接口**: `PATCH /auth/users/:userId`

#### 路径参数

| 参数 | 类型 | 必填 | 说明 |
|------|------|------|------|
| userId | string | 是 | 用户 ID |

#### 请求体 (Request Body)

```typescript
interface UpdateUserRequest {
  nickname?: string;    // 1-64 字符
  avatarUrl?: string;   // 必须以 http:// 或 https:// 开头
  email?: string;       // 邮箱格式
  address?: string;     // 1-256 字符（⚠️ 不是 location）
  bio?: string;         // 个性签名
  gender?: 'male' | 'female' | 'other';  // ⚠️ 枚举值，不能是中文
  birthday?: string;    // 格式：YYYY-MM-DD
}
```

| 字段 | 类型 | 必填 | 说明 | 限制 | 示例 |
|------|------|------|------|------|------|
| nickname | string | 否 | 用户昵称 | 1-64 字符 | `"张三"` |
| avatarUrl | string | 否 | 头像 URL | 必须以 http(s):// 开头 | `"https://example.com/avatar.jpg"` |
| email | string | 否 | 邮箱 | 有效邮箱格式 | `"user@example.com"` |
| address | string | 否 | **地址** | 1-256 字符 | `"北京市朝阳区"` |
| bio | string | 否 | 个性签名 | 无限制 | `"这是我的签名"` |
| gender | string | 否 | **性别** | 枚举值：male/female/other | `"male"` |
| birthday | string | 否 | 生日 | 格式：YYYY-MM-DD | `"1990-01-01"` |

#### ⚠️ 重要提示

1. **address 字段**：后端字段名为 `address`，**不是 `location`**
2. **gender 字段**：必须使用英文枚举值：
   - `"male"` - 男
   - `"female"` - 女
   - `"other"` - 其他
   
   **不能**使用中文 `"男"` 或 `"女"`

#### 响应数据 (Response Data)

```typescript
interface UpdateUserResponse {
  id: string;
  nickname: string | null;
  avatarUrl: string | null;
  email: string | null;
  address: string | null;
  bio: string | null;
  gender: string | null;
  birthday: string | null;
}
```

---

### 3.4 上传头像

**接口**: `POST /upload/avatar`

#### 请求头

| 请求头 | 值 |
|--------|-----|
| Content-Type | `multipart/form-data` |
| Authorization | `Bearer <token>` |

#### 请求体 (FormData)

| 字段 | 类型 | 必填 | 说明 | 限制 |
|------|------|------|------|------|
| file | File | 是 | 图片文件 | jpg/png/gif, 最大 5MB |

#### 响应数据 (Response Data)

```typescript
interface UploadAvatarResponse {
  url: string;       // 上传后的文件 URL
  filename: string;  // 文件名
  size: number;      // 文件大小（字节）
  mimetype: string;  // 文件类型
}
```

| 字段 | 类型 | 说明 | 示例 |
|------|------|------|------|
| url | string | 文件访问 URL | `"/uploads/avatars/xxx.jpg"` |
| filename | string | 文件名 | `"xxx.jpg"` |
| size | number | 文件大小 | `102400` |
| mimetype | string | MIME 类型 | `"image/jpeg"` |

---

## 四、枚举值定义

### 4.1 Gender（性别）

| 值 | 含义 | 说明 |
|-----|------|------|
| `"male"` | 男 | 必须使用此值 |
| `"female"` | 女 | 必须使用此值 |
| `"other"` | 其他 | 必须使用此值 |

⚠️ **警告**: 不能使用 `"男"`、`"女"` 等中文值

### 4.2 UserStatus（用户状态）

| 值 | 含义 |
|-----|------|
| `"normal"` | 正常 |
| `"disabled"` | 禁用 |

---

## 五、错误码

### 5.1 通用错误码

| 错误码 | 含义 | 说明 |
|--------|------|------|
| 0 | 成功 | 请求成功 |
| 10001 | Token 无效或过期 | 需要重新登录 |
| 10002 | 登录凭证无效 | 微信 code 无效 |
| 10003 | 无权限访问 | 没有操作权限 |
| 10004 | 参数校验失败 | 请求参数错误 |
| 10010 | 用户不存在 | 用户 ID 无效 |
| 10011 | 用户已被禁用 | 账号被禁用 |
| 50000 | 服务端内部错误 | 服务器错误 |

### 5.2 参数校验错误示例

当收到 `10004` 错误时，常见原因：

```json
// 错误：使用了 location 而不是 address
{
  "code": 10004,
  "data": null,
  "message": "property location should not exist"
}

// 错误：gender 使用了中文
{
  "code": 10004,
  "data": null,
  "message": "gender must be one of the following values: male, female, other"
}

// 错误：avatarUrl 格式不正确
{
  "code": 10004,
  "data": null,
  "message": "avatarUrl must be a URL address"
}
```

---

## 六、前端使用示例

### 6.1 更新用户信息（正确示例）

```javascript
import { createWechatApiClient } from '@zhixiaoji/api-sdk-wechat';

const api = createWechatApiClient({
  baseURL: 'http://<SERVER_IP>:3001/api/v1',
});

// 设置登录后的 token
api.setToken('your-access-token');

// ✅ 正确的调用方式
const result = await api.auth.updateProfile('user-id', {
  nickname: '张三',
  email: 'user@example.com',
  address: '北京市朝阳区',  // ✅ 使用 address，不是 location
  bio: '这是我的签名',
  gender: 'male',           // ✅ 使用 male/female/other，不是 "男"/"女"
  birthday: '1990-01-01'
});
```

### 6.2 常见错误（错误示例）

```javascript
// ❌ 错误：使用了 location 而不是 address
await api.auth.updateProfile('user-id', {
  location: '北京市朝阳区'  // 错误！应该是 address
});

// ❌ 错误：gender 使用了中文
await api.auth.updateProfile('user-id', {
  gender: '男'  // 错误！应该是 'male'
});
```

---

## 七、SDK 类型定义

### 7.1 TypeScript 类型

```typescript
// 请求类型
interface UpdateUserRequest {
  nickname?: string;
  avatarUrl?: string;
  email?: string;
  address?: string;     // 注意：不是 location
  bio?: string;
  gender?: 'male' | 'female' | 'other';  // 注意：枚举值
  birthday?: string;    // 格式：YYYY-MM-DD
}

// 响应类型
interface UserProfile {
  id: string;
  nickname: string | null;
  avatarUrl: string | null;
  email: string | null;
  address: string | null;    // 注意：不是 location
  bio: string | null;
  gender: string | null;     // male / female / other
  birthday: string | null;   // YYYY-MM-DD
  level: number;
  points: number;
  learnedCards: number;
  createdAt: string;
  lastActiveAt: string | null;
}
```

---

## 附录

### A. Swagger 文档

- **Swagger UI**: http://<SERVER_IP>:3001/api/docs
- **OpenAPI JSON**: http://<SERVER_IP>:3001/api/docs-json

### B. 相关文件

- [Phase1_API_文档.md](./Phase1_API_文档.md) - Phase 1 接口文档
- [openapi.json](./openapi.json) - OpenAPI/Swagger JSON 定义
