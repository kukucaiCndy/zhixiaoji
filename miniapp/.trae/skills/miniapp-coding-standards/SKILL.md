---
name: "miniapp-coding-standards"
description: "微信小程序通用编码规范。新建页面/组件、重构代码、代码审查时自动应用这些规则。"
---

# 微信小程序编码规范

基于多个小程序项目的架构经验沉淀，适用于**新建页面/组件、重构、代码审查**场景。

---

## 1. DRY 原则：禁止跨文件重复定义

> **工具函数、配置常量、公共逻辑只定义一次，其余地方通过引用使用。**

**规则**：
- 两个及以上页面/组件用到的纯函数 → 提取到 `utils/` 目录
- 跨页面共享的常量（路由、存储键名等）→ 提取到 `config/` 目录
- 多个页面/组件中的相同业务逻辑 → 提取到公共模块

**关键信号**：当你发现自己正在复制粘贴一段代码到另一个文件时，立即提取。

```javascript
// ❌ 3 个页面各自定义相同函数
function formatDate(dateStr) { ... }  // page-a.js
function formatDate(dateStr) { ... }  // page-b.js

// ✅ 提取到 utils
// utils/date-util.js
function formatDate(dateStr) { ... }
module.exports = { formatDate }

// 各页面引用
var { formatDate } = require('../../utils/date-util')
```

---

## 2. 配置与常量集中管理

> **避免魔术字符串（magic string）散落在各文件中。**

**规则**：
- 存储 Key 名 → 统一到常量文件，一处修改全局生效
- 路由路径数组 → 集中定义，新增 Tab 页时只改一处
- 业务规则常量（最大上传数、超时时间等）→ 统一管理

```javascript
// ❌ 硬编码散落各处
wx.setStorageSync('token', value)     // a.js
wx.getStorageSync('token')            // b.js
var routes = ['/pages/a/a', '/pages/b/b']  // 3个文件重复

// ✅ 集中定义
// config/constants.js
var STORAGE_KEYS = { TOKEN: 'token', USER: 'user' }
var TAB_ROUTES = ['/pages/a/a', '/pages/b/b']
module.exports = { STORAGE_KEYS, TAB_ROUTES }
```

---

## 3. 导入即用即留

> **仅导入实际使用的模块，重构时同步清理无用导入。**

每当你删除一个函数定义或调用时，检查该文件顶部的 `require` 是否还有别的用途。没有则删除。

```javascript
// 删除 _fullUrl 函数后，如果 getBaseUrl 仅用于 _fullUrl
var { getBaseUrl } = require('sdk')  // → 删除此行
```

---

## 4. 调试日志严禁提交

> **`console.log` 应在开发完成后清理，不进入代码仓库。**

**替代方案**：
- 封装项目级日志工具，支持开关和环境判断
- 非 release 环境自动启用，release 自动关闭

```javascript
// ❌ 直接使用 console
console.log('[DEBUG] data:', data)

// ✅ 封装日志工具
// utils/logger.js
function debug(...args) {
  if (env !== 'release') console.log(...args)
}
```

提交前检查命令：`grep -r "console\.log" pages/ components/`

---

## 5. 删除死代码

> **永远不会执行的分支、被覆盖的方法定义、被弃用的函数，必须清理。**

**常见死代码模式**：
- Page/Component 对象中定义了两次同名方法 → 只有最后一个生效
- 变量赋值后从未读取
- `if` 分支条件永远为 `true`/`false`
- 函数定义后从未被调用

---

## 6. 组件与页面职责分离

> **组件负责收集和传递数据，页面负责异步操作和用户反馈。**

**规则**：
- 组件通过 `triggerEvent` 上报用户意图和数据
- 父页面处理 API 调用、加载状态、成功/失败 Toast
- **组件不应在触发事件后立即弹出"操作成功"的提示**——此时操作尚未完成

```javascript
// ❌ 组件内过早反馈
onSave() {
  this.triggerEvent('save', data)
  wx.showToast({ title: '保存成功' })  // 实际保存尚未完成
}

// ✅ 组件只传数据
onSave() {
  this.triggerEvent('save', data)
}

// ✅ 页面处理反馈
onComponentSave(e) {
  api.save(e.detail)
    .then(() => wx.showToast({ title: '保存成功' }))
    .catch(err => wx.showToast({ title: err.message, icon: 'none' }))
}
```

---

## 7. 目录纯度

> **源码目录只放源码，设计产物、文档、调试文件各归其位。**

| 目录 | 允许 | 禁止 |
|------|------|------|
| `pages/` | `.js` `.wxml` `.wxss` `.json` `.wxs` | `design-code.html`、`.md`、日志文件 |
| `components/` | 同上 | 同上 |
| `utils/` | 纯函数工具模块 | 带副作用（API 调用、UI 操作）的代码 |
| `services/` | API 封装、订阅管理等业务相关模块 | 纯工具函数 |

- 设计稿归档到 `.trae/doc/` 或 `docs/`
- 调试日志不进入项目目录
- 文档统一放入 `docs/` 或 `.trae/doc/`

---

## 8. 代码风格一致

> **一个项目一个风格，不混用。**

确定并遵守以下约定（以项目既有风格为准）：
- 声明关键字：`var` / `let` / `const` 选一种统一使用
- 函数写法：`function` 声明 / 箭头函数 选一种作为顶层函数写法
- 字符串拼接：`+` / 模板字符串 统一

**文件内结构顺序**（页面）：
```
1. require 导入
2. 常量定义
3. Page({...})
   a. data
   b. 生命周期 (onLoad / onShow / onUnload)
   c. 事件处理 (onTapXxx / onInputXxx)
   d. 私有方法 (_xxx)
```

---

## 9. 分享配置模式

> **非动态分享统一使用工厂函数，避免重复写对象字面量。**

```javascript
// utils/share-helper.js
function createShare(title, path) {
  return { title, path, imageUrl: '/images/share.png' }
}
function createTimeline(title) {
  return { title, imageUrl: '/images/share.png' }
}
module.exports = { createShare, createTimeline }
```

仅在标题或路径需要动态拼接的页面才允许内联写法。

---

## 10. 轮询状态持久化

> **页面轮询（setInterval）的状态不能依赖页面实例变量，必须持久化。**

**问题场景**：页面触发异步任务后轮询等待结果，用户离开页面再返回时页面可能重载，实例变量丢失，轮询中断。

**规则**：
- 轮询相关的标识（如任务 ID）用 `wx.setStorageSync` / `wx.getStorageSync` 持久化
- 页面 `onLoad` 时检查是否有未完成的任务标记，自动恢复轮询
- 任务完成/失败/超时时清除标记
- 页面 `onHide` 时停止计时器，`onShow` 时检查是否恢复

```javascript
// ✅ 持久化轮询状态
var PENDING_KEY = '_task_pending_id'

onTapStart() {
  api.trigger().then(function (result) {
    wx.setStorageSync(PENDING_KEY, result.taskId)  // 存任务ID
    this._startPolling()
  })
}

onLoad() {
  // 页面重载后检查并恢复
  var pendingId = wx.getStorageSync(PENDING_KEY)
  if (pendingId) {
    api.getResult().then(function (res) {
      if (res.id >= pendingId && res.status === 'completed') {
        wx.removeStorageSync(PENDING_KEY)
        this._render(res)
      } else {
        this._startPolling()  // 未完成，恢复轮询
      }
    })
  }
}
```

## 11. 异步结果的身份校验

> **轮询等待结果时，必须用唯一 ID 比对结果归属，不能仅凭 status 判断。**

仅检查 `status === 'completed'` 可能拿到上一次已完成的旧结果，误判为新任务完成。

**规则**：
- 触发异步任务时，从响应中提取唯一标识（如 `taskId`、`analysisId`）
- 存储该标识
- 每次收到结果时比对 `res.id >= storedId`，忽略旧结果

```javascript
// ❌ 仅凭 status 判断 → 旧结果会误判
if (res.status === 'completed') { this._render(res) }

// ✅ 同时校验 ID
if (res.id >= pendingId && res.status === 'completed') { this._render(res) }
```

---

## 12. 提交前自检清单

- [ ] 无跨文件重复的函数/常量
- [ ] 无魔术字符串（存储 Key、路由等已集中管理）
- [ ] 无 `console.log` 残留
- [ ] 无死代码
- [ ] 组件未在事件触发后立即弹 Toast
- [ ] 文件在正确的目录下
- [ ] 导入仅包含实际使用的模块
- [ ] 代码风格与项目既有代码一致
- [ ] 轮询状态使用 storage 持久化（非实例变量）
- [ ] 异步结果用唯一 ID 校验归属（非仅 status）
