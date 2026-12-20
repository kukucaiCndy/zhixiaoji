export interface MiniappLoginDto {
    code: string;
}
export interface TokenRefreshDto {
    refreshToken: string;
}
export interface AdminLoginDto {
    username: string;
    password: string;
}
export interface UpdateUserDto {
    nickname?: string;
    avatarUrl?: string;
}
export interface UpdateUserStatusDto {
    status: 'normal' | 'disabled';
}
export interface AdminUserQueryDto {
    page?: number;
    pageSize?: number;
    keyword?: string;
    status?: 'normal' | 'disabled';
    startDate?: string;
    endDate?: string;
    sortBy?: string;
    sortOrder?: 'asc' | 'desc';
}
export * from './pagination.dto';
