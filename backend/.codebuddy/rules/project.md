# 项目说明

## ⚠️ GIT 提交规范（最高优先级）

**每次代码修改完成后，必须立即进行 git 本地提交。这是硬性要求，不得遗漏。**

### 提交格式

```
type(scope): description
```

| type | 说明 | 示例 |
|------|------|------|
| `feat` | 新功能 | `feat(knowledge): 添加 AI 大纲生成 SSE 流式接口` |
| `fix` | Bug 修复 | `fix(workflow): 修复 Coze SSE 事件跨 chunk 丢失 currentEvent` |
| `chore` | 构建/工具/依赖 | `chore: 更新 pnpm-lock.yaml` |
| `docs` | 文档变更 | `docs: 更新架构设计文档端口号` |
| `refactor` | 重构 | `refactor(workflow): 移除轮询，全部改用 SSE 流式` |
| `test` | 测试相关 | `test(coze-auth): 添加 JWT 签名单元测试` |
| `style` | 代码格式 | `style: 统一缩进为 2 空格` |

### scope 规范

scope 使用服务名或模块名：`auth`、`core`、`knowledge`、`workflow`、`sdk-web`、`sdk-wechat`、`shared`

### 提交前检查清单

- [ ] 代码已编译通过（`./scripts/service-manager.sh build <服务名>`）
- [ ] 无 linter 错误
- [ ] project.md 是否需要同步更新？（端口、API、里程碑变更时）
- [ ] 架构文档是否需要同步更新？

### 禁止事项

- ❌ **禁止累积多个不相关修改一次性提交** — 每个逻辑变更独立提交
- ❌ **禁止使用无意义的提交信息**（如 `update`、`fix bug`、`WIP`）
- ❌ **禁止擅自推送远程仓库** — 用户未要求时不得 `git push`
- ❌ **禁止遗漏提交** — 修改了代码就必须提交

---

## 项目性质

本项目（zhixiaoji/backend）是知晓记后端服务项目，采用 Monorepo 架构管理多个微服务。

> **技术细节、架构设计、SDK 规范、AI 集成方案等请查阅 [后端技术选型及架构设计文档](../doc/后端技术选型及架构设计文档.md)**

## 环境变量

| 变量 | 服务 | 默认值 | 说明 |
|------|------|--------|------|
| `INTERNAL_API_KEY` | all | `dev_internal_key_2024` | **统一**内部服务鉴权密钥（所有微服务使用同一个） |
| `KNOWLEDGE_SERVICE_PORT` | knowledge | `12303` | 知识管理服务端口 |
| `DB_HOST` | all | `localhost` | PostgreSQL 主机 |
| `KNOWLEDGE_DB_NAME` | knowledge | `knowledge_db` | 知识服务数据库名 |
| `STORAGE_TYPE` | knowledge | `local` | 存储类型: local/cloud |

## 知识体系状态控制规则

```
分类 (Category)     →  visible / hidden     ← 独立上下架
  └── 类目 (Subject)     →  draft / published    ← 独立上下架
       └── 章节 (Chapter)     →  无独立状态         ← 跟随父 Subject
            └── 小结 (Lesson)      →  无独立状态         ← 跟随父 Subject
```

- **只有 Category 和 Subject 具有独立的上下架状态控制**
- Chapter 和 Lesson **没有** status 字段，其可见性由所属 Subject 的 published/draft 状态决定
- 小程序端访问 Chapter/Lesson 时，需要向上级联检查 Subject 是否为 published 状态

## 技术栈概要

- **框架**: NestJS 10.x | **语言**: TypeScript 5.x | **包管理**: pnpm 8.x + Workspace
- **数据库**: PostgreSQL 15 | **缓存**: Redis 7 | **容器化**: Docker + Docker Compose
- **ORM**: TypeORM 0.3.x

## 项目结构

```
zhixiaoji/backend/
├── apps/
│   ├── auth-service/              # 认证授权服务 (端口: 12301)
│   ├── core-service/              # 核心业务服务 (端口: 12302)
│   └── knowledge-service/         # 知识管理服务 (端口: 12303)
├── packages/
│   ├── shared/                    # 共享代码
│   ├── api-sdk/                   # [已废弃]
│   ├── api-sdk-wechat/            # 微信小程序 SDK
│   └── api-sdk-web/               # Web 端 SDK
├── docker/                        # Docker 配置
├── scripts/                       # 项目管理脚本
├── doc/                           # 项目文档
├── logs/                          # 运行日志
├── docker-compose.yml             # 生产环境编排
├── docker-compose.dev.yml         # 开发环境编排
└── pnpm-workspace.yaml            # pnpm 工作区配置
```

## 服务端口

| 服务 | 端口 | 对外暴露 | 说明 |
|------|:----:|:----:|------|
| auth-service | 12301 | ✅ | 认证授权、Token 签发 |
| core-service | 12302 | ✅ | 核心业务 + 工作流代理 |
| knowledge-service | 12303 | ❌ | 知识体系 + 工作流引擎（内部） |
| PostgreSQL | 5432 | ❌ | 数据库 |
| Redis | 6379 | ❌ | 缓存 |

## 开发环境

### 启动基础设施

```bash
docker-compose -f docker-compose.dev.yml up -d   # 启动 PostgreSQL + Redis
pnpm install                                      # 安装依赖
```

### 服务管理（推荐 `service-manager.sh`）

```bash
./scripts/service-manager.sh start   [服务名|all]   # 启动
./scripts/service-manager.sh stop    [服务名|all]   # 停止
./scripts/service-manager.sh restart [服务名|all]   # 重启（仅重启，不编译！）
./scripts/service-manager.sh build   [服务名|all]   # 编译
./scripts/service-manager.sh status  [服务名|all]   # 状态
./scripts/service-manager.sh logs    服务名 [行数]   # 日志
```

> **重要**：修改代码后必须 `build` 再 `restart`，因为生产模式运行的是 `dist/` 下的编译产物。

### 根目录命令

```bash
pnpm run build    # 构建所有项目
pnpm run test     # 运行所有测试
pnpm run format   # 代码格式化
pnpm run lint     # 代码检查
```

### knowledge-service 种子数据 & 测试

```bash
cd apps/knowledge-service
pnpm seed:coze        # Coze 工作流种子数据
pnpm test:coze-auth   # 测试 Coze OAuth2 认证链路
```

## 项目开发里程碑

| 里程碑 | 状态 | 完成时间 | 说明 |
|--------|------|----------|------|
| 项目初始化 | ✅ 已完成 | 2026-04-29 | 项目结构搭建、配置初始化、开发规范制定 |
| Phase 1：认证授权服务 | ✅ 已完成 | 2026-05-25 | Auth Service + 项目基建 + API SDK |
| Phase 2：知识管理服务 | ✅ 已完成 | 2026-06-09 | 知识体系 + 工作流管理 + Coze OAuth2 + SSE 流式执行 |
| Phase 3：学习核心 | ⬜ 开发中 | - | 题库管理/学习记录/复习系统/每日挑战/学习路径/错题本/文件上传 |
| Phase 4：运营配置体系 | ⬜ 未开始 | - | 积分/文具/等级/成就/排行榜 |
| Phase 5：数据看板与后台运营 | ⬜ 未开始 | - | 数据看板/广告位/页面装饰/消息推送/日志审计 |
| 部署上线 | ⬜ 未开始 | - | 生产环境部署与上线 |

> 详细开发计划见 [`doc/项目开发计划.md`](../doc/项目开发计划.md)

---

## project.md 维护规范

> **本文档是项目的唯一真相源（Single Source of Truth）**。所有架构决策、服务端口、API 变更、里程碑状态等关键信息都在这里记录。

### 维护原则

1. **实时更新**：每次新增/修改服务端口、API 接口、里程碑状态后，**必须同步更新本文档**。
2. **端口一致性**：代码中的实际端口与文档中声明的端口必须一致。
3. **里程碑透明**：每个 Phase 完成后立即更新状态和完成时间。
4. **变更提交**：对本文档的修改必须随代码修改一起 `git commit`，不得遗漏。

### 同步检查清单

每次提代码前确认：

- [ ] 新增/修改的端口是否已更新？
- [ ] 里程碑状态是否需要更新？
- [ ] 架构文档 (`doc/后端技术选型及架构设计文档.md`) 是否需要同步更新？

---

## 强制要求

1. **上下文加载**：每次任务开始时必须先理解 `project.md` 中的规范。
2. **意图确认**：任务意图不明确时必须反问用户，确认后再执行。
3. **Agent 协同**：复杂任务使用 Agent 并行执行，提升效率。
4. **Git 本地提交**：**每次代码修改后必须提交到本地仓库**（见顶部 GIT 提交规范）。
5. **禁止擅自推送远程**：用户未主动要求，不得 `git push`。
6. **project.md 同步更新**：任何影响架构、端口、API 的修改，**必须同步更新本文档**。
7. **编译后重启**：修改代码后先 `build` 再 `restart`，否则代码不生效。

---

## BugPack 缺陷管理

服务地址：`http://<BUGPACK_HOST>:<PORT>` | 项目 ID：`<BUGPACK_PROJECT_ID>`

```bash
# 获取项目 BUG 列表
curl -s "http://<BUGPACK_HOST>:<PORT>/api/bugs?project_id=<BUGPACK_PROJECT_ID>"

# 获取单个 BUG 详情
curl -s "http://<BUGPACK_HOST>:<PORT>/api/bugs/{bug_id}"

# 更新 BUG 状态为 fixed
curl -s -X PATCH "http://<BUGPACK_HOST>:<PORT>/api/bugs/{bug_id}" \
  -H "Content-Type: application/json" \
  -d '{"status": "fixed"}'
```

| 状态 | 说明 | 使用场景 |
|------|------|----------|
| `pending` | 待处理 | 新提交的 BUG |
| `annotating` | 标注中 | 正在添加详细信息 |
| `generated` | 已生成修复方案 | AI 已生成修复建议 |
| `fixed` | 已修复 | 代码已修复，待验证 |
| `closed` | 已关闭 | 验证通过（仅 QA 操作） |

---

## DEBUG 规范

### BUG 处理流程

```
读取 BUG → 分析复现步骤 → 定位问题 → 修复代码 → 验证修复 → 更新状态
```

### 关键规则

- **全面阅读**：仔细阅读 BUG 的标题、描述和更新历史
- **只能更新为 `fixed`**：代码确实修复后才更新状态
- **禁止关闭 BUG**：只有 QA/测试人员可以关闭
- **禁止创建新 BUG**：不得通过 BugPack API 创建新条目
- **修复说明必须包含**：问题根因、修复方案、验证结果、相关文件路径
- **本地验证**：修复后必须在本地用 curl 或类似工具验证接口

---

## 核心原则

这是一个纯粹的后端项目：
- 如果后端 SDK 有问题，在后端修改。
- 如果前端调用不符合 SDK 文档规范，直接指出结论，不强改后端适配。
- 你只负责当前工作目录下的文件修改；不得修改上级工作目录下的其他文件夹内容。
