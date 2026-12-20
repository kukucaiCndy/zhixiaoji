#!/bin/bash

# ============================================
# 知晓记 - 统一编译脚本
# 编译全部三个微服务
# ============================================

set -e

# 颜色定义
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m'

PROJECT_ROOT="$(cd "$(dirname "$0")/.." && pwd)"

SERVICES=(
    "auth-service"
    "core-service"
    "knowledge-service"
)

cd "$PROJECT_ROOT"

echo -e "${BLUE}========================================${NC}"
echo -e "${BLUE}  知晓记 - 项目编译${NC}"
echo -e "${BLUE}========================================${NC}"
echo ""

# 1. 安装依赖
echo -e "${BLUE}[1/3] 安装依赖...${NC}"
if pnpm install; then
    echo -e "${GREEN}依赖安装完成${NC}"
else
    echo -e "${RED}依赖安装失败${NC}"
    exit 1
fi
echo ""

# 2. 清理编译缓存
echo -e "${BLUE}[2/3] 清理编译缓存...${NC}"
find "$PROJECT_ROOT/apps" -name "tsconfig.tsbuildinfo" -delete 2>/dev/null
echo -e "${GREEN}编译缓存已清理${NC}"
echo ""

# 3. 编译各服务
echo -e "${BLUE}[3/3] 编译微服务...${NC}"
echo ""

BUILD_FAILED=0

for svc in "${SERVICES[@]}"; do
    echo -e "${BLUE}编译 ${svc}...${NC}"
    cd "$PROJECT_ROOT/apps/$svc"

    if npx tsc 2>&1; then
        if [ -f "dist/main.js" ]; then
            echo -e "${GREEN}  ${svc} 编译成功${NC}"
        else
            echo -e "${YELLOW}  ${svc} 编译完成，但未生成 dist/main.js${NC}"
        fi
    else
        echo -e "${RED}  ${svc} 编译失败${NC}"
        BUILD_FAILED=1
    fi
    echo ""
done

if [ $BUILD_FAILED -eq 0 ]; then
    echo -e "${GREEN}========================================${NC}"
    echo -e "${GREEN}  全部服务编译成功!${NC}"
    echo -e "${GREEN}========================================${NC}"
    exit 0
else
    echo -e "${RED}========================================${NC}"
    echo -e "${RED}  部分服务编译失败，请检查错误信息${NC}"
    echo -e "${RED}========================================${NC}"
    exit 1
fi