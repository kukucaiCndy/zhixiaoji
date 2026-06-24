---
description: 
alwaysApply: true
enabled: true
updatedAt: 2026-06-24
provider: 
---

# 知晓记小程序 — 项目规则

## 项目基本信息

- **项目类型**：微信小程序
- **AppID**：wxc97a281262554985
- **基础库版本**：3.15.2
- **渲染模式**：webview
- **样式版本**：v2
- **远程仓库**：`https://github.com/kukucaiCndy/zhixiaoji`（分支 `master`，子目录 `miniapp/`）
- **SDK**：`@zhixiaoji/api-sdk-wechat@0.15.1`（Verdaccio 私有源 `http://192.168.16.129:4873/`）
- **总览文档**：
  - `docs/PRD.md` — 产品需求文档
  - `docs/后端API需求文档-总览.md` — 后端 API 总览（唯一权威）
  - `docs/UXDesign/` — 设计稿（Pixso/MCP 驱动）

## 工作目录

- 工作目录：`f:/work/software/zhixiaoji/miniapp/`
- **只能修改 `miniapp/` 下的文件**，不得修改 `backend/`、`webapp/` 等同级目录
- Git 提交必须在**父目录**执行：`f:/work/software/zhixiaoji/`

## 项目结构

```
miniapp/
├── .trae/rules/               # IDE 规则
├── app.js                     # 入口逻辑（主题初始化、Token 检查）
├── app.json                   # 全局配置（17 个页面注册）
├── app.wxss                   # 全局样式
├── components/
│   ├── tab-bar/               # 底部导航栏
│   ├── nav-bar/               # 自定义导航栏
│   ├── unified-modal/         # 配置驱动弹窗
│   ├── base-modal/            # Slot 基础弹窗
│   └── toast-direct-unlock/   # Toast 轻提示
├── pages/
│   ├── home/                  # 首页 ✅
│   ├── learn/                 # 学习页 + 4 子页 ✅
│   ├── knowledge-card/        # 知识卡片 ✅
│   ├── practice/              # 练习页（空壳，待 Phase 3）
│   ├── wrong-questions/       # 错题本 ⚠️
│   ├── rank/                  # 排行榜（占位）
│   ├── profile/               # 我的 + 2 子页 ✅
│   ├── auth/                  # 登录引导 + 偏好设置 ⚠️
│   ├── splash/                # 启动页 ✅
│   └── agreement/             # 协议页 ✅
├── services/
│   ├── api-client.js          # SDK 客户端（唯一 SDK 入口）
│   ├── auth-service.js        # 认证服务
│   ├── knowledge-api.js       # 知识体系 API 封装
│   ├── learning-api.js        # 学习进度 API 封装
│   ├── task-service.js        # 每日任务（签到/挑战/广告）
│   ├── business-api.js        # 通用请求工厂（Mock 兜底）
│   ├── monk-api.js            # Monk 聚合服务（逐渐弃用）
│   └── monk-data.js           # Mock 数据（逐渐弃用）
├── utils/
│   ├── constants.js           # 常量和 STORAGE_KEYS
│   ├── storage.js             # 本地存储封装
│   ├── theme.js               # 三态主题管理（light/dark/auto）
│   ├── progress-store.js      # 本地学习进度管理
│   └── icon-helper.js         # 图标类型检测
├── assets/icons/              # 图标资源
└── docs/
    ├── PRD.md
    ├── 后端API需求文档-总览.md
    └── UXDesign/              # 设计稿
```

## 核心规则

### ⛔ 最高优先级：严禁修改第三方代码

1. **禁止修改 SDK 源码**：`node_modules/` 下所有代码属于后端 SDK 团队
2. **禁止修改 SDK 构建产物**：`miniprogram_npm/` 由 DevTools "构建 npm" 自动生成，绝不手动编辑
3. **禁止 hack 后端行为**：不得绕过或改变后端 API 的预期行为
4. **SDK/后端问题处理流程**：记录根因 → 提交整改要求 → 等待后端修复。绝不自行修改
5. **Bug 状态**：前端只能标记为"已修复"或"待修复"，禁止主动关闭 bug

### 前端项目原则

- 严格按 SDK 文档调用。发现后端问题 → 返回问题原因，**不强行适配前端逻辑来绕过**
- 页面开发遵循 [pixso-to-miniprogram](file:///f:/work/software/zhixiaoji/miniapp/.trae/skills/pixso-to-miniprogram/SKILL.md) skill 流程

### Git 规范

- **每次修改必须提交**到本地仓库
- **必须从父目录操作**：`cd f:/work/software/zhixiaoji && git add miniapp/... && git commit`
- **禁止在 `miniapp/` 子目录内操作 git**
- **禁止擅自推送远程**：用户未主动要求，不得 push

### 开发规范

- **意图确认**：每次接到任务后先分析意图，歧义时反问用户，确认后执行
- **谨慎创建文件**：优先编辑已有文件
- **保持简洁**：仅做直接请求的变更，不做无关重构
- **语法检查**：每次改动完成后检查语法正确性
