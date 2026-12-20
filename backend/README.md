# zhixiaoji-backend

## 项目简介

本项目是 `zhixiaoji` 的后端服务项目，采用 **Monorepo** 架构管理多个微服务。

- **框架**: NestJS 10.x | **语言**: TypeScript 5.x | **包管理**: pnpm 8.x + Workspace
- **数据库**: PostgreSQL 15 | **ORM**: TypeORM 0.3.x
- **缓存**: Redis 7 | **容器化**: Docker + Docker Compose

## 当前目录结构

```
zhixiaoji/backend/
├── .trae/
│   └── rules/
│       └── project.md          # 项目开发规范（唯一真相源）
├── apps/
│   ├── auth-service/           # 认证授权服务 (端口: 12301)
│   ├── core-service/           # 核心业务服务 (端口: 12302)
│   └── knowledge-service/      # 知识管理服务 (端口: 12303)
├── packages/
│   ├── shared/                 # 共享代码
│   ├── api-sdk/                # [已废弃]
│   ├── api-sdk-wechat/         # 微信小程序 SDK
│   └── api-sdk-web/            # Web 端 SDK
├── doc/                        # 项目文档
├── scripts/                    # 项目管理脚本
├── docker/                     # Docker 配置
├── README.md                   # 本文件
└── ...
```

## 项目阶段

| 里程碑 | 状态 | 说明 |
|--------|------|------|
| 项目初始化 | ✅ 已完成 | 项目结构搭建、配置初始化、开发规范制定 |
| Phase 1：认证授权服务 | ✅ 已完成 | Auth Service + 项目基建 + API SDK |
| Phase 2：知识管理服务 | 🔄 进行中 | 知识体系四层结构(Category→Subject→Chapter→Lesson) + 工作流管理 + Coze OAuth2 + SSE 流式执行 |
| Phase 3：学习行为与笔记 | ⬜ 未开始 | 笔记(含AI审核)/学习记录/复习系统/文件上传 |
| Phase 4：运营配置体系 | ⬜ 未开始 | 积分/文具/等级/成就/排行榜 |
| Phase 5：数据看板与后台运营 | ⬜ 未开始 | 数据看板/广告位/页面装饰/消息推送/日志审计 |

## 知识体系分层

```
分类 (Category)     →  visible/hidden 状态控制
  └── 类目 (Subject)     →  draft/published 状态控制
       └── 章节 (Chapter)     →  无独立状态，跟随父 Subject
            └── 小结 (Lesson)      →  无独立状态，跟随父 Subject
```

- 只有 **Category** 和 **Subject** 具有独立的上下架状态
- Chapter 和 Lesson 的可见性跟随上级 Subject 的 published/draft 状态

## 开发规范

- 开发规范详见 `.trae/rules/project.md`
- 所有 API 接口需通过 `x-internal-key` 头进行内部服务鉴权
- 修改代码后必须 `build` 再 `restart`，否则代码不生效
