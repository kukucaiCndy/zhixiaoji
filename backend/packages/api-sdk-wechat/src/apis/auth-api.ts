import type { HttpClient } from '../client/http-client';
import type {
  MiniappLoginRequest,
  MiniappLoginResponse,
  TokenRefreshRequest,
  TokenRefreshResponse,
  UserProfile,
  UpdateUserRequest,
  UpdateUserResponse,
  UploadResponse,
} from '../types/auth';
import type { ApiResponse } from '../types/common';
import {
  validateRequired,
  validateString,
  validateEmail,
  validateEnum,
  validateDateString,
  combineValidations,
} from '../utils/validator';

export class AuthApi {
  constructor(private readonly client: HttpClient) {}

  /**
   * 微信小程序登录
   * @param data - 登录请求数据
   * @throws 如果 code 为空，抛出错误
   */
  async miniappLogin(data: MiniappLoginRequest): Promise<ApiResponse<MiniappLoginResponse>> {
    // 参数校验
    const validation = combineValidations(
      validateRequired(data?.code, 'code')
    );

    if (!validation.isValid) {
      throw new Error(`参数校验失败: ${validation.getErrorMessage()}`);
    }

    return this.client.post('/auth/miniapp/login', data);
  }

  /**
   * 刷新 Token
   * @param data - 刷新请求数据
   * @throws 如果 refreshToken 为空，抛出错误
   */
  async refreshToken(data: TokenRefreshRequest): Promise<ApiResponse<TokenRefreshResponse>> {
    // 参数校验
    const validation = combineValidations(
      validateRequired(data?.refreshToken, 'refreshToken')
    );

    if (!validation.isValid) {
      throw new Error(`参数校验失败: ${validation.getErrorMessage()}`);
    }

    return this.client.post('/auth/token/refresh', data);
  }

  /**
   * 退出登录
   */
  async logout(): Promise<ApiResponse<null>> {
    return this.client.post('/auth/logout');
  }

  /**
   * 获取当前用户信息
   */
  async getProfile(): Promise<ApiResponse<UserProfile>> {
    return this.client.get('/auth/me');
  }

  /**
   * 更新用户信息
   * @param userId - 用户 ID
   * @param data - 更新数据
   * @throws 如果 userId 为空或参数格式不正确，抛出错误
   */
  async updateProfile(userId: string, data: UpdateUserRequest): Promise<ApiResponse<UpdateUserResponse>> {
    // 参数校验
    const validations: (ReturnType<typeof validateRequired>)[] = [
      validateRequired(userId, 'userId'),
    ];

    // 校验各字段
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

    const validation = combineValidations(...validations);

    if (!validation.isValid) {
      throw new Error(`参数校验失败: ${validation.getErrorMessage()}`);
    }

    return this.client.patch('/auth/users/' + userId, data);
  }

  /**
   * 统一文件上传接口（文件存入用户专属目录）
   * @param filePath - 本地文件路径
   * @param userId - 用户 ID（必填，文件将存入该用户专属目录）
   * @param type - 上传类型: avatar(头像), text(文本), document(文档), image(图片), audio(音频), video(视频), other(其他)
   * @throws 如果 filePath 或 userId 为空，抛出错误
   */
  async uploadFile(
    filePath: string,
    userId: string,
    type: 'avatar' | 'text' | 'document' | 'image' | 'audio' | 'video' | 'other' = 'other',
  ): Promise<ApiResponse<UploadResponse>> {
    // 参数校验
    const validation = combineValidations(
      validateRequired(filePath, 'filePath'),
      validateRequired(userId, 'userId'),
      validateRequired(type, 'type')
    );

    if (!validation.isValid) {
      throw new Error(`参数校验失败: ${validation.getErrorMessage()}`);
    }

    // 构建表单数据
    const formData: any = { userId: userId, type: type };

    return this.client.upload('/upload', filePath, formData);
  }

  /**
   * 上传头像（便捷方法，等同于 uploadFile(filePath, userId, 'avatar')）
   * @param filePath - 本地图片文件路径
   * @param userId - 用户 ID（必填，会自动更新用户头像）
   * @throws 如果 filePath 或 userId 为空，抛出错误
   */
  async uploadAvatar(filePath: string, userId: string): Promise<ApiResponse<UploadResponse>> {
    return this.uploadFile(filePath, userId, 'avatar');
  }
}
