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
export type UserStatus = 'normal' | 'disabled';
export type UserType = 'user' | 'admin';
export type AdminRole = 'super_admin' | 'editor' | 'viewer';
