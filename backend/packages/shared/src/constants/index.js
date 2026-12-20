"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ADMIN_ROLES = exports.USER_STATUS = exports.PAGINATION_MAX_PAGE_SIZE = exports.PAGINATION_DEFAULT_PAGE_SIZE = exports.PAGINATION_DEFAULT_PAGE = exports.JWT_REFRESH_EXPIRES_IN = exports.JWT_EXPIRES_IN = exports.SERVICE_ERROR_PREFIX = exports.ERROR_CODES = void 0;
exports.ERROR_CODES = {
    SUCCESS: 0,
    TOKEN_INVALID: 10001,
    LOGIN_CREDENTIALS_INVALID: 10002,
    FORBIDDEN: 10003,
    VALIDATION_FAILED: 10004,
    USER_NOT_FOUND: 10010,
    USER_DISABLED: 10011,
    INTERNAL_ERROR: 50000,
};
exports.SERVICE_ERROR_PREFIX = {
    AUTH: 10,
    KNOWLEDGE: 20,
    CORE: 30,
};
exports.JWT_EXPIRES_IN = 7200;
exports.JWT_REFRESH_EXPIRES_IN = 30 * 24 * 3600;
exports.PAGINATION_DEFAULT_PAGE = 1;
exports.PAGINATION_DEFAULT_PAGE_SIZE = 20;
exports.PAGINATION_MAX_PAGE_SIZE = 100;
exports.USER_STATUS = {
    NORMAL: 'normal',
    DISABLED: 'disabled',
};
exports.ADMIN_ROLES = {
    SUPER_ADMIN: 'super_admin',
    EDITOR: 'editor',
    VIEWER: 'viewer',
};
//# sourceMappingURL=index.js.map