import { HttpClient } from './client/http-client';
import type { HttpClientConfig } from './client/http-client';
import { AuthApi } from './apis/auth-api';
import { WorkflowApi } from './apis/workflow-api';
import { KnowledgeApi } from './apis/knowledge-api';
import { LearningApi } from './apis/learning-api';
import {
  localStorageAdapter,
} from './utils/storage';
import { setLoggerEnabled } from './utils/logger';

export * from './types';
export {
  HttpClient,
  AuthApi,
  WorkflowApi,
  KnowledgeApi,
  LearningApi,
  localStorageAdapter,
  setLoggerEnabled,
};

export type { HttpClientConfig, StorageAdapter, RequestAdapter } from './client/http-client';

export {
  SdkError,
  SdkErrorCode,
  ValidationError,
  ApiError,
  AuthError,
  NetworkError,
  assertValidation,
  wrapApiError,
} from './utils/error';

export {
  ValidationResult,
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
} from './utils/validator';

/**
 * 创建 API 客户端
 * @param config.baseURL  服务器地址（指向 core-service），如 http://your-domain.com
 * @param config.storage  存储适配器，默认 localStorageAdapter
 * @param config.onAuthError  认证过期回调
 * @param config.enableLog    是否启用日志
 */
export function createApiClient(config: Partial<HttpClientConfig> & { enableLog?: boolean } = {}) {
  if (config.enableLog) {
    setLoggerEnabled(true);
  }

  const client = new HttpClient({
    baseURL: config.baseURL || '/api/v1',
    storage: config.storage || localStorageAdapter,
    requestAdapter: config.requestAdapter,
    onAuthError: config.onAuthError,
  });

  return {
    client,
    auth: new AuthApi(client),
    workflow: new WorkflowApi(client),
    knowledge: new KnowledgeApi(client),
    learning: new LearningApi(client),
    setToken: (token: string) => client.setToken(token),
    clearToken: () => client.clearToken(),
    setLogEnabled: setLoggerEnabled,
  };
}
