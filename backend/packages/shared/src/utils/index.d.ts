export { verifyInternalKeySafe } from './internal-key.util';
export declare function buildPaginatedResponse<T>(items: T[], total: number, page: number, pageSize: number): {
    items: T[];
    total: number;
    page: number;
    pageSize: number;
};
export declare function successResponse<T>(data: T, message?: string): {
    code: number;
    data: T;
    message: string;
};
export declare function errorResponse(code: number, message: string, details?: Record<string, any>): {
    code: number;
    data: null;
    message: string;
    details: Record<string, any> | undefined;
};
