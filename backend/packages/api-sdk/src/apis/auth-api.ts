import type { HttpClient } from '../client/http-client';
import type {
  MiniappLoginRequest,
  MiniappLoginResponse,
  TokenRefreshRequest,
  TokenRefreshResponse,
  AdminLoginRequest,
  AdminLoginResponse,
  UserProfile,
  UpdateUserRequest,
  UpdateUserResponse,
  AdminUserItem,
  UpdateUserStatusRequest,
  UpdateUserStatusResponse,
} from '../types/auth';
import type { ApiResponse, PaginatedData, AdminUserQueryParams } from '../types/common';

export class AuthApi {
  constructor(private readonly client: HttpClient) {}

  async miniappLogin(data: MiniappLoginRequest): Promise<ApiResponse<MiniappLoginResponse>> {
    return this.client.post('/auth/miniapp/login', data);
  }

  async refreshToken(data: TokenRefreshRequest): Promise<ApiResponse<TokenRefreshResponse>> {
    return this.client.post('/auth/token/refresh', data);
  }

  async adminLogin(data: AdminLoginRequest): Promise<ApiResponse<AdminLoginResponse>> {
    return this.client.post('/auth/admin/login', data);
  }

  async logout(): Promise<ApiResponse<null>> {
    return this.client.post('/auth/logout');
  }

  async getProfile(): Promise<ApiResponse<UserProfile>> {
    return this.client.get('/auth/me');
  }

  async getAdminProfile(): Promise<ApiResponse<AdminLoginResponse['admin']>> {
    return this.client.get('/auth/admin/me');
  }

  async updateProfile(userId: string, data: UpdateUserRequest): Promise<ApiResponse<UpdateUserResponse>> {
    return this.client.patch(`/auth/users/${userId}`, data);
  }

  async getUsers(params?: AdminUserQueryParams): Promise<ApiResponse<PaginatedData<AdminUserItem>>> {
    return this.client.get('/auth/admin/users', params as Record<string, any>);
  }

  async updateUserStatus(userId: string, data: UpdateUserStatusRequest): Promise<ApiResponse<UpdateUserStatusResponse>> {
    return this.client.patch(`/auth/admin/users/${userId}/status`, data);
  }
}
