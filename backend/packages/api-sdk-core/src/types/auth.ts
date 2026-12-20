// ========== 认证相关共享类型 ==========

export interface TokenRefreshRequest {
  refreshToken: string;
}

export interface UserInfo {
  id: string;
  nickname: string | null;
  avatarUrl: string | null;
}

export interface LoginResponse {
  accessToken: string;
  refreshToken: string;
  expiresIn: number;
}

export interface TokenRefreshResponse {
  accessToken: string;
  refreshToken: string;
  expiresIn: number;
}

export interface UserProfile {
  id: string;
  nickname: string | null;
  avatarUrl: string | null;
  email: string | null;
  address: string | null;
  bio: string | null;
  gender: string | null;
  birthday: string | null;
  level: number;
  points: number;
  learnedCards: number;
  createdAt: string;
  lastActiveAt: string | null;
}

export interface UpdateUserRequest {
  nickname?: string;
  email?: string;
  address?: string;
  bio?: string;
  gender?: string;
  birthday?: string;
}

export interface UpdateUserResponse {
  id: string;
  nickname: string | null;
  avatarUrl: string | null;
  email: string | null;
  address: string | null;
  bio: string | null;
  gender: string | null;
  birthday: string | null;
}
