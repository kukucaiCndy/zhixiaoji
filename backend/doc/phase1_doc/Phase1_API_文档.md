# 知晓记后端 - Phase 1 API 文档

> **版本**：V1.0
> **阶段**：Phase 1 — 认证授权服务 + 项目基建
> **创建日期**：2026-05-06
> **适用对象**：小程序前端团队、管理后台前端团队

***

## 目录

1. [通用规范](#一通用规范)
2. [Auth Service 接口清单](#二auth-service-接口清单)
3. [数据库表结构](#三数据库表结构)
4. [认证机制](#四认证机制)
5. [错误码](#五错误码)
6. [分页参数规范](#六分页参数规范)
7. [通用业务错误处理](#七通用业务错误处理)

***

## 一、通用规范

### 1.1 基础路径

| 服务           | 基础 URL         | 说明       |
| ------------ | -------------- | -------- |
| Auth Service | `/api/v1/auth` | 认证授权相关接口 |

### 1.2 统一响应格式

```json
{
  "code": 0,
  "data": {},
  "message": "ok"
}
```

**失败响应**：

```json
{
  "code": 10001,
  "data": null,
  "message": "错误描述信息"
}
```

**分页响应**：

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

### 1.3 请求头

| 请求头             |  必填 | 说明                 |
| --------------- | :-: | ------------------ |
| `Authorization` |  是  | Bearer Token       |
| `Content-Type`  |  是  | `application/json` |
| `X-Request-Id`  |  否  | 请求追踪 ID            |

***

## 二、Auth Service 接口清单

### 2.1 小程序登录

#### POST /api/v1/auth/miniapp/login

微信小程序登录，获取用户身份 Token。

**请求体**：

```json
{
  "code": "微信临时登录凭证"
}
```

**成功响应**：

```json
{
  "code": 0,
  "data": {
    "accessToken": "JWT Token",
    "refreshToken": "Refresh Token",
    "expiresIn": 7200,
    "user": {
      "id": "用户 ID",
      "nickname": "微信昵称",
      "avatarUrl": "微信头像 URL"
    }
  },
  "message": "ok"
}
```

**错误码**：10002（登录凭证无效）

***

### 2.2 刷新 Token

#### POST /api/v1/auth/token/refresh

**请求体**：

```json
{
  "refreshToken": "Refresh Token"
}
```

**成功响应**：

```json
{
  "code": 0,
  "data": {
    "accessToken": "新 JWT Token",
    "refreshToken": "新 Refresh Token",
    "expiresIn": 7200
  },
  "message": "ok"
}
```

**错误码**：10001（Token 无效或过期）

***

### 2.3 管理后台登录

#### POST /api/v1/auth/admin/login

**请求体**：

```json
{
  "username": "admin",
  "password": "password"
}
```

**成功响应**：

```json
{
  "code": 0,
  "data": {
    "accessToken": "JWT Token",
    "refreshToken": "Refresh Token",
    "expiresIn": 7200,
    "admin": {
      "id": "管理员 ID",
      "username": "admin",
      "role": "super_admin"
    }
  },
  "message": "ok"
}
```

**错误码**：10010（用户不存在）、10011（用户已被禁用）、10004（账号或密码错误）

***

### 2.4 退出登录

#### POST /api/v1/auth/logout

**请求头**：`Authorization: Bearer <Token>`

**响应**：

```json
{
  "code": 0,
  "data": null,
  "message": "ok"
}
```

***

### 2.5 获取当前用户信息

#### GET /api/v1/auth/me

**请求头**：`Authorization: Bearer <Token>`

**成功响应**：
```json
{
  "code": 0,
  "data": {
    "id": "用户 ID",
    "nickname": "微信昵称",
    "avatarUrl": "微信头像 URL",
    "email": "user@example.com",
    "address": "北京市朝阳区",
    "bio": "个性签名",
    "gender": "male",
    "birthday": "1990-01-01",
    "level": 3,
    "points": 500,
    "learnedCards": 45,
    "createdAt": "2026-01-01T00:00:00Z",
    "lastActiveAt": "2026-04-29T10:00:00Z"
  },
  "message": "ok"
}
```

**错误码**：10001（Token 无效或过期）、10010（用户不存在）

***

### 2.6 获取当前管理员信息

#### GET /api/v1/auth/admin/me

**请求头**：`Authorization: Bearer <Token>`

**成功响应**：

```json
{
  "code": 0,
  "data": {
    "id": "管理员 ID",
    "username": "admin",
    "role": "super_admin",
    "createdAt": "2026-01-01T00:00:00Z"
  },
  "message": "ok"
}
```

**错误码**：10001（Token 无效或过期）、10010（用户不存在）

***

### 2.7 更新用户信息

#### PATCH /api/v1/auth/users/:userId

**请求头**：`Authorization: Bearer <Token>`

**请求体**（至少提供一个字段）：

```json
{
  "nickname": "新昵称",
  "avatarUrl": "新头像 URL"
}
```

**成功响应**：

```json
{
  "code": 0,
  "data": {
    "id": "用户 ID",
    "nickname": "新昵称",
    "avatarUrl": "新头像 URL"
  },
  "message": "ok"
}
```

**权限**：仅允许更新当前登录用户自己的信息

**错误码**：10001（Token 无效或过期）、10010（用户不存在）、10004（参数校验失败）

***

### 2.8 用户列表（后台分页）

#### GET /api/v1/auth/admin/users

**请求头**：`Authorization: Bearer <Token>`

**查询参数**：

| 参数                    | 类型     |  必填 | 说明                      |
| --------------------- | ------ | :-: | ----------------------- |
| `page`                | number |  否  | 页码，默认 1                 |
| `pageSize`            | number |  否  | 每页数量，默认 20，最大 100       |
| `keyword`             | string |  否  | 搜索关键词（昵称/ID）            |
| `status`              | string |  否  | 筛选状态：normal / disabled  |
| `level`               | number |  否  | 筛选等级                    |
| `startDate`           | string |  否  | 注册开始日期（ISO 8601）        |
| `endDate`             | string |  否  | 注册结束日期（ISO 8601）        |
| `lastActiveStartDate` | string |  否  | 最后活跃开始日期（ISO 8601）      |
| `lastActiveEndDate`   | string |  否  | 最后活跃结束日期（ISO 8601）      |
| `sortBy`              | string |  否  | 排序字段，默认 createdAt       |
| `sortOrder`           | string |  否  | 排序方向：asc / desc，默认 desc |

**成功响应**：

```json
{
  "code": 0,
  "data": {
    "items": [
      {
        "id": "用户 ID",
        "nickname": "微信昵称",
        "avatarUrl": "微信头像 URL",
        "level": 3,
        "points": 500,
        "learnedCards": 45,
        "status": "normal",
        "registeredAt": "2026-01-01T00:00:00Z",
        "lastActiveAt": "2026-04-29T10:00:00Z"
      }
    ],
    "total": 12580,
    "page": 1,
    "pageSize": 20
  },
  "message": "ok"
}
```

**错误码**：10003（无权限访问，仅超级管理员可调用）

***

### 2.9 禁用/启用用户

#### PATCH /api/v1/auth/admin/users/:userId/status

**请求头**：`Authorization: Bearer <Token>`

**请求体**：

```json
{
  "status": "disabled"
}
```

`status` 可选值：`disabled`（禁用）| `normal`（启用）

**响应**：

```json
{
  "code": 0,
  "data": {
    "id": "用户 ID",
    "status": "disabled"
  },
  "message": "ok"
}
```

**错误码**：10003（无权限访问）、10010（用户不存在）、10004（参数校验失败）

***

## 三、数据库表结构

### 3.1 users（小程序用户表）

| 字段名              | 类型           |        约束        | 说明                   |
| ---------------- | ------------ | :--------------: | -------------------- |
| id               | UUID         |        PK        | 用户 ID                |
| openid           | VARCHAR(128) | UNIQUE, NOT NULL | 微信 OpenID            |
| unionid          | VARCHAR(128) |     NULLABLE     | 微信 UnionID           |
| nickname         | VARCHAR(64)  |     NULLABLE     | 微信昵称                 |
| avatar\_url      | VARCHAR(512) |     NULLABLE     | 微信头像 URL             |
| level            | INTEGER      |     DEFAULT 1    | 用户等级                 |
| points           | INTEGER      |     DEFAULT 0    | 积分余额                 |
| learned\_cards   | INTEGER      |     DEFAULT 0    | 已学习卡片数               |
| status           | VARCHAR(20)  | DEFAULT 'normal' | 状态：normal / disabled |
| last\_active\_at | TIMESTAMP    |     NULLABLE     | 最后活跃时间               |
| created\_at      | TIMESTAMP    |   DEFAULT NOW()  | 创建时间                 |
| updated\_at      | TIMESTAMP    |   DEFAULT NOW()  | 更新时间                 |

### 3.2 admin\_users（管理后台用户表）

| 字段名            | 类型           |             约束             | 说明                                |
| -------------- | ------------ | :------------------------: | --------------------------------- |
| id             | UUID         |             PK             | 管理员 ID                            |
| username       | VARCHAR(64)  |      UNIQUE, NOT NULL      | 用户名                               |
| password\_hash | VARCHAR(256) |          NOT NULL          | 密码哈希                              |
| role           | VARCHAR(32)  | NOT NULL, DEFAULT 'editor' | 角色：super\_admin / editor / viewer |
| status         | VARCHAR(20)  |      DEFAULT 'normal'      | 状态：normal / disabled              |
| created\_at    | TIMESTAMP    |        DEFAULT NOW()       | 创建时间                              |
| updated\_at    | TIMESTAMP    |        DEFAULT NOW()       | 更新时间                              |

### 3.3 refresh\_tokens（Refresh Token 表）

| 字段名         | 类型           |        约束        | 说明                |
| ----------- | ------------ | :--------------: | ----------------- |
| id          | UUID         |        PK        | 记录 ID             |
| token       | VARCHAR(512) | UNIQUE, NOT NULL | Refresh Token 值   |
| user\_id    | UUID         |  NOT NULL, INDEX | 关联用户 ID           |
| user\_type  | VARCHAR(20)  |     NOT NULL     | 用户类型：user / admin |
| expires\_at | TIMESTAMP    |     NOT NULL     | 过期时间              |
| is\_revoked | BOOLEAN      |   DEFAULT false  | 是否已吊销             |
| created\_at | TIMESTAMP    |   DEFAULT NOW()  | 创建时间              |

***

## 四、认证机制

### 4.1 JWT Token

- 由 Auth Service 签发
- 有效期：**2 小时**（7200 秒）
- 携带方式：`Authorization: Bearer <JWT Token>`

**Payload 结构**：

```json
{
  "sub": "用户 ID",
  "type": "user | admin",
  "role": "用户角色",
  "iat": 1714368000,
  "exp": 1714375200
}
```

### 4.2 Refresh Token

- 用于 Token 过期后刷新
- 有效期：**30 天**
- 存储在 `refresh_tokens` 表中
- 使用一次后立即失效（轮换机制）

### 4.3 验签机制

- Auth Service 和 Core Service 共享 JWT Secret
- Core Service 本地验签（不调用 Auth Service）

***

## 五、错误码

|  错误码  | 含义          |
| :---: | ----------- |
|   0   | 成功          |
| 10001 | Token 无效或过期 |
| 10002 | 登录凭证无效      |
| 10003 | 无权限访问       |
| 10004 | 参数校验失败      |
| 10010 | 用户不存在       |
| 10011 | 用户已被禁用      |
| 50000 | 服务端内部错误     |

***

## 六、分页参数规范

所有列表接口统一支持以下分页参数：

| 参数          | 类型     |  必填 |  默认值 | 说明              |
| ----------- | ------ | :-: | :--: | --------------- |
| `page`      | number |  否  |   1  | 页码              |
| `pageSize`  | number |  否  |  20  | 每页条数（最大 100）    |
| `sortBy`    | string |  否  |   -  | 排序字段            |
| `sortOrder` | string |  否  | desc | 排序方向：asc / desc |

***

## 七、通用业务错误处理

所有接口在业务错误时的统一响应：

```json
{
  "code": 10010,
  "data": null,
  "message": "用户不存在",
  "details": {
    "field": "userId",
    "reason": "指定的用户 ID 不存在"
  }
}
```

前端应根据 `code` 进行错误处理，`message` 可用于用户提示，`details` 提供额外的调试信息。
