export declare const ERROR_CODES: {
    readonly SUCCESS: 0;
    readonly TOKEN_INVALID: 10001;
    readonly LOGIN_CREDENTIALS_INVALID: 10002;
    readonly FORBIDDEN: 10003;
    readonly VALIDATION_FAILED: 10004;
    readonly USER_NOT_FOUND: 10010;
    readonly USER_DISABLED: 10011;
    readonly INTERNAL_ERROR: 50000;
};
export declare const SERVICE_ERROR_PREFIX: {
    readonly AUTH: 10;
    readonly KNOWLEDGE: 20;
    readonly CORE: 30;
};
export declare const JWT_EXPIRES_IN = 7200;
export declare const JWT_REFRESH_EXPIRES_IN: number;
export declare const PAGINATION_DEFAULT_PAGE = 1;
export declare const PAGINATION_DEFAULT_PAGE_SIZE = 20;
export declare const PAGINATION_MAX_PAGE_SIZE = 100;
export declare const USER_STATUS: {
    readonly NORMAL: "normal";
    readonly DISABLED: "disabled";
};
export declare const ADMIN_ROLES: {
    readonly SUPER_ADMIN: "super_admin";
    readonly EDITOR: "editor";
    readonly VIEWER: "viewer";
};
