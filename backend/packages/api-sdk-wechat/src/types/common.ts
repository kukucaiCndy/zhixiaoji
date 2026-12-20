// 从 @zhixiaoji/api-sdk-core 重导出共享类型和工具
export type {
  ApiResponse,
  PaginatedData,
  PaginationParams,
  AdminUserQueryParams,
  StorageAdapter,
  RequestAdapter,
} from '@zhixiaoji/api-sdk-core';

// wechat 端不需要 PaginatedData/PaginationParams/AdminUserQueryParams 的完整版本
// 但保留 ApiResponse 作为唯一公共类型
