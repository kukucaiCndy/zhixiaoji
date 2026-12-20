import { HttpClient } from './client/http-client';
import type { HttpClientConfig } from './client/http-client';
import { AuthApi } from './apis/auth-api';
import {
  localStorageAdapter,
  wechatStorageAdapter,
  createPiniaStorageAdapter,
  createVuexStorageAdapter,
} from './utils/storage';
import { createWechatRequestAdapter } from './adapters/wechat-request';

export * from './types';
export {
  HttpClient,
  AuthApi,
  localStorageAdapter,
  wechatStorageAdapter,
  createPiniaStorageAdapter,
  createVuexStorageAdapter,
  createWechatRequestAdapter,
};

export type { HttpClientConfig, StorageAdapter, RequestAdapter } from './client/http-client';
export type { WechatRequestConfig } from './adapters/wechat-request';

export function createApiClient(config: Partial<HttpClientConfig> = {}) {
  const client = new HttpClient({
    baseURL: config.baseURL || '/api/v1',
    storage: config.storage || localStorageAdapter,
    requestAdapter: config.requestAdapter,
    onAuthError: config.onAuthError,
  });

  return {
    client,
    auth: new AuthApi(client),
    setToken: (token: string) => client.setToken(token),
    clearToken: () => client.clearToken(),
  };
}

export function createWechatApiClient(options: {
  baseURL: string;
  timeout?: number;
  onAuthError?: () => void;
}) {
  return createApiClient({
    baseURL: options.baseURL,
    storage: wechatStorageAdapter,
    requestAdapter: createWechatRequestAdapter({ timeout: options.timeout }),
    onAuthError: options.onAuthError,
  });
}

export function createVue3ApiClient(options: {
  baseURL: string;
  storage?: 'localStorage' | 'pinia' | 'vuex';
  store?: any;
  onAuthError?: () => void;
}) {
  let storage = localStorageAdapter;

  if (options.storage === 'pinia' && options.store) {
    storage = createPiniaStorageAdapter(options.store);
  } else if (options.storage === 'vuex' && options.store) {
    storage = createVuexStorageAdapter(options.store);
  }

  return createApiClient({
    baseURL: options.baseURL,
    storage,
    onAuthError: options.onAuthError,
  });
}
