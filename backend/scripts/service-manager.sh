#!/bin/bash

# ============================================
# 知晓记 - 统一服务管理脚本
# 管理全部三个微服务：auth-service / core-service / knowledge-service
# ============================================

set -e

# 颜色定义
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m'

PROJECT_ROOT="$(cd "$(dirname "$0")/.." && pwd)"
LOG_DIR="$PROJECT_ROOT/logs"

# ============================================
# 日志保留天数配置
# ============================================
LOG_RETENTION_DAYS=15
DEBUG_LOG_RETENTION_DAYS=1

# 检测是否为 Debug 模式（通过命令行参数 --debug）
DEBUG_MODE=false
SERVICES_TO_MANAGE=""
COMMAND=""
ARGS=()

for arg in "$@"; do
    if [ "$arg" = "--debug" ]; then
        DEBUG_MODE=true
    elif [ -z "$COMMAND" ]; then
        COMMAND="$arg"
    elif [ -z "$SERVICES_TO_MANAGE" ]; then
        SERVICES_TO_MANAGE="$arg"
    else
        ARGS+=("$arg")
    fi
done

# ============================================
# 服务配置
# ============================================
declare -A SERVICE_NAMES
declare -A SERVICE_PORTS
declare -A SERVICE_DIRS
declare -A SERVICE_HEALTH_METHOD
declare -A SERVICE_HEALTH_URL
declare -A SERVICE_HEALTH_BODY
declare -A SERVICE_HEALTH_OK_CODES

SERVICE_NAMES=(
    ["auth-service"]="auth-service"
    ["core-service"]="core-service"
    ["knowledge-service"]="knowledge-service"
)

SERVICE_PORTS=(
    ["auth-service"]="12301"
    ["core-service"]="12302"
    ["knowledge-service"]="12303"
)

SERVICE_DIRS=(
    ["auth-service"]="$PROJECT_ROOT/apps/auth-service"
    ["core-service"]="$PROJECT_ROOT/apps/core-service"
    ["knowledge-service"]="$PROJECT_ROOT/apps/knowledge-service"
)

# Health check 配置
SERVICE_HEALTH_METHOD=(
    ["auth-service"]="POST"
    ["core-service"]="GET"
    ["knowledge-service"]="GET"
)

SERVICE_HEALTH_URL=(
    ["auth-service"]="http://localhost:12301/api/v1/auth/admin/login"
    ["core-service"]="http://localhost:12302/api/v1/health"
    ["knowledge-service"]="http://localhost:12303/"
)

SERVICE_HEALTH_BODY=(
    ["auth-service"]='{"username":"__health__","password":"__health__"}'
    ["core-service"]=""
    ["knowledge-service"]=""
)

SERVICE_HEALTH_OK_CODES=(
    ["auth-service"]="200 401"
    ["core-service"]="200"
    ["knowledge-service"]="200 404"
)

ALL_SERVICES="auth-service core-service knowledge-service"

# ============================================
# 工具函数
# ============================================

get_pid_file() { echo "/tmp/$(basename "$0" .sh)-$1.pid"; }
get_log_file() { echo "$LOG_DIR/$1.log"; }

check_running() {
    local svc="$1"
    local port="${SERVICE_PORTS[$svc]}"
    local pid_file="$(get_pid_file "$svc")"

    if [ -f "$pid_file" ]; then
        local pid="$(cat "$pid_file")"
        if ps -p "$pid" > /dev/null 2>&1; then
            return 0
        fi
    fi

    local pid="$(ss -tlnp 2>/dev/null | grep ":$port " | sed -n 's/.*pid=\([0-9]*\).*/\1/p' | head -1)"
    if [ -n "$pid" ] && ps -p "$pid" > /dev/null 2>&1; then
        echo "$pid" > "$pid_file"
        return 0
    fi

    return 1
}

get_pid() {
    local svc="$1"
    local pid_file="$(get_pid_file "$svc")"
    local port="${SERVICE_PORTS[$svc]}"

    if [ -f "$pid_file" ]; then
        local pid="$(cat "$pid_file")"
        if ps -p "$pid" > /dev/null 2>&1; then
            echo "$pid"
            return
        fi
    fi

    ss -tlnp 2>/dev/null | grep ":$port " | sed -n 's/.*pid=\([0-9]*\).*/\1/p' | head -1
}

# 获取当前日志保留天数
get_log_retention() {
    if [ "$DEBUG_MODE" = true ]; then
        echo "$DEBUG_LOG_RETENTION_DAYS"
    else
        echo "$LOG_RETENTION_DAYS"
    fi
}

# 清理过期日志
cleanup_logs() {
    local retention="$(get_log_retention)"
    if [ -d "$LOG_DIR" ]; then
        find "$LOG_DIR" -name "*.log" -type f -mtime "+${retention}" -delete 2>/dev/null || true
    fi
}

# 获取健康检查 HTTP 状态码
get_health_status() {
    local svc="$1"
    local url="${SERVICE_HEALTH_URL[$svc]}"
    local method="${SERVICE_HEALTH_METHOD[$svc]}"
    local body="${SERVICE_HEALTH_BODY[$svc]}"

    if [ "$method" = "POST" ] && [ -n "$body" ]; then
        curl -s -o /dev/null -w "%{http_code}" -X POST "$url" \
            -H "Content-Type: application/json" -d "$body" \
            --connect-timeout 3 --max-time 5 2>/dev/null
    else
        curl -s -o /dev/null -w "%{http_code}" -X GET "$url" \
            --connect-timeout 3 --max-time 5 2>/dev/null
    fi
}

# 判断 HTTP 状态码是否在允许范围内
is_healthy_code() {
    local svc="$1"
    local code="$2"
    local ok_codes="${SERVICE_HEALTH_OK_CODES[$svc]}"

    for ok in $ok_codes; do
        if [ "$code" = "$ok" ]; then
            return 0
        fi
    done
    return 1
}

# ============================================
# 日志清理（在每次操作前执行）
# ============================================

log_cleanup() {
    local retention="$(get_log_retention)"
    local mode_label="普通模式"

    if [ "$DEBUG_MODE" = true ]; then
        mode_label="Debug 模式"
    fi

    if [ -d "$LOG_DIR" ]; then
        local deleted=$(find "$LOG_DIR" -name "*.log" -type f -mtime "+${retention}" -delete -print 2>/dev/null | wc -l)
        if [ "$deleted" -gt 0 ]; then
            echo -e "${YELLOW}[${mode_label}] 已清理 ${deleted} 个过期日志文件（保留 ${retention} 天）${NC}"
        fi
    fi
}

# ============================================
# build - 编译服务
# ============================================

build_service() {
    local svc="$1"
    local dir="${SERVICE_DIRS[$svc]}"
    local display="${SERVICE_NAMES[$svc]}"

    echo -e "${BLUE}编译 ${display}...${NC}"

    cd "$dir" || return 1
    rm -f tsconfig.tsbuildinfo

    if npx tsc 2>&1; then
        if [ -f "dist/main.js" ]; then
            echo -e "${GREEN}  ${display} 编译成功${NC}"
        else
            echo -e "${YELLOW}  ${display} 编译完成，但未生成 dist/main.js${NC}"
        fi
    else
        echo -e "${RED}  ${display} 编译失败${NC}"
        return 1
    fi
}

# ============================================
# start - 启动服务
# ============================================

start_one() {
    local svc="$1"
    local port="${SERVICE_PORTS[$svc]}"
    local dir="${SERVICE_DIRS[$svc]}"
    local display="${SERVICE_NAMES[$svc]}"
    local log_file="$(get_log_file "$svc")"
    local pid_file="$(get_pid_file "$svc")"

    echo -e "${BLUE}启动 ${display}...${NC}"

    # 检查是否已运行
    if check_running "$svc"; then
        echo -e "${YELLOW}  ${display} 已在运行中 (PID: $(get_pid "$svc"), 端口: ${port})${NC}"
        return 0
    fi

    # 确保日志目录存在
    mkdir -p "$LOG_DIR"

    # 清理旧日志
    log_cleanup

    # 检查是否需要编译
    if [ ! -d "$dir/dist" ] || [ "$dir/src" -nt "$dir/dist" ]; then
        echo -e "${YELLOW}  检测到源代码有更新，正在编译...${NC}"
        if ! build_service "$svc"; then
            echo -e "${RED}  ${display} 编译失败，终止启动${NC}"
            return 1
        fi
    fi

    # 启动服务
    cd "$dir" || return 1
    nohup node dist/main.js >> "$log_file" 2>&1 &
    local pid=$!
    echo "$pid" > "$pid_file"

    # 等待启动
    sleep 3

    if check_running "$svc"; then
        local actual_pid="$(get_pid "$svc")"
        local http_code="$(get_health_status "$svc")"

        echo -e "${GREEN}  ${display} 启动成功${NC}"
        echo -e "${GREEN}    PID: ${actual_pid}${NC}"
        echo -e "${GREEN}    端口: ${port}${NC}"
        echo -e "${GREEN}    日志: ${log_file}${NC}"

        if [ -n "$http_code" ] && is_healthy_code "$svc" "$http_code"; then
            echo -e "${GREEN}    健康检查: HTTP ${http_code}${NC}"
        elif [ -n "$http_code" ]; then
            echo -e "${YELLOW}    健康检查: HTTP ${http_code}（可能需要更多启动时间）${NC}"
        else
            echo -e "${YELLOW}    健康检查: 无响应${NC}"
        fi
    else
        echo -e "${RED}  ${display} 启动失败，请查看日志: ${log_file}${NC}"
        return 1
    fi
}

# ============================================
# stop - 停止服务
# ============================================

stop_one() {
    local svc="$1"
    local display="${SERVICE_NAMES[$svc]}"
    local pid_file="$(get_pid_file "$svc")"

    echo -e "${BLUE}停止 ${display}...${NC}"

    if ! check_running "$svc"; then
        echo -e "${YELLOW}  ${display} 未运行${NC}"
        rm -f "$pid_file"
        return 0
    fi

    local pid="$(get_pid "$svc")"

    kill "$pid" 2>/dev/null || true

    for i in $(seq 1 10); do
        if ! ps -p "$pid" > /dev/null 2>&1; then
            break
        fi
        sleep 0.5
    done

    if ps -p "$pid" > /dev/null 2>&1; then
        echo -e "${YELLOW}  正在强制停止...${NC}"
        kill -9 "$pid" 2>/dev/null || true
        sleep 0.5
    fi

    rm -f "$pid_file"
    echo -e "${GREEN}  ${display} 已停止${NC}"
}

# ============================================
# restart - 重启服务
# ============================================

restart_one() {
    local svc="$1"
    local display="${SERVICE_NAMES[$svc]}"

    echo -e "${BLUE}重启 ${display}...${NC}"
    stop_one "$svc"
    sleep 1
    start_one "$svc"
}

# ============================================
# status - 查看状态
# ============================================

status_one() {
    local svc="$1"
    local port="${SERVICE_PORTS[$svc]}"
    local display="${SERVICE_NAMES[$svc]}"
    local log_file="$(get_log_file "$svc")"

    echo -e "${BLUE}── ${display} ──${NC}"

    if check_running "$svc"; then
        local pid="$(get_pid "$svc")"

        echo -e "${GREEN}  状态:   运行中${NC}"
        echo -e "${GREEN}  PID:    ${pid}${NC}"
        echo -e "${GREEN}  端口:   ${port}${NC}"
        echo -e "${GREEN}  日志:   ${log_file}${NC}"

        local start_time="$(ps -o lstart= -p "$pid" 2>/dev/null)"
        if [ -n "$start_time" ]; then
            echo -e "${GREEN}  启动时间: ${start_time}${NC}"
        fi

        local http_code="$(get_health_status "$svc")"
        if [ -n "$http_code" ] && is_healthy_code "$svc" "$http_code"; then
            echo -e "${GREEN}  健康检查: HTTP ${http_code} ✅${NC}"
        elif [ -n "$http_code" ]; then
            echo -e "${YELLOW}  健康检查: HTTP ${http_code} ⚠️${NC}"
        else
            echo -e "${YELLOW}  健康检查: 无响应 ⚠️${NC}"
        fi
    else
        echo -e "${RED}  状态:   未运行${NC}"
    fi
    echo ""
}

status_all() {
    echo -e "${BLUE}========================================${NC}"
    echo -e "${BLUE}  知晓记 - 服务状态${NC}"

    if [ "$DEBUG_MODE" = true ]; then
        echo -e "${YELLOW}  [Debug 模式] 日志保留: ${DEBUG_LOG_RETENTION_DAYS} 天${NC}"
    fi

    echo -e "${BLUE}========================================${NC}"
    echo ""

    for svc in $ALL_SERVICES; do
        status_one "$svc"
    done
}

# ============================================
# logs - 查看日志
# ============================================

view_logs() {
    local svc="$1"
    local lines="${2:-50}"
    local display="${SERVICE_NAMES[$svc]}"
    local log_file="$(get_log_file "$svc")"

    if [ ! -f "$log_file" ]; then
        echo -e "${YELLOW}日志文件不存在: ${log_file}${NC}"
        return 1
    fi

    echo -e "${BLUE}${display} 日志 (最后 ${lines} 行):${NC}"
    echo "========================================"
    tail -n "$lines" "$log_file"
}

# ============================================
# 用法说明
# ============================================

show_help() {
    echo -e "${BLUE}知晓记 - 统一服务管理脚本${NC}"
    echo ""
    echo "用法: $0 <命令> [服务] [选项]"
    echo ""
    echo -e "${BLUE}命令:${NC}"
    echo "  start     启动服务"
    echo "  stop      停止服务"
    echo "  restart   重启服务"
    echo "  status    查看服务状态"
    echo "  logs      查看服务日志"
    echo "  build     编译服务"
    echo "  help      显示帮助信息"
    echo ""
    echo -e "${BLUE}服务:${NC}"
    echo "  auth-service       认证授权服务 (端口 12301)"
echo "  core-service       核心业务服务 (端口 12302)"
echo "  knowledge-service  知识管理服务 (端口 12303)"
    echo "  all                全部服务 (默认)"
    echo ""
    echo -e "${BLUE}选项:${NC}"
    echo "  --debug            Debug 模式（日志保留 1 天，默认 15 天）"
    echo ""
    echo -e "${BLUE}示例:${NC}"
    echo "  $0 start                         # 启动全部服务"
    echo "  $0 start auth-service            # 仅启动 auth-service"
    echo "  $0 start all                     # 启动全部服务"
    echo "  $0 start all --debug             # Debug 模式启动全部服务"
    echo "  $0 stop                          # 停止全部服务"
    echo "  $0 restart                       # 重启全部服务"
    echo "  $0 status                        # 查看全部服务状态"
    echo "  $0 logs auth-service             # 查看 auth-service 日志"
    echo "  $0 logs auth-service 100         # 查看最后 100 行日志"
    echo "  $0 build                         # 编译全部服务"
    echo ""
    echo -e "${BLUE}日志:${NC}"
    echo "  日志目录: ${LOG_DIR}/"
    echo "  默认保留: ${LOG_RETENTION_DAYS} 天"
    echo "  Debug 模式: ${DEBUG_LOG_RETENTION_DAYS} 天"
    echo ""
}

# ============================================
# 主程序
# ============================================

COMMAND="${COMMAND:-help}"

# 处理不带服务参数的简写
if [ -z "$SERVICES_TO_MANAGE" ] || [ "$SERVICES_TO_MANAGE" = "--debug" ]; then
    case "$COMMAND" in
        start|stop|restart|status|build)
            SERVICES_TO_MANAGE="all"
            ;;
        logs)
            echo -e "${RED}错误: logs 命令需要指定服务名${NC}"
            echo "用法: $0 logs <服务名> [行数]"
            exit 1
            ;;
    esac
fi

# 执行日志清理（start 命令在启动时会清理，这里作全局兜底）
log_cleanup

case "$COMMAND" in
    start)
        if [ "$SERVICES_TO_MANAGE" = "all" ]; then
            for svc in $ALL_SERVICES; do
                start_one "$svc" || true
            done

            echo ""
            echo -e "${GREEN}========================================${NC}"
            echo -e "${GREEN}  启动完成${NC}"
            echo -e "${GREEN}========================================${NC}"
            echo ""
            status_all
        else
            start_one "$SERVICES_TO_MANAGE"
        fi
        ;;

    stop)
        if [ "$SERVICES_TO_MANAGE" = "all" ]; then
            for svc in $ALL_SERVICES; do
                stop_one "$svc" || true
            done
        else
            stop_one "$SERVICES_TO_MANAGE"
        fi
        ;;

    restart)
        if [ "$SERVICES_TO_MANAGE" = "all" ]; then
            for svc in $ALL_SERVICES; do
                restart_one "$svc" || true
            done

            echo ""
            status_all
        else
            restart_one "$SERVICES_TO_MANAGE"
        fi
        ;;

    status)
        if [ "$SERVICES_TO_MANAGE" = "all" ]; then
            status_all
        else
            status_one "$SERVICES_TO_MANAGE"
        fi
        ;;

    logs)
        LINES_VAL=50
        if [ "${#ARGS[@]}" -gt 0 ]; then
            LINES_VAL="${ARGS[0]}"
        fi
        view_logs "$SERVICES_TO_MANAGE" "$LINES_VAL"
        ;;

    build)
        if [ "$SERVICES_TO_MANAGE" = "all" ]; then
            echo -e "${BLUE}编译全部服务...${NC}"
            echo ""

            failed=0
            for svc in $ALL_SERVICES; do
                if ! build_service "$svc"; then
                    failed=1
                fi
            done

            if [ $failed -eq 0 ]; then
                echo ""
                echo -e "${GREEN}全部服务编译成功${NC}"
            else
                echo ""
                echo -e "${RED}部分服务编译失败${NC}"
                exit 1
            fi
        else
            build_service "$SERVICES_TO_MANAGE"
        fi
        ;;

    help|--help|-h)
        show_help
        ;;

    *)
        echo -e "${RED}未知命令: ${COMMAND}${NC}"
        echo ""
        show_help
        exit 1
        ;;
esac