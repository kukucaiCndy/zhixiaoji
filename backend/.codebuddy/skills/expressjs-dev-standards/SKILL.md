---
name: "expressjs-dev-standards"
description: "Express.js 后端项目开发规范。当新增路由/控制器/服务/中间件、编写 Prisma 数据库操作、设计 Joi 校验 Schema、处理文件上传、或进行任何 Express.js 后端代码开发时自动应用。"
---

# Express.js 后端开发规范

> 适用项目类型：Express.js + TypeScript + Prisma + Joi + JWT

---

## 1. 分层架构

```
src/
├── routes/          # 路由层：仅定义 HTTP 方法和中间件组合，不含业务逻辑
├── controllers/     # 控制器层：参数解构 → 调用 service → 调用 response 工具
├── services/        # 业务逻辑层：数据库操作、外部 API 调用、业务规则
├── middlewares/     # 中间件：认证、校验、错误处理
├── utils/           # 纯工具函数：无副作用、无数据库依赖
├── types/           # TypeScript 类型定义
├── config/          # 环境变量读取与配置导出
├── jobs/            # 定时任务、队列
└── app.ts           # Express 入口
```

### 1.1 各层职责边界

| 层 | 可以做的事 | 禁止做的事 |
|:---|:---|:---|
| **Route** | 定义 HTTP 方法、挂载中间件、`validate(schema)` | 写业务逻辑、调 Prisma、手动构造响应 |
| **Controller** | 解构 `req.params/body/query`、调 service、调 `success()/fail()` | 写数据库查询、复杂的 if/else 分支 |
| **Service** | 数据库 CRUD、事务、外部 API 调用、业务计算 | 访问 `req`/`res` 对象、调用 `res.json()` |
| **Middleware** | 认证校验、参数校验、日志记录 | 数据库写入（除非是审计日志） |
| **Utils** | 纯函数：格式化、加密、ID 生成 | 依赖 Prisma、访问文件系统（除 storage 模块外） |

---

## 2. 代码清洁规则

### 2.1 DRY：禁止重复定义

- **工具函数只写一次**。发现 2 个以上相同函数 → 立即抽取到 `src/utils/`。
- 常见需抽取的函数：`formatDate`、`diffDays`、`generateShareCode`、`hashPassword`
- 抽取前检查：函数签名是否完全一致？行为是否完全相同？

### 2.2 工厂函数 > 复制粘贴

当多个地方有结构相同、仅参数不同的代码时，抽取工厂函数：

```typescript
// ── 好的：JWT 中间件工厂 ──
// middlewares/auth.ts
export function createJwtMiddleware(options: {
  secret: string
  onSuccess: (req: Request, payload: any) => void
}) { /* ... */ }

export const authMiddleware = createJwtMiddleware({ secret: config.JWT_SECRET, ... })
export const adminAuthMiddleware = createJwtMiddleware({ secret: config.ADMIN_JWT_SECRET, ... })

// ── 好的：Multer 工厂 ──
// utils/multer.ts
export function createUpload(options: {
  maxFileSize?: number
  allowedMimes?: string[]
}) { /* ... */ }
```

### 2.3 Joi Schema 复用

```typescript
// ── 好的：从 create 自动派生 update ──
const createOrderSchema = Joi.object({
  clientName: Joi.string().required(),
  startDate: Joi.string().isoDate().required(),
})
// update 版本：全部字段变 optional
const updateOrderSchema = createOrderSchema.fork(
  Object.keys(createOrderSchema.describe().keys),
  field => field.optional()
)

// ── 好的：抽取共享字段 ──
const isoDateNullable = Joi.string().isoDate().allow(null).optional()
const paginationQuery = Joi.object({
  page: Joi.number().integer().min(1).default(1),
  pageSize: Joi.number().integer().min(1).max(100).default(20),
})
```

---

## 3. 安全规范

### 3.1 密码哈希

```typescript
// ❌ 禁止
crypto.createHash('sha256').update(password).digest('hex')

// ✅ 必须
import bcrypt from 'bcryptjs'
const hash = await bcrypt.hash(password, 10)
const valid = await bcrypt.compare(password, hash)
```

### 3.2 环境变量

```typescript
// config/index.ts 中
// ✅ 生产环境密钥不得有默认值
API_KEY_ENCRYPT_KEY: process.env.API_KEY_ENCRYPT_KEY || '',

// ✅ 启动时检查
if (config.NODE_ENV === 'production' && !config.API_KEY_ENCRYPT_KEY) {
  console.error('FATAL: API_KEY_ENCRYPT_KEY is required in production')
  process.exit(1)
}
```

### 3.3 JWT Token 处理

```typescript
// ✅ 区分过期和其他错误
import { TokenExpiredError } from 'jsonwebtoken'
try {
  const payload = jwt.verify(token, secret)
} catch (err) {
  if (err instanceof TokenExpiredError) {
    throw new UnauthorizedError('令牌已过期，请重新登录')
  }
  throw new UnauthorizedError('令牌无效')
}

// ✅ token 提取用 substring + trim
const token = authHeader.substring(7).trim()
```

### 3.4 敏感配置不提交

- `.env` 文件在 `.gitignore` 中
- `.env.development` / `.env.production` 中的密钥使用占位符或开发用默认值
- 生产环境密钥通过部署平台注入

---

## 4. 数据库操作规范

### 4.1 事务

涉及多表写操作时，必须用事务包裹：

```typescript
// ✅ 数组事务（独立操作）
await prisma.$transaction([
  prisma.income.deleteMany({ where: { orderNo } }),
  prisma.order.delete({ where: { id } })
])

// ✅ 交互式事务（有依赖关系）
const task = await prisma.$transaction(async (tx) => {
  await tx.user.update({ where: { id }, data: { quotaUsed: { increment: 1 } } })
  return tx.task.create({ data: { ... } })
})
```

### 4.2 避免 N+1 查询

```typescript
// ❌ 循环内查询
for (const record of records) {
  const user = await prisma.user.findUnique({ where: { id: record.userId } })
}

// ✅ 批量查询 + Map
const userIds = [...new Set(records.map(r => r.userId))]
const users = await prisma.user.findMany({ where: { id: { in: userIds } } })
const userMap = new Map(users.map(u => [u.id, u]))
```

### 4.3 批量写入

```typescript
// ❌ 逐条插入
for (const item of items) {
  await prisma.question.create({ data: item })
}

// ✅ 批量插入
await prisma.question.createMany({ data: items })
```

### 4.4 字段选择

```typescript
// ✅ 用 select 限定返回字段
const users = await prisma.user.findMany({
  select: { id: true, openid: true }
})

// ✅ include 大量关联时考虑用 select 替代
```

---

## 5. 错误处理规范

### 5.1 中间件用 next() 传递错误

```typescript
// ✅
if (error) {
  return next(new ValidationError(message))
}

// ❌ Express 4 虽然能捕获同步 throw，但不够明确
if (error) {
  throw new ValidationError(message)
}
```

### 5.2 禁止静默吞错

```typescript
// ❌
try { await riskyOperation() } catch {}

// ✅ 至少记录日志
try { await riskyOperation() } catch (err) {
  logger.warn({ err }, 'riskyOperation failed')
}
```

### 5.3 错误类继承

```typescript
// 业务错误有清晰的错误码和 HTTP 状态码
class AppError extends Error {
  constructor(
    public code: number,        // 业务错误码
    message: string,
    public statusCode: number   // HTTP 状态码
  ) { super(message) }
}
```

---

## 6. 路由设计规范

### 6.1 命名

- REST 资源用**复数名词**：`/orders`、`/incomes`、`/users`
- 动作用 HTTP 方法表达：`POST /orders`（创建）、`DELETE /orders/:id`（删除）
- 子资源：`/orders/:id/incomes`
- kebab-case 用于多词路径：`/question-bank`、`/ai-analysis`

### 6.2 路由文件结构

```typescript
// ✅ 路由文件只做路由定义
import { Router } from 'express'
import { authMiddleware } from '../middlewares/auth'
import { validate } from '../middlewares/validator'
import * as ctrl from '../controllers/xxx.controller'

const router = Router()
router.use(authMiddleware)

router.get('/',                                          ctrl.list)
router.post('/',        validate(createSchema),         ctrl.create)
router.get('/:id',                                      ctrl.getById)
router.put('/:id',      validate(updateSchema),         ctrl.update)
router.delete('/:id',                                    ctrl.remove)

export default router
```

### 6.3 参数校验

- 所有 POST/PUT 路由必须有 Joi schema 校验
- 列表类 GET 路由应有分页 query 校验
- 带 `:id` 的路由如有格式要求应校验

---

## 7. Controller 规范

```typescript
// ✅ Controller 极其精简：解构 → 调用 → 响应
export async function createOrder(req: Request, res: Response) {
  const userId = req.user!.userId
  const result = await orderService.create(userId, req.body)
  return success(res, result)
}
```

- 不写 try/catch（由 error-handler 统一处理）
- 不调用 Prisma
- 不做业务判断
- 统一用 `success(res, data)` / `fail(res, code, message)` 返回

---

## 8. 文件上传规范

### 8.1 使用统一的 Multer 工厂

```typescript
// utils/multer.ts
import multer from 'multer'
export function createUpload(options: {
  maxFileSize?: number
  allowedMimes?: string[]
  allowedExts?: string[]
  errorMessage?: string
}): multer.Multer { /* ... */ }
```

### 8.2 存储抽象

所有文件操作通过 `utils/storage.ts` 的 `getStorage()` 获取 Provider，不直接写 `fs.writeFile`。

---

## 9. 启动与配置规范

### 9.1 环境变量加载顺序

```typescript
// config/index.ts
const envFile = `.env.${process.env.NODE_ENV || 'development'}`
dotenv.config({ path: path.resolve(__dirname, '../../', envFile) })
dotenv.config({ path: path.resolve(__dirname, '../../', '.env') }) // 覆盖
```

### 9.2 新增环境变量 Checklist

新增变量时必须同步更新：
1. `src/config/index.ts`（读取 + 默认值）
2. `.env.development`（开发环境值）
3. `.env.production`（生产环境模板）
4. `project.md` 的环境变量表

### 9.3 入口文件

- `app.ts` 封装 `start()` 函数，不直接在模块顶层 `app.listen()`
- 添加 SIGTERM/SIGINT 优雅关闭
- 避免 `import` 即触发副作用（如启动 cron）

---

## 10. 通用检查清单

新增或修改代码时逐项检查：

- [ ] 新增工具函数是否已存在于 `src/utils/`？
- [ ] 新增的 Prisma 写操作是否在事务中？
- [ ] 是否存在循环内的数据库查询（N+1）？
- [ ] POST/PUT 路由是否有 Joi schema 校验？
- [ ] 密码/密钥是否使用了强哈希（bcrypt）？
- [ ] catch 块是否至少记录了日志？
- [ ] 环境变量是否已同步更新 4 个位置？
- [ ] 文件上传是否使用 `createUpload()` 工厂？
- [ ] 路由命名是否符合 REST 复数规范？
- [ ] Controller 是否只做了解构→调用→响应？
- [ ] 是否有 2 个以上相同的函数可以抽取？
