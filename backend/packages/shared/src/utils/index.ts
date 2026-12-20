export { verifyInternalKeySafe } from './internal-key.util';

export function buildPaginatedResponse<T>(
  items: T[],
  total: number,
  page: number,
  pageSize: number,
) {
  return {
    items,
    total,
    page,
    pageSize,
  };
}

export function successResponse<T>(data: T, message = 'ok') {
  return {
    code: 0,
    data,
    message,
  };
}

export function errorResponse(code: number, message: string, details?: Record<string, any>) {
  return {
    code,
    data: null,
    message,
    details,
  };
}
