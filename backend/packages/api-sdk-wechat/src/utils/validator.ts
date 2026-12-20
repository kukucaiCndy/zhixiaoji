// 从 @zhixiaoji/api-sdk-core 重导出共享验证器
export {
  ValidationResult,
  ValidationErrorItem,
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
} from '@zhixiaoji/api-sdk-core';

// 从 @zhixiaoji/api-sdk-core 重导出错误处理
export {
  SdkError,
  SdkErrorCode,
  ValidationError,
  ApiError,
  AuthError,
  NetworkError,
  wrapApiError,
  assertValidation,
} from '@zhixiaoji/api-sdk-core';

// ========== wechat 专有验证器 ==========

import type { ValidationErrorItem } from '@zhixiaoji/api-sdk-core';

export function validateAvatarUrl(value: any, fieldName: string): ValidationErrorItem | null {
  if (value === undefined || value === null) return null;

  if (typeof value !== 'string') {
    return { field: fieldName, message: `${fieldName} 必须是字符串` };
  }

  const urlRegex = /^https?:\/\/.+/;
  if (!urlRegex.test(value)) {
    return { field: fieldName, message: `${fieldName} 必须是有效的 URL 地址` };
  }

  // 拒绝微信临时文件路径
  if (value.indexOf('/tmp/') !== -1 || value.indexOf('wxfile://') === 0) {
    return { field: fieldName, message: `${fieldName} 不能使用临时文件路径，请先调用 uploadFile 上传文件` };
  }

  return null;
}
