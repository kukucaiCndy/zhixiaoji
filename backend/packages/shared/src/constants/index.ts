export const ERROR_CODES = {
  SUCCESS: 0,
  TOKEN_INVALID: 10001,
  LOGIN_CREDENTIALS_INVALID: 10002,
  FORBIDDEN: 10003,
  VALIDATION_FAILED: 10004,
  USER_NOT_FOUND: 10010,
  USER_DISABLED: 10011,
  INTERNAL_ERROR: 50000,
} as const;

/** 各服务错误码前缀 */
export const SERVICE_ERROR_PREFIX = {
  AUTH: 10,
  KNOWLEDGE: 20,
  CORE: 30,
} as const;

export const JWT_EXPIRES_IN = 7200;
export const JWT_REFRESH_EXPIRES_IN = 30 * 24 * 3600;

export const PAGINATION_DEFAULT_PAGE = 1;
export const PAGINATION_DEFAULT_PAGE_SIZE = 20;
export const PAGINATION_MAX_PAGE_SIZE = 100;

export const USER_STATUS = {
  NORMAL: 'normal',
  DISABLED: 'disabled',
} as const;

export const ADMIN_ROLES = {
  SUPER_ADMIN: 'super_admin',
  EDITOR: 'editor',
  VIEWER: 'viewer',
} as const;
