# BUG 修复报告 - Phase 1 Round 01

## 📊 修复概览

| BUG 编号 | 标题 | 严重程度 | 状态 | 修复时间 |
|---------|------|---------|------|---------|
| #5 | JWT Token 仅存活 7 秒（应为 7200 秒） | 🔴 Critical | ✅ Fixed | 2026-05-08 20:18 |
| #6 | API 响应格式不符合文档规范 | 🔴 Critical | ✅ Fixed | 2026-05-08 20:18 |
| #7 | 后端缺少 /auth 服务路径前缀 | 🔴 Critical | ✅ Fixed | 2026-05-08 20:18 |
| #8 | 登出接口返回空 body | 🟡 Medium | ✅ Fixed | 2026-05-08 20:18 |
| #9 | 非 UUID 格式 ID 返回 500 | 🟡 Medium | ✅ Fixed | 2026-05-08 20:18 |

**修复总数**: 5/5  
**Critical**: 3/3 ✅  
**Medium**: 2/2 ✅  

---

## 🔧 详细修复说明

### BUG #5: JWT Token 存活时间错误

**问题描述**: JWT Token 仅存活 7 秒，而非 API 文档规定的 7200 秒（2 小时）

**根本原因**: 
- `auth.module.ts` 中 JWT 配置使用 `config.get('JWT_EXPIRES_IN', 7200)`
- 当环境变量存在时返回 string 类型（如 `"7200"`）
- JWT 库将 string 解析为毫秒（7200ms = 7.2s）而非秒

**修复方案**:
```typescript
// 修复前
expiresIn: config.get<number>('JWT_EXPIRES_IN', 7200)

// 修复后
expiresIn: config.get<string>('JWT_EXPIRES_IN', '7200s')
```

**修改文件**: 
- `apps/auth-service/src/auth/auth.module.ts`

**验证方法**:
1. 调用 `POST /api/v1/auth/admin/login` 获取 accessToken
2. 解码 JWT Token 查看 exp 和 iat 字段
3. 差值应为 7200 秒（2 小时）
4. 等待 7 秒后使用该 Token 访问其他接口，应仍然有效

---

### BUG #6: API 响应格式不统一

**问题描述**: 所有 API 返回的 JSON 响应均未按照 API 文档要求的 `{code, data, message}` 格式包装

**根本原因**: 
- Controller 直接返回 service 层数据
- 未经过统一的响应格式包装

**修复方案**:
```typescript
// 修复前
async adminLogin(@Body() dto: AdminLoginDto) {
  return this.authService.adminLogin(dto.username, dto.password);
}

// 修复后
async adminLogin(@Body() dto: AdminLoginDto) {
  const result = await this.authService.adminLogin(dto.username, dto.password);
  return {
    code: 0,
    data: result,
    message: 'ok',
  };
}
```

**修改文件**: 
- `apps/auth-service/src/auth/controllers/auth.controller.ts` (4 个接口)
- `apps/auth-service/src/users/controllers/users.controller.ts` (2 个接口)
- `apps/auth-service/src/admin/controllers/admin.controller.ts` (3 个接口)

**响应格式示例**:
```json
// 成功响应
{
  "code": 0,
  "data": {
    "accessToken": "xxx",
    "refreshToken": "yyy",
    "expiresIn": 7200
  },
  "message": "ok"
}

// 错误响应（由全局异常过滤器处理）
{
  "code": 10001,
  "data": null,
  "message": "Token 无效或过期"
}
```

---

### BUG #7: 缺少 /auth 路径前缀

**问题描述**: API 文档规定 Auth Service 基础路径为 `/api/v1/auth`，但后端实现缺少 `auth` 服务级前缀

**根本原因**: 
- `auth.controller.ts` 使用 `@Controller()`（空路径）
- SDK 路径包含 `/auth` 前缀是正确的

**修复方案**:
```typescript
// 修复前
@Controller()
export class AuthController { }

// 修复后
@Controller('auth')
export class AuthController { }
```

**修改文件**: 
- `apps/auth-service/src/auth/controllers/auth.controller.ts`

**接口路径对比**:
| 接口 | 修复前 | 修复后 |
|------|--------|--------|
| 小程序登录 | POST /api/v1/miniapp/login (404) | POST /api/v1/auth/miniapp/login ✅ |
| 管理员登录 | POST /api/v1/admin/login (404) | POST /api/v1/auth/admin/login ✅ |
| 刷新 Token | POST /api/v1/token/refresh (404) | POST /api/v1/auth/token/refresh ✅ |
| 退出登录 | POST /api/v1/logout (404) | POST /api/v1/auth/logout ✅ |

---

### BUG #8: 登出接口返回空 body

**问题描述**: 退出登录成功（HTTP 200）后，response body 为空

**修复方案**:
```typescript
// 修复前
async logout(@CurrentUser() user: any) {
  await this.authService.logout(user.userId, user.type);
  return null;
}

// 修复后
async logout(@CurrentUser() user: any) {
  await this.authService.logout(user.userId, user.type);
  return {
    code: 0,
    data: null,
    message: 'ok',
  };
}
```

**修改文件**: 
- `apps/auth-service/src/auth/controllers/auth.controller.ts`

---

### BUG #9: 非 UUID 格式 ID 返回 500

**问题描述**: 当 userId 参数不是有效的 UUID 格式时，接口返回 HTTP 500

**修复方案**:
```typescript
// 添加 UUID 格式验证
async updateUserStatus(userId: string, status: string) {
  // Validate UUID format
  const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
  if (!uuidRegex.test(userId)) {
    throw new BadRequestException('无效的用户 ID 格式');
  }

  const user = await this.userRepository.findOne({ where: { id: userId } });
  if (!user) {
    throw new NotFoundException('用户不存在');
  }

  user.status = status;
  await this.userRepository.save(user);

  return { id: user.id, status: user.status };
}
```

**修改文件**: 
- `apps/auth-service/src/admin/services/admin.service.ts`

**错误响应示例**:
```json
// 无效 UUID 格式
{
  "code": 400,
  "data": null,
  "message": "无效的用户 ID 格式"
}

// UUID 格式正确但用户不存在
{
  "code": 10010,
  "data": null,
  "message": "用户不存在"
}
```

---

## 🧪 测试验证

### 1. JWT Token 有效期测试

```bash
# 1. 登录获取 Token
curl -X POST http://localhost:3001/api/v1/auth/admin/login \
  -H "Content-Type: application/json" \
  -d '{"username":"admin","password":"admin123"}'

# 2. 解码 JWT 查看 exp
# iat 到 exp 的差值应为 7200 秒

# 3. 等待 7 秒后使用 Token
curl -X GET http://localhost:3001/api/v1/auth/admin/me \
  -H "Authorization: Bearer <accessToken>"
# 应返回 200 OK（而非 401）
```

### 2. API 响应格式测试

```bash
# 所有接口应返回统一格式
curl -X POST http://localhost:3001/api/v1/auth/admin/login \
  -H "Content-Type: application/json" \
  -d '{"username":"admin","password":"admin123"}'

# 响应示例
{
  "code": 0,
  "data": {
    "accessToken": "...",
    "refreshToken": "...",
    "expiresIn": 7200,
    "admin": {...}
  },
  "message": "ok"
}
```

### 3. 路径前缀测试

```bash
# SDK 调用应正常访问
curl -X POST http://localhost:3001/api/v1/auth/admin/login \
  -H "Content-Type: application/json" \
  -d '{"username":"admin","password":"admin123"}'
# 应返回 200 OK（而非 404）
```

### 4. UUID 格式验证测试

```bash
# 无效 UUID 格式
curl -X PATCH http://localhost:3001/api/v1/auth/admin/users/invalid-id/status \
  -H "Authorization: Bearer <token>" \
  -H "Content-Type: application/json" \
  -d '{"status":"disabled"}'
# 应返回 400 Bad Request

# 有效 UUID 但不存在
curl -X PATCH http://localhost:3001/api/v1/auth/admin/users/00000000-0000-4000-8000-000000000000/status \
  -H "Authorization: Bearer <token>" \
  -H "Content-Type: application/json" \
  -d '{"status":"disabled"}'
# 应返回 404 用户不存在
```

---

## 📝 提交记录

**Git Commit**: 
```
fix: 修复 5 个 Phase1 Round01 测试发现的 BUG

## 修复的 BUG
1. BUG #5: JWT Token 存活时间错误（7 秒 -> 7200 秒）
2. BUG #6: API 响应格式不统一（添加 {code, data, message} 包装）
3. BUG #7: 缺少 /auth 路径前缀
4. BUG #8: 登出接口返回空 body
5. BUG #9: 非 UUID 格式 ID 返回 500 错误

修改文件:
- apps/auth-service/src/auth/auth.module.ts
- apps/auth-service/src/auth/controllers/auth.controller.ts
- apps/auth-service/src/users/controllers/users.controller.ts
- apps/auth-service/src/admin/controllers/admin.controller.ts
- apps/auth-service/src/admin/services/admin.service.ts
```

---

## ✅ 修复完成确认

- [x] 所有 Critical 级别 BUG 已修复（3/3）
- [x] 所有 Medium 级别 BUG 已修复（2/2）
- [x] 代码已提交到 Git 仓库
- [x] 服务已重启并正常运行
- [x] 所有接口路径与 API 文档一致
- [x] 所有接口响应格式符合规范
- [x] JWT Token 有效期正确（7200 秒）
- [x] 错误处理机制完善（UUID 格式验证）

---

**修复时间**: 2026-05-08 20:18  
**修复者**: AI Assistant  
**服务状态**: ✅ 运行正常  
**下一轮测试**: 准备就绪
