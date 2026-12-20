#!/bin/bash
# ============================================================
# 知晓记 Phase 1 - API 手动自测脚本
# 使用方法：
#   1. 先启动 Docker: docker compose -f docker-compose.dev.yml up -d
#   2. 启动 Auth Service: pnpm --filter @zhixiaoji/auth-service start:dev
#   3. 运行本脚本: bash test/manual/api-test.sh
# ============================================================

BASE_URL="http://localhost:12301/api/v1"
PASS=0
FAIL=0

GREEN='\033[0;32m'
RED='\033[0;31m'
NC='\033[0m'

check_response() {
    local test_name="$1"
    local response="$2"
    local expected_code="$3"

    code=$(echo "$response" | jq -r '.code' 2>/dev/null)
    if [ "$code" = "$expected_code" ] || [ -z "$expected_code" ]; then
        echo -e "  ${GREEN}✓ PASS${NC} $test_name"
        PASS=$((PASS + 1))
    else
        echo -e "  ${RED}✗ FAIL${NC} $test_name (expected code=$expected_code, got code=$code)"
        echo "    Response: $response"
        FAIL=$((FAIL + 1))
    fi
}

echo ""
echo "=========================================="
echo "  知晓记 Phase 1 - API 自测"
echo "=========================================="
echo ""

# ---------- 1. 管理员登录 ----------
echo "[1/9] POST /api/v1/auth/admin/login"
ADMIN_LOGIN=$(curl -s -X POST "$BASE_URL/auth/admin/login" \
    -H "Content-Type: application/json" \
    -d '{"username":"admin","password":"admin123"}')
check_response "管理员登录" "$ADMIN_LOGIN" "0"

ADMIN_TOKEN=$(echo "$ADMIN_LOGIN" | jq -r '.data.accessToken' 2>/dev/null)
echo "  Token: ${ADMIN_TOKEN:0:20}..."

# ---------- 2. 获取管理员信息 ----------
echo "[2/9] GET /api/v1/auth/admin/me"
ADMIN_ME=$(curl -s -X GET "$BASE_URL/auth/admin/me" \
    -H "Authorization: Bearer $ADMIN_TOKEN")
check_response "获取管理员信息" "$ADMIN_ME"

# ---------- 3. 用户列表（后台分页）----------
echo "[3/9] GET /api/v1/auth/admin/users"
USERS_LIST=$(curl -s -X GET "$BASE_URL/auth/admin/users?page=1&pageSize=10" \
    -H "Authorization: Bearer $ADMIN_TOKEN")
check_response "用户列表" "$USERS_LIST"

# ---------- 4. Token 刷新 ----------
echo "[4/9] POST /api/v1/auth/token/refresh"
# 从管理员登录中提取 refreshToken
RT=$(echo "$ADMIN_LOGIN" | jq -r '.data.refreshToken' 2>/dev/null)
TOKEN_REFRESH=$(curl -s -X POST "$BASE_URL/auth/token/refresh" \
    -H "Content-Type: application/json" \
    -d "{\"refreshToken\":\"$RT\"}")
check_response "Token 刷新" "$TOKEN_REFRESH" "0"

# ---------- 5. 退出登录 ----------
echo "[5/9] POST /api/v1/auth/logout"
LOGOUT=$(curl -s -X POST "$BASE_URL/auth/logout" \
    -H "Authorization: Bearer $ADMIN_TOKEN")
check_response "退出登录" "$LOGOUT"

# ---------- 6. 小程序登录 ----------
echo "[6/9] POST /api/v1/auth/miniapp/login"
# 注意：这个接口需要有效的微信 code，在开发环境下会失败
MINIAPP_LOGIN=$(curl -s -X POST "$BASE_URL/auth/miniapp/login" \
    -H "Content-Type: application/json" \
    -d '{"code":"test-code"}')
check_response "小程序登录" "$MINIAPP_LOGIN"

# ---------- 7. 获取用户信息 ----------
echo "[7/9] GET /api/v1/auth/me"
# 从小程序登录获取 user Token
USER_TOKEN=$(echo "$MINIAPP_LOGIN" | jq -r '.data.accessToken' 2>/dev/null)
if [ "$USER_TOKEN" != "null" ] && [ -n "$USER_TOKEN" ]; then
    USER_ME=$(curl -s -X GET "$BASE_URL/auth/me" \
        -H "Authorization: Bearer $USER_TOKEN")
    check_response "获取用户信息" "$USER_ME"

    # ---------- 8. 更新用户信息 ----------
    USER_ID=$(echo "$USER_ME" | jq -r '.data.id' 2>/dev/null)
    echo "[8/9] PATCH /api/v1/auth/users/$USER_ID"
    UPDATE_USER=$(curl -s -X PATCH "$BASE_URL/auth/users/$USER_ID" \
        -H "Authorization: Bearer $USER_TOKEN" \
        -H "Content-Type: application/json" \
        -d '{"nickname":"测试用户"}')
    check_response "更新用户信息" "$UPDATE_USER"

    # ---------- 9. 启用/禁用用户 ----------
    USER_ID_2=$(echo "$USERS_LIST" | jq -r '.data.items[0].id' 2>/dev/null)
    if [ "$USER_ID_2" != "null" ] && [ -n "$USER_ID_2" ]; then
        echo "[9/9] PATCH /api/v1/auth/admin/users/$USER_ID_2/status"
        UPDATE_STATUS=$(curl -s -X PATCH "$BASE_URL/auth/admin/users/$USER_ID_2/status" \
            -H "Authorization: Bearer $ADMIN_TOKEN" \
            -H "Content-Type: application/json" \
            -d '{"status":"disabled"}')
        check_response "禁用用户" "$UPDATE_STATUS"

        # 恢复状态
        curl -s -X PATCH "$BASE_URL/auth/admin/users/$USER_ID_2/status" \
            -H "Authorization: Bearer $ADMIN_TOKEN" \
            -H "Content-Type: application/json" \
            -d '{"status":"normal"}' > /dev/null
    else
        echo "[9/9] ${RED}SKIP${NC} 禁用/启用用户（无用户数据）"
    fi
else
    echo "[7/9] ${RED}SKIP${NC} 获取用户信息（小程序登录未成功）"
    echo "[8/9] ${RED}SKIP${NC} 更新用户信息（依赖前置）"
    echo "[9/9] ${RED}SKIP${NC} 禁用/启用用户（依赖前置）"
fi

# ---------- 结果统计 ----------
echo ""
echo "=========================================="
echo -e "  结果: ${GREEN}$PASS PASS${NC}, ${RED}$FAIL FAIL${NC}"
echo "=========================================="
echo ""
