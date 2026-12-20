// 从 @zhixiaoji/api-sdk-core 重导出共享认证类型
import type {
  LoginResponse as _LoginResponse,
  UserInfo as _UserInfo,
} from '@zhixiaoji/api-sdk-core';

export type {
  TokenRefreshRequest,
  UserInfo,
  LoginResponse,
  TokenRefreshResponse,
  UserProfile,
  UpdateUserRequest,
  UpdateUserResponse,
} from '@zhixiaoji/api-sdk-core';

// ========== wechat 专有认证类型 ==========

export interface MiniappLoginRequest {
  code: string;
}

export interface MiniappLoginResponse extends _LoginResponse {
  user: _UserInfo;
}

export interface UploadResponse {
  url: string;
  filename: string;
  originalName: string;
  size: number;
  mimetype: string;
  type: string;
  processed: {
    handled: boolean;
    reason?: string;
    error?: string;
    service?: string;
    userId?: string;
    preview?: string;
    length?: number;
    documentType?: string;
  };
}
