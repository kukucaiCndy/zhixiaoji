// ========== 通用响应 ==========

export interface ApiResponse<T = any> {
  code: number;
  data: T | null;
  message: string;
  details?: Record<string, any>;
}

export interface PaginatedData<T = any> {
  items: T[];
  total: number;
  page: number;
  pageSize: number;
}

export interface PaginationParams {
  page?: number;
  pageSize?: number;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
}

export interface AdminUserQueryParams extends PaginationParams {
  keyword?: string;
  status?: 'normal' | 'disabled';
  level?: number;
  startDate?: string;
  endDate?: string;
  lastActiveStartDate?: string;
  lastActiveEndDate?: string;
}

// ========== 存储适配器接口 ==========

export interface StorageAdapter {
  getItem(key: string): string | null | Promise<string | null>;
  setItem(key: string, value: string): void | Promise<void>;
  removeItem(key: string): void | Promise<void>;
}

// ========== 请求适配器接口 ==========

export interface RequestAdapter {
  <T>(options: {
    url: string;
    method: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';
    headers?: Record<string, string>;
    data?: any;
  }): Promise<ApiResponse<T>>;
}
