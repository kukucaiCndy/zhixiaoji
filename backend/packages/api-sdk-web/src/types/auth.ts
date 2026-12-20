// 从 @zhixiaoji/api-sdk-core 重导出共享认证类型
export type {
  TokenRefreshRequest,
  UserInfo,
  LoginResponse,
  TokenRefreshResponse,
  UserProfile,
  UpdateUserRequest,
  UpdateUserResponse,
} from '@zhixiaoji/api-sdk-core';

// ========== web 专有认证类型 ==========

export interface AdminLoginRequest {
  username: string;
  password: string;
}

export interface AdminInfo {
  id: string;
  username: string;
  role: string;
  createdAt: string;
}

export interface AdminLoginResponse extends LoginResponse {
  admin: AdminInfo;
}

export interface UpdateUserStatusRequest {
  status: 'normal' | 'disabled';
}

export interface AdminUserItem {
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

export interface UpdateUserStatusResponse {
  id: string;
  status: string;
}

// 需要 LoginResponse 的值用于 AdminLoginResponse extends
import type { LoginResponse } from '@zhixiaoji/api-sdk-core';
