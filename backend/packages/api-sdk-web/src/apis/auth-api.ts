import type { HttpClient } from '../client/http-client';
import type {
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
import {
  validateRequired,
  validateString,
  validateEmail,
  validateUrl,
  validateEnum,
  validateDateString,
  validateUuid,
  validatePositiveInteger,
  validateIntegerRange,
  combineValidations,
} from '../utils/validator';
import { assertValidation, wrapApiError } from '../utils/error';

export class AuthApi {
  constructor(private readonly client: HttpClient) {}

  async refreshToken(data: TokenRefreshRequest): Promise<ApiResponse<TokenRefreshResponse>> {
    assertValidation(combineValidations(
      validateRequired(data?.refreshToken, 'refreshToken'),
    ));

    try {
      return await this.client.post('/auth/token/refresh', data);
    } catch (error) {
      return wrapApiError(error, 'POST', '/auth/token/refresh');
    }
  }

  async adminLogin(data: AdminLoginRequest): Promise<ApiResponse<AdminLoginResponse>> {
    assertValidation(combineValidations(
      validateRequired(data?.username, 'username'),
      validateRequired(data?.password, 'password'),
      validateString(data?.username, 'username', 2, 64),
      validateString(data?.password, 'password', 6, 128),
    ));

    try {
      return await this.client.post('/auth/admin/login', data);
    } catch (error) {
      return wrapApiError(error, 'POST', '/auth/admin/login');
    }
  }

  async logout(): Promise<ApiResponse<null>> {
    try {
      return await this.client.post('/auth/logout');
    } catch (error) {
      return wrapApiError(error, 'POST', '/auth/logout');
    }
  }

  async getProfile(): Promise<ApiResponse<UserProfile>> {
    try {
      return await this.client.get('/auth/me');
    } catch (error) {
      return wrapApiError(error, 'GET', '/auth/me');
    }
  }

  async getAdminProfile(): Promise<ApiResponse<AdminLoginResponse['admin']>> {
    try {
      return await this.client.get('/auth/admin/me');
    } catch (error) {
      return wrapApiError(error, 'GET', '/auth/admin/me');
    }
  }

  async updateProfile(userId: string, data: UpdateUserRequest): Promise<ApiResponse<UpdateUserResponse>> {
    var validations = [
      validateRequired(userId, 'userId'),
      validateUuid(userId, 'userId'),
    ];

    if (data?.nickname !== undefined) {
      validations.push(validateString(data.nickname, 'nickname', 1, 64));
    }

    if (data?.email !== undefined) {
      validations.push(validateEmail(data.email, 'email'));
    }

    if (data?.address !== undefined) {
      validations.push(validateString(data.address, 'address', 1, 256));
    }

    if (data?.bio !== undefined) {
      validations.push(validateString(data.bio, 'bio'));
    }

    if (data?.gender !== undefined) {
      validations.push(validateEnum(data.gender, 'gender', ['male', 'female', 'other']));
    }

    if (data?.birthday !== undefined) {
      validations.push(validateDateString(data.birthday, 'birthday'));
    }

    assertValidation(combineValidations.apply(null, validations));

    try {
      return await this.client.patch('/auth/users/' + userId, data);
    } catch (error) {
      return wrapApiError(error, 'PATCH', '/auth/users/' + userId);
    }
  }

  async getUsers(params?: AdminUserQueryParams): Promise<ApiResponse<PaginatedData<AdminUserItem>>> {
    if (params) {
      var validations = [];

      if (params.page !== undefined) {
        validations.push(validatePositiveInteger(params.page, 'page'));
      }

      if (params.pageSize !== undefined) {
        validations.push(validateIntegerRange(params.pageSize, 'pageSize', 1, 100));
      }

      if (params.status !== undefined) {
        validations.push(validateEnum(params.status, 'status', ['normal', 'disabled']));
      }

      if (params.sortOrder !== undefined) {
        validations.push(validateEnum(params.sortOrder, 'sortOrder', ['asc', 'desc']));
      }

      if (params.startDate !== undefined) {
        validations.push(validateDateString(params.startDate, 'startDate'));
      }

      if (params.endDate !== undefined) {
        validations.push(validateDateString(params.endDate, 'endDate'));
      }

      if (params.lastActiveStartDate !== undefined) {
        validations.push(validateDateString(params.lastActiveStartDate, 'lastActiveStartDate'));
      }

      if (params.lastActiveEndDate !== undefined) {
        validations.push(validateDateString(params.lastActiveEndDate, 'lastActiveEndDate'));
      }

      if (params.level !== undefined) {
        validations.push(validatePositiveInteger(params.level, 'level'));
      }

      assertValidation(combineValidations.apply(null, validations));
    }

    try {
      return await this.client.get('/auth/admin/users', params as Record<string, any>);
    } catch (error) {
      return wrapApiError(error, 'GET', '/auth/admin/users');
    }
  }

  async updateUserStatus(userId: string, data: UpdateUserStatusRequest): Promise<ApiResponse<UpdateUserStatusResponse>> {
    assertValidation(combineValidations(
      validateRequired(userId, 'userId'),
      validateUuid(userId, 'userId'),
      validateRequired(data?.status, 'status'),
      validateEnum(data?.status, 'status', ['normal', 'disabled']),
    ));

    try {
      return await this.client.patch('/auth/admin/users/' + userId + '/status', data);
    } catch (error) {
      return wrapApiError(error, 'PATCH', '/auth/admin/users/' + userId + '/status');
    }
  }
}
