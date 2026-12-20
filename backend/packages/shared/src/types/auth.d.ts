import type { AdminRole, UserStatus, UserType } from './common';
export interface UserInfo {
    id: string;
    nickname: string | null;
    avatarUrl: string | null;
}
export interface UserDetail extends UserInfo {
    level: number;
    points: number;
    learnedCards: number;
    status: UserStatus;
    createdAt: string;
    lastActiveAt: string | null;
}
export interface AdminInfo {
    id: string;
    username: string;
    role: AdminRole;
    createdAt: string;
}
export interface LoginResponse {
    accessToken: string;
    refreshToken: string;
    expiresIn: number;
}
export interface MiniappLoginData extends LoginResponse {
    user: UserInfo;
}
export interface AdminLoginData extends LoginResponse {
    admin: AdminInfo;
}
export interface TokenRefreshData {
    accessToken: string;
    refreshToken: string;
    expiresIn: number;
}
export interface UpdateUserData {
    id: string;
    nickname: string | null;
    avatarUrl: string | null;
}
export interface UpdateUserStatusData {
    id: string;
    status: UserStatus;
}
export interface AdminUserItem {
    id: string;
    nickname: string | null;
    avatarUrl: string | null;
    level: number;
    points: number;
    learnedCards: number;
    status: UserStatus;
    registeredAt: string;
    lastActiveAt: string | null;
}
export interface JwtPayload {
    sub: string;
    type: UserType;
    role?: AdminRole;
    iat: number;
    exp: number;
}
