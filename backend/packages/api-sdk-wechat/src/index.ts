import { HttpClient } from './client/http-client';
import type { HttpClientConfig } from './client/http-client';
import { AuthApi } from './apis/auth-api';
import { KnowledgeApi } from './apis/knowledge-api';
import { LearningApi } from './apis/learning-api';
import { wechatStorageAdapter } from './utils/storage';
import { createWechatRequestAdapter } from './adapters/wechat-request';
import { setLoggerEnabled } from './utils/logger';

export * from './types';
export {
  HttpClient,
  AuthApi,
  KnowledgeApi,
  LearningApi,
  wechatStorageAdapter,
  createWechatRequestAdapter,
  setLoggerEnabled,
};
export * from './utils/validator';

export type { StorageAdapter, RequestAdapter } from './client/http-client';
export type { WechatRequestConfig } from './adapters/wechat-request';

export interface WechatApiClientOptions {
  /**
   * 服务器地址，只需提供 IP + 端口或域名，SDK 自动拼接 /api/v1
   * 指向 core-service（默认端口 12302），所有 API 由其统一代理转发
   *
   * @example 'http://localhost:12302'
   * @example 'https://api.example.com'
   */
  host: string;
  /** @deprecated 使用 host 替代 */
  baseURL?: string;
  timeout?: number;
  onAuthError?: () => void;
  enableLog?: boolean;
}

export function createWechatApiClient(options: WechatApiClientOptions) {
  if (options.enableLog) {
    setLoggerEnabled(true);
  }

  var baseURL = options.baseURL || (options.host.replace(/\/$/, '') + '/api/v1');

  var client = new HttpClient({
    baseURL: baseURL,
    storage: wechatStorageAdapter,
    requestAdapter: createWechatRequestAdapter({ timeout: options.timeout }),
    onAuthError: options.onAuthError,
  });

  return {
    client: client,
    auth: new AuthApi(client),
    knowledge: new KnowledgeApi(client),
    learning: new LearningApi(client),
    setToken: function (token: string) { return client.setToken(token); },
    clearToken: function () { return client.clearToken(); },
    setLogEnabled: setLoggerEnabled,
  };
}
