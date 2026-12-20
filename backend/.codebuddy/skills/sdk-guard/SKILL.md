---
name: "sdk-guard"
description: "API SDK 安全防护与开发规范。当开发或修改任何 API SDK（前端调用后端接口的封装层）时，强制执行独立参数签名、逐参数校验、标准化错误处理、日志系统、API 文档等铁律。"
---

# SDK 安全防护与开发规范

## 核心原则

SDK 是前端与后端的**唯一数据通道**，不仅仅是 HTTP 请求的薄封装，更应承担参数校验、错误标准化、日志追踪、业务逻辑封装等职责。

**最高原则：所有 SDK API 函数必须是 `function(arg1, arg2, arg3, ...)` 独立参数形式，每个参数内部逐项校验类型和必填，禁止 `function({arg1, arg2, ...})` 或 `function(data)` 这种传一个对象一路透传。**

---

## 铁律一：独立参数签名（禁止 body 透传）

**绝对禁止**以下模式：

```js
// ❌ 禁止：传一个 data 对象一路透传
function createOrder(data) {
  return client.api.post('/orders', data);
}

// ❌ 禁止：传一个 data 对象 + pickAllowed 白名单
function createOrder(data) {
  return client.api.post('/orders', pickAllowed(data, FIELDS));
}

// ❌ 禁止：传一个 {arg1, arg2} 解构对象
function createOrder({ memberId, courseId, totalHours }) {
  return client.api.post('/orders', { memberId, courseId, totalHours });
}
```

**必须**使用独立参数，SDK 内部构造 body：

```js
// ✅ 正确：独立参数，每个参数明确类型，必填校验，内部构造 body
function createOrder(memberId, courseId, totalHours, sessions, unitPrice, totalPrice, note, expiryDate) {
  // 1. 必填参数校验
  validators({ memberId, courseId, totalHours }, [
    { field: 'memberId', label: '会员ID', rules: [required()] },
    { field: 'courseId', label: '课程ID', rules: [required()] },
    { field: 'totalHours', label: '总课时', rules: [required()] },
  ]);
  // 2. 内部构造纯净 body（只包含非空字段）
  var body = { memberId: memberId, courseId: courseId, totalHours: totalHours };
  if (sessions != null) body.sessions = sessions;
  if (unitPrice != null) body.unitPrice = unitPrice;
  if (totalPrice != null) body.totalPrice = totalPrice;
  if (note != null) body.note = note;
  if (expiryDate != null) body.expiryDate = expiryDate;
  // 3. 发送请求
  return client.api.post('/orders', body);
}
```

**为什么禁止 `function(data)` 模式**：
- 调用方可能误传 `storeKey`、`storeId`、`isAdmin`、`role` 等受保护字段，即使有 `pickAllowed` 也只是抛错，无法从源头阻止
- `function({arg1, arg2})` 本质仍是传一个对象，调用方可以塞任意字段
- 独立参数 + 内部构造 body 从**签名层面**就杜绝了字段渗透的可能
- 明确 API 契约边界，IDE 自动补全每个参数，调用方一目了然

**TypeScript 版本**同理：

```ts
// ✅ 正确
create(memberId: string, courseId: string, totalHours: number, sessions?: number, note?: string) {
  validateFields({ memberId, courseId, totalHours }, [
    { field: 'memberId', label: '会员ID', rules: [required()] },
    { field: 'courseId', label: '课程ID', rules: [required()] },
    { field: 'totalHours', label: '总课时', rules: [required()] },
  ]);
  const body: Record<string, unknown> = { memberId, courseId, totalHours };
  if (sessions != null) body.sessions = sessions;
  if (note != null) body.note = note;
  return apiPost<OrderInfo>('/orders', body);
}
```

---

## 铁律二：逐参数校验

每个 API 方法的每个参数必须有明确的校验，覆盖所有必填字段：

```js
function getById(id) {
  validateFields({ id }, [
    { field: 'id', label: 'ID', rules: [required()] },
  ]);
  return client.api.get('/api/resource/' + id);
}
```

**校验规则**：
- 所有必填参数必须在 `validators` 中声明 `required()`
- 参数有类型要求的（如手机号、邮箱）必须加对应校验规则（`isPhone()`、`isEmail()` 等）
- 数值参数有范围要求的必须加 `minValue()`、`maxValue()` 等
- Public API 需要显式传递业务维度查询参数（如 `storeKey`），不能依赖 Session/Token 隐式获取

---

## 铁律三：标准化错误处理

SDK 必须提供类型化的错误类，让调用方能按类型区分处理：

```js
try {
  await sdk.doLogin(code)
} catch (e) {
  if (e instanceof sdk.GymAuthError)     { /* 认证失败 (401) */ }
  if (e instanceof sdk.GymTimeoutError)  { /* 请求超时 */ }
  if (e instanceof sdk.GymNetworkError)  { /* 网络不可用 */ }
  if (e instanceof sdk.GymBusinessError) { /* 业务错误 */ }
  // e.message: 具体错误描述
  // e.code:   HTTP 状态码或错误码
  // e.fields: 参数字段级错误详情（校验失败时）
}
```

**要求**：
- 至少 4 种错误类型：`AuthError`、`TimeoutError`、`NetworkError`、`BusinessError`
- 后端错误码自动映射到前端错误类型
- 错误对象包含 `message`、`code`、`fields` 属性

---

## 铁律四：日志系统

SDK 必须内置可开关的调试日志，输出每条请求的完整链路：

```
[gym-member] 21:32:45.567 POST  http://xxx/api/auth/bind-phone
  body: {"phoneCode":"de3f96ac..."}
[gym-member] 21:32:45.586 ✓ POST  http://xxx/api/auth/bind-phone → 200 19ms
  data: {"isRegistered":true,"token":"...","member":{...}}
```

**必须包含**：时间戳、请求方法、URL、请求体、响应状态码、耗时（ms）、响应数据。
**错误日志**：额外包含错误消息和错误码。

多端 SDK 共用公共模块时，每个入口设置独立标签（`setLogTag`），确保日志可区分来源。

---

## 铁律五：READEME 即 API 合约

每个 SDK 必须有 `README.md`，作为调用方的唯一参考文档。内容必须结构化：

**必备章节**：
1. **安装** — `npm install` 命令
2. **快速开始** — 最小可运行示例
3. **日志系统** — 展示日志输出格式，说明如何开关
4. **错误处理** — 列出所有错误类型和使用示例
5. **API 参考** — 按模块分组，每个方法独立表格

**每个方法的文档格式**：

```
#### `methodName(params)`

| | 说明 |
|---|---|
| 功能 | 一句话描述 |
| 参数 | 🅡 `param1` `type` — 说明, 🅡 `param2` `type` — 说明 |
| 可选 | 🅞 `optParam` `type` — 说明, 默认值 |
| 返回 | `ReturnType` — 结构说明 |
```

使用 `🅡` / `🅞` 标记必填/可选，明确列出参数类型和默认值，写出完整返回值结构。

**6. 客户端工具** — 列出所有公共工具方法
**7. 模块总览** — 表格汇总所有模块和方法数量

---

## 铁律六：SDK 参数与后端 Schema 对齐

SDK 函数参数必须与后端 API Schema（Zod / Prisma / 手写校验）保持同步。修改后端 Schema 时必须同步更新 SDK 函数签名、参数校验规则和 README。

**注意**：本规范已废除 `pickAllowed` 白名单模式，改为独立参数签名（铁律一）。后端新增字段时，只需在 SDK 函数签名末尾追加新的可选参数，不影响已有调用方。

---

## 文件结构参考

```
sdk-common/          ← 公共模块：HTTP 客户端、校验器、日志、错误类
  client.js          ← 请求封装 + 响应解包 + 错误映射
  validators.js      ← validateFields() + required() + isPhone() 等
  logger.js          ← setLogTag() + enableDebug()

sdk-client-a/        ← 客户端 A SDK
  index.js           ← setLogTag('client-a') + 导出所有模块方法
  module1.js         ← 按业务模块拆分，每个方法 = 独立参数 + validators + 内部构造 body + api.call
  module2.js
  README.md          ← 完整 API 参考文档
```

---

## 新增/修改 API 检查清单

- [ ] 函数签名使用独立参数 `function(arg1, arg2, ...)`，**禁止 `function(data)` 或 `function({...})`**
- [ ] 所有必选参数都在 `validators` 中声明了 `required()`
- [ ] 有类型要求的参数加了对应对应校验规则（`isPhone()`、`isEmail()`、`minValue()` 等）
- [ ] body 由 SDK 内部逐字段构造，不依赖外部传入对象
- [ ] SDK 参数与后端 Schema 一致
- [ ] Public API 手动传递业务维度查询参数
- [ ] 多端 SDK 各自设置了正确的日志标签
- [ ] 错误映射覆盖了所有后端错误码
- [ ] README.md 已更新（功能、参数类型、必填/可选、返回值）
- [ ] 编译 / 类型检查通过

---

## body 内部构造参考模式

独立参数签名的核心是 SDK 内部逐字段构造 body，不让外部对象有任何渗透机会。

```js
// 标准模式：必填字段直接放入 body，可选字段用 != null 判断
function createSomething(required1, required2, optional1, optional2) {
  // 1. 校验必填参数
  validators({ required1, required2 }, [
    { field: 'required1', label: '必填字段1', rules: [required()] },
    { field: 'required2', label: '必填字段2', rules: [required()] },
  ]);

  // 2. 构造 body — 必填字段直接赋值
  var body = { required1: required1, required2: required2 };

  // 3. 可选字段 — 仅非空时加入
  if (optional1 != null) body.optional1 = optional1;
  if (optional2 != null) body.optional2 = optional2;

  // 4. 发送
  return client.api.post('/api/resource', body);
}
```

**关键规则**：
- 必填字段直接放入 body 对象字面量
- 可选字段用 `if (value != null)` 判断后加入（`!= null` 同时排除 `undefined` 和 `null`）
- 绝对不调用 `pickAllowed(data, fields)` 或任何形式的对象过滤
- body 对象完全由 SDK 内部逐字段构建，不依赖任何外部输入对象
