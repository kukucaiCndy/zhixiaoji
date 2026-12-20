export enum SdkErrorCode {
  VALIDATION_ERROR = 'VALIDATION_ERROR',
  NETWORK_ERROR = 'NETWORK_ERROR',
  API_ERROR = 'API_ERROR',
  AUTH_ERROR = 'AUTH_ERROR',
  TIMEOUT_ERROR = 'TIMEOUT_ERROR',
  UNKNOWN_ERROR = 'UNKNOWN_ERROR',
}

export class SdkError extends Error {
  constructor(
    public readonly code: SdkErrorCode,
    message: string,
    public readonly details?: Record<string, any>,
    public readonly statusCode?: number,
  ) {
    super(message);
    this.name = 'SdkError';
  }

  isValidationError(): boolean {
    return this.code === SdkErrorCode.VALIDATION_ERROR;
  }

  isNetworkError(): boolean {
    return this.code === SdkErrorCode.NETWORK_ERROR;
  }

  isAuthError(): boolean {
    return this.code === SdkErrorCode.AUTH_ERROR;
  }

  isApiError(): boolean {
    return this.code === SdkErrorCode.API_ERROR;
  }

  toJSON(): Record<string, any> {
    const result: Record<string, any> = {
      code: this.code,
      message: this.message,
    };
    if (this.details) {
      result.details = this.details;
    }
    if (this.statusCode) {
      result.statusCode = this.statusCode;
    }
    return result;
  }
}

export class ValidationError extends SdkError {
  constructor(message: string, details?: Record<string, any>) {
    super(SdkErrorCode.VALIDATION_ERROR, message, details);
    this.name = 'ValidationError';
  }
}

export class ApiError extends SdkError {
  constructor(
    message: string,
    statusCode?: number,
    details?: Record<string, any>,
  ) {
    super(SdkErrorCode.API_ERROR, message, details, statusCode);
    this.name = 'ApiError';
  }
}

export class AuthError extends SdkError {
  constructor(message: string = '认证失败，请重新登录') {
    super(SdkErrorCode.AUTH_ERROR, message, undefined, 401);
    this.name = 'AuthError';
  }
}

export class NetworkError extends SdkError {
  constructor(message: string = '网络请求失败，请检查网络连接', details?: Record<string, any>) {
    super(SdkErrorCode.NETWORK_ERROR, message, details);
    this.name = 'NetworkError';
  }
}

export function wrapApiError(error: any, method: string, url: string): never {
  if (error instanceof SdkError) {
    throw error;
  }

  if (error instanceof TypeError && error.message === 'Failed to fetch') {
    throw new NetworkError('网络连接失败，请检查网络', { method, url });
  }

  if (error.name === 'AbortError') {
    throw new SdkError(SdkErrorCode.TIMEOUT_ERROR, '请求超时', { method, url });
  }

  if (error.code === 401 || error.statusCode === 401 || error.status === 401) {
    throw new AuthError();
  }

  throw new SdkError(
    SdkErrorCode.UNKNOWN_ERROR,
    error.message || '未知错误',
    { method, url, originalError: String(error) },
  );
}

export function assertValidation(validationResult: { isValid: boolean; getErrorMessage(): string; errors: Array<{ field: string; message: string }> }): void {
  if (!validationResult.isValid) {
    throw new ValidationError(
      validationResult.getErrorMessage(),
      { errors: validationResult.errors },
    );
  }
}
