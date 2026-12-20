# 项目运行环境与远程操作指南

## 远程服务器信息

| 项目 | 值 |
|------|-----|
| 服务器 IP | <SERVER_IP> |
| 项目路径 | /path/to/zhixiaoji/backend |
| Node.js | v24.13.0 |
| pnpm | 11.0.8 |

## SSH 免密登录

已配置 SSH 免密登录。

本地 MSYS bash 会吞掉 ssh 输出，用 env -i 绕过：

    env -i PATH="/c/Program Files/nodejs:/usr/bin:/bin" HOME="$HOME" ssh -o LogLevel=ERROR <user>@<SERVER_IP> 'command'

## 代码同步

    cd <LOCAL_BACKEND_DIR>
    rsync -avz --delete --exclude=node_modules --exclude=dist --exclude=.git --exclude=logs --exclude=uploads --exclude=html-pages --exclude=*.pem --exclude=.env -e ssh ./ <user>@<SERVER_IP>:/path/to/zhixiaoji/backend/

.env 不同步，远程单独维护。

## 编译流程

### 依赖安装

    ssh <user>@<SERVER_IP> 'cd /path/to/zhixiaoji/backend && pnpm install --no-frozen-lockfile'

### 编译所有包

    ssh <user>@<SERVER_IP> 'cd /path/to/zhixiaoji/backend && pnpm -r run build'

编译顺序（pnpm 自动拓扑排序）：
1. packages/shared -> dist/
2. packages/api-sdk-core -> dist/
3. packages/api-sdk, api-sdk-web, api-sdk-wechat -> dist/
4. apps/auth-service, core-service, knowledge-service -> dist/

### 编译注意事项

- shared 必须先编译：apps 通过 node_modules 引用 dist/index.js，不能引用 src/（TS6059 rootDir 错误）
- api-sdk-core 必须先编译：SDK 包通过 node_modules 引用其 dist/
- tsconfig.base.json 不含 paths 映射：workspace 包通过 pnpm 符号链接解析

## 启动服务

PostgreSQL: 127.0.0.1:5432 (用户名/密码见 .env)
Redis: 127.0.0.1:6379
数据库已创建: auth_db, core_db, knowledge_db

### 启动微服务

    ssh <user>@<SERVER_IP> 'cd /path/to/zhixiaoji/backend && setsid nohup node apps/auth-service/dist/main.js > logs/auth-service.log 2>&1 < /dev/null & setsid nohup node apps/core-service/dist/main.js > logs/core-service.log 2>&1 < /dev/null & setsid nohup node apps/knowledge-service/dist/main.js > logs/knowledge-service.log 2>&1 < /dev/null &'

关键：必须用 setsid nohup ... < /dev/null & 组合，否则 SSH 断开后进程被杀。

### 验证服务

    ssh <user>@<SERVER_IP> 'ss -tlnp | grep -E "1230[1-3]"'
    ssh <user>@<SERVER_IP> 'curl -s http://localhost:12301/api/v1/health'
    ssh <user>@<SERVER_IP> 'curl -s http://localhost:12302/api/v1/health'
    ssh <user>@<SERVER_IP> 'curl -s http://localhost:12303/api/v1/health'

### 停止服务

    ssh <user>@<SERVER_IP> 'pkill -f "node apps/.*-service/dist/main.js"'

## 服务端口与依赖

| 服务 | 端口 | 数据库 | 依赖 |
|------|------|--------|------|
| auth-service | 12301 | auth_db | PostgreSQL, JWT_SECRET |
| core-service | 12302 | core_db | PostgreSQL, JWT_SECRET, auth-service |
| knowledge-service | 12303 | knowledge_db | PostgreSQL, INTERNAL_API_KEY |

### 必需环境变量

各服务 .env 文件位于 apps/<service>/.env：

    DB_HOST=localhost
    DB_PORT=5432
    DB_USERNAME=postgres
    DB_PASSWORD=postgres
    JWT_SECRET=<your-secret>
    JWT_EXPIRES_IN=7200s
    JWT_REFRESH_EXPIRES_IN=30d
    INTERNAL_API_KEY=<your-internal-key>
    AUTH_SERVICE_URL=http://localhost:12301
    BASE_URL=http://localhost:12302

## 日志查看

    ssh <user>@<SERVER_IP> 'tail -f /path/to/zhixiaoji/backend/logs/auth-service.log'
    ssh <user>@<SERVER_IP> 'tail -f /path/to/zhixiaoji/backend/logs/core-service.log'
    ssh <user>@<SERVER_IP> 'tail -f /path/to/zhixiaoji/backend/logs/knowledge-service.log'

## 完整操作流程（代码修改后）

    # 1. 同步代码
    cd <LOCAL_BACKEND_DIR>
    rsync -avz --delete --exclude=node_modules --exclude=dist --exclude=.git --exclude=logs --exclude=uploads --exclude=html-pages --exclude=*.pem --exclude=.env -e ssh ./ <user>@<SERVER_IP>:/path/to/zhixiaoji/backend/

    # 2. 安装依赖
    env -i PATH="/c/Program Files/nodejs:/usr/bin:/bin" HOME="$HOME" ssh -o LogLevel=ERROR <user>@<SERVER_IP> 'cd /path/to/zhixiaoji/backend && pnpm install --no-frozen-lockfile'

    # 3. 编译
    env -i PATH="/c/Program Files/nodejs:/usr/bin:/bin" HOME="$HOME" ssh -o LogLevel=ERROR <user>@<SERVER_IP> 'cd /path/to/zhixiaoji/backend && pnpm -r run build'

    # 4. 停止旧服务
    env -i PATH="/c/Program Files/nodejs:/usr/bin:/bin" HOME="$HOME" ssh -o LogLevel=ERROR <user>@<SERVER_IP> 'pkill -f "node apps/.*-service/dist/main.js" 2>/dev/null; sleep 1'

    # 5. 启动新服务
    env -i PATH="/c/Program Files/nodejs:/usr/bin:/bin" HOME="$HOME" ssh -o LogLevel=ERROR <user>@<SERVER_IP> 'cd /path/to/zhixiaoji/backend && setsid nohup node apps/auth-service/dist/main.js > logs/auth-service.log 2>&1 < /dev/null & setsid nohup node apps/core-service/dist/main.js > logs/core-service.log 2>&1 < /dev/null & setsid nohup node apps/knowledge-service/dist/main.js > logs/knowledge-service.log 2>&1 < /dev/null &'

    # 6. 验证
    sleep 3
    env -i PATH="/c/Program Files/nodejs:/usr/bin:/bin" HOME="$HOME" ssh -o LogLevel=ERROR <user>@<SERVER_IP> 'curl -s http://localhost:12301/api/v1/health; echo; curl -s http://localhost:12302/api/v1/health; echo; curl -s http://localhost:12303/api/v1/health'
