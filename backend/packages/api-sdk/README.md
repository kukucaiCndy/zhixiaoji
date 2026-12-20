# @zhixiaoji/api-sdk

知晓记后端 API SDK - 为微信小程序和 Vue3 应用提供类型安全的 API 客户端

## 特性

- ✅ **多端适配**：支持微信小程序（原生）和 Vue3（Pinia/Vuex/localStorage）
- ✅ **类型安全**：完整的 TypeScript 类型定义
- ✅ **自动 Token 管理**：登录、刷新、登出自动处理
- ✅ **请求适配器**：支持自定义 HTTP 请求方式
- ✅ **存储适配器**：支持多种存储方案

## 安装

```bash
pnpm add @zhixiaoji/api-sdk
```

## 快速开始

### 微信小程序（原生）

```typescript
import { createWechatApiClient } from '@zhixiaoji/api-sdk';

// 创建小程序专用客户端
const apiClient = createWechatApiClient({
  baseURL: 'https://api.zhixiaoji.com/api/v1',
  timeout: 60000, // 请求超时时间（毫秒）
  onAuthError: () => {
    // Token 失效时自动跳转登录页
    wx.reLaunch({ url: '/pages/login/login' });
  },
});

// 小程序登录
async function login() {
  const { code } = await wx.login();
  
  const result = await apiClient.auth.miniappLogin({ code });
  
  if (result.code === 0) {
    const { accessToken, refreshToken, user } = result.data;
    console.log('登录成功:', user);
    
    // 跳转到首页
    wx.reLaunch({ url: '/pages/index/index' });
  }
}

// 获取用户信息
async function getUserProfile() {
  const result = await apiClient.auth.getProfile();
  if (result.code === 0) {
    console.log('用户信息:', result.data);
  }
}

// 修改用户信息
async function updateProfile() {
  await apiClient.auth.updateProfile('user-id', {
    nickname: '新昵称',
    avatarUrl: '新头像 URL',
  });
}

// 登出
async function logout() {
  await apiClient.auth.logout();
  apiClient.clearToken();
  wx.reLaunch({ url: '/pages/login/login' });
}
```

### Vue3 应用

#### 方式 1：使用 localStorage（推荐简单场景）

```typescript
import { createVue3ApiClient } from '@zhixiaoji/api-sdk';

const apiClient = createVue3ApiClient({
  baseURL: '/api/v1',
  storage: 'localStorage', // 默认值
  onAuthError: () => {
    // 跳转到登录页
    router.push('/login');
  },
});

// 使用示例
await apiClient.auth.adminLogin({
  username: 'admin',
  password: 'password',
});
```

#### 方式 2：集成 Pinia

```typescript
// store/auth.ts
import { defineStore } from 'pinia';

export const useAuthStore = defineStore('auth', {
  state: () => ({
    accessToken: '',
    refreshToken: '',
  }),
  actions: {
    setToken({ key, value }: { key: string; value: string }) {
      (this as any)[key] = value;
    },
    clearToken({ key }: { key: string }) {
      (this as any)[key] = '';
    },
  },
});

// main.ts
import { createApp } from 'vue';
import { createPinia } from 'pinia';
import { createVue3ApiClient } from '@zhixiaoji/api-sdk';
import App from './App.vue';
import router from './router';

const app = createApp(App);
const pinia = createPinia();
const authStore = useAuthStore(pinia);

// 创建 API 客户端（使用 Pinia 存储 Token）
const apiClient = createVue3ApiClient({
  baseURL: '/api/v1',
  storage: 'pinia',
  store: authStore,
  onAuthError: () => {
    authStore.clearToken({ key: 'accessToken' });
    router.push('/login');
  },
});

// 在组件中使用
// components/Login.vue
<script setup lang="ts">
import { ref } from 'vue';
import { apiClient } from '@/main'; // 导入已配置的客户端

const username = ref('');
const password = ref('');

async function handleLogin() {
  const result = await apiClient.auth.adminLogin({
    username: username.value,
    password: password.value,
  });
  
  if (result.code === 0) {
    const { accessToken, refreshToken } = result.data;
    // Token 已自动存储到 Pinia
    router.push('/dashboard');
  }
}
</script>
```

#### 方式 3：集成 Vuex

```typescript
// store/auth.ts
export default {
  state: {
    accessToken: '',
  },
  mutations: {
    SET_TOKEN(state, { key, value }) {
      (state as any)[key] = value;
    },
    CLEAR_TOKEN(state, { key }) {
      (state as any)[key] = '';
    },
  },
};

// main.ts
import { createVue3ApiClient } from '@zhixiaoji/api-sdk';
import store from './store';

const apiClient = createVue3ApiClient({
  baseURL: '/api/v1',
  storage: 'vuex',
  store,
  onAuthError: () => {
    store.commit('CLEAR_TOKEN', { key: 'accessToken' });
    router.push('/login');
  },
});
```

### 通用 API（浏览器环境）

```typescript
import { createApiClient } from '@zhixiaoji/api-sdk';

const apiClient = createApiClient({
  baseURL: 'http://localhost:3001/api/v1',
  onAuthError: () => {
    console.log('认证失败，请重新登录');
  },
});
```

## API 文档

### 认证相关 API

#### 1. 小程序登录

```typescript
apiClient.auth.miniappLogin({ code: string })
```

**请求参数：**
- `code`: 微信小程序登录凭证 code

**返回数据：**
```typescript
{
  accessToken: string;       // 访问令牌
  refreshToken: string;      // 刷新令牌
  expiresIn: number;         // 过期时间（秒）
  user: {
    id: string;
    nickname: string | null;
    avatarUrl: string | null;
  }
}
```

#### 2. 管理后台登录

```typescript
apiClient.auth.adminLogin({ username: string, password: string })
```

**请求参数：**
- `username`: 管理员用户名
- `password`: 管理员密码

**返回数据：**
```typescript
{
  accessToken: string;
  refreshToken: string;
  expiresIn: number;
  admin: {
    id: string;
    username: string;
    role: string;
    createdAt: string;
  }
}
```

#### 3. 刷新 Token

```typescript
apiClient.auth.refreshToken({ refreshToken: string })
```

**请求参数：**
- `refreshToken`: 刷新令牌

**返回数据：**
```typescript
{
  accessToken: string;
  refreshToken: string;
  expiresIn: number;
}
```

#### 4. 登出

```typescript
apiClient.auth.logout()
```

#### 5. 获取当前用户信息

```typescript
apiClient.auth.getProfile()
```

**返回数据：**
```typescript
{
  id: string;
  nickname: string | null;
  avatarUrl: string | null;
  level: number;           // 用户等级
  points: number;          // 积分
  learnedCards: number;    // 已学卡片数
  createdAt: string;       // ISO 8601 格式
  lastActiveAt: string | null;
}
```

#### 6. 修改用户信息

```typescript
apiClient.auth.updateProfile(userId: string, {
  nickname?: string,
  avatarUrl?: string
})
```

#### 7. 获取管理员信息

```typescript
apiClient.auth.getAdminProfile()
```

### 用户管理 API（管理后台）

#### 8. 获取用户列表

```typescript
apiClient.auth.getUsers(params?: AdminUserQueryParams)
```

**查询参数：**
```typescript
interface AdminUserQueryParams {
  page?: number;                      // 页码，默认 1
  pageSize?: number;                  // 每页数量，默认 20，最大 100
  keyword?: string;                   // 搜索关键词（昵称/ID）
  status?: 'normal' | 'disabled';     // 筛选状态
  level?: number;                     // 筛选等级
  startDate?: string;                 // 注册开始日期（ISO 8601）
  endDate?: string;                   // 注册结束日期（ISO 8601）
  lastActiveStartDate?: string;       // 最后活跃开始日期（ISO 8601）
  lastActiveEndDate?: string;         // 最后活跃结束日期（ISO 8601）
  sortBy?: string;                    // 排序字段，默认 createdAt
  sortOrder?: 'asc' | 'desc';         // 排序方向，默认 desc
}
```

**返回数据：**
```typescript
{
  items: AdminUserItem[];
  total: number;
  page: number;
  pageSize: number;
}
```

**AdminUserItem 类型：**
```typescript
interface AdminUserItem {
  id: string;
  nickname: string | null;
  avatarUrl: string | null;
  level: number;
  points: number;
  learnedCards: number;
  status: string;
  registeredAt: string;
  lastActiveAt: string | null;
}
```

#### 9. 修改用户状态

```typescript
apiClient.auth.updateUserStatus(userId: string, {
  status: 'normal' | 'disabled'
})
```

## 高级用法

### Token 管理

SDK 会自动处理 Token 的存储和携带：

```typescript
// 登录成功后，Token 会自动存储
const result = await apiClient.auth.adminLogin({
  username: 'admin',
  password: 'password',
});

// 后续请求会自动携带 Token
const profile = await apiClient.auth.getProfile();

// 手动设置 Token
apiClient.setToken('your-access-token');

// 清除 Token（登出时）
apiClient.clearToken();
```

### 自定义请求适配器

如果需要自定义 HTTP 请求逻辑（如使用 axios）：

```typescript
import { createApiClient, createWechatRequestAdapter } from '@zhixiaoji/api-sdk';
import axios from 'axios';

// 使用 axios 作为请求适配器
const axiosRequestAdapter = async (options) => {
  const response = await axios({
    url: options.url,
    method: options.method,
    headers: options.headers,
    data: options.data,
  });
  
  return response.data;
};

const apiClient = createApiClient({
  baseURL: '/api/v1',
  requestAdapter: axiosRequestAdapter,
});
```

### 自定义存储适配器

实现自定义存储逻辑：

```typescript
import { createApiClient } from '@zhixiaoji/api-sdk';

const customStorage = {
  getItem: (key: string) => {
    // 从 sessionStorage / Cookie / 其他存储读取
    return sessionStorage.getItem(key);
  },
  setItem: (key: string, value: string) => {
    sessionStorage.setItem(key, value);
  },
  removeItem: (key: string) => {
    sessionStorage.removeItem(key);
  },
};

const apiClient = createApiClient({
  baseURL: '/api/v1',
  storage: customStorage,
});
```

### 错误处理

```typescript
try {
  const result = await apiClient.auth.getProfile();
  
  if (result.code !== 0) {
    console.error('API 错误:', result.message);
    // 处理业务错误
  }
  
  // 使用数据
  console.log('用户信息:', result.data);
} catch (error) {
  // 处理网络错误或其他异常
  console.error('请求失败:', error);
}
```

### 响应类型

所有 API 返回统一的响应格式：

```typescript
interface ApiResponse<T> {
  code: number;      // 0 表示成功，其他表示错误
  data: T | null;    // 响应数据
  message: string;   // 响应消息
  details?: Record<string, any>; // 详细错误信息
}
```

## 类型导出

SDK 导出了所有类型定义，方便使用：

```typescript
import type {
  // 请求类型
  MiniappLoginRequest,
  AdminLoginRequest,
  UpdateUserRequest,
  UpdateUserStatusRequest,
  
  // 响应类型
  UserProfile,
  AdminUserItem,
  AdminInfo,
  UserInfo,
  
  // 通用类型
  ApiResponse,
  PaginatedData,
  AdminUserQueryParams,
} from '@zhixiaoji/api-sdk';
```

## 开发环境

### 构建

```bash
pnpm build
```

### 代码检查

```bash
pnpm lint
```

## 注意事项

### 通用

1. **Token 有效期**：Access Token 默认 2 小时过期，Refresh Token 默认 30 天过期
2. **自动刷新**：SDK 不自动刷新 Token，需要手动调用 `refreshToken` 方法
3. **认证错误**：当 Token 失效时，会触发 `onAuthError` 回调
4. **请求限流**：默认 60 秒内最多 10 个请求，超过会返回 429 错误

### 微信小程序

1. **域名配置**：需要在小程序管理后台配置合法的 request 域名
2. **wx.request 限制**：小程序同时最多只能有 10 个请求
3. **存储限制**：wx.setStorageSync 单个 key 最多存储 1MB 数据

### Vue3

1. **Pinia/Vuex 持久化**：Token 存储在内存中，刷新页面会丢失，建议配合 pinia-plugin-persistedstate 使用
2. **CORS**：开发环境需要配置代理或使用 CORS

## 更新日志

### v0.2.0

- ✨ 新增微信小程序支持（wx.request + wx.setStorageSync）
- ✨ 新增 Vue3 支持（Pinia/Vuex 集成）
- ✨ 新增请求适配器模式
- ✨ 新增存储适配器模式
- ✨ 新增 `createWechatApiClient` 和 `createVue3ApiClient` 快捷方法
- 🐛 修复 URL 参数编码问题
- 📝 完善多端使用文档

### v0.1.0

- 初始版本
- 支持认证相关 API（9 个）
- 支持用户管理 API
- 完整的 TypeScript 类型定义
- 自动 Token 管理

## License

Private
