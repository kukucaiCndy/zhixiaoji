import type { ApiResponse, StorageAdapter, RequestAdapter } from '@zhixiaoji/api-sdk-core';
import { logApiRequest, logApiResponse, logApiError } from '../utils/logger';

export type { StorageAdapter, RequestAdapter };

export interface HttpClientConfig {
  /** 服务器 Base URL（指向 core-service），如 http://your-domain.com */
  baseURL: string;
  /** 按路径前缀路由到不同服务的 baseURL，如 { knowledge: 'http://host:12303/api/v1' } */
  services?: Record<string, string>;
  storage: StorageAdapter;
  requestAdapter?: RequestAdapter;
  onAuthError?: () => void;
}

export class HttpClient {
  private readonly baseURL: string;
  private readonly services: Record<string, string>;
  private readonly storage: StorageAdapter;
  private readonly requestAdapter: RequestAdapter;
  private readonly onAuthError?: () => void;

  constructor(config: HttpClientConfig) {
    this.baseURL = config.baseURL.replace(/\/$/, '');
    this.services = config.services || {};
    this.storage = config.storage;
    this.onAuthError = config.onAuthError;
    this.requestAdapter = config.requestAdapter || this.defaultRequestAdapter.bind(this);
  }

  private resolveBaseURL(path: string): string {
    // 按路径第一段匹配 services 中的服务 URL
    const firstSegment = path.split('/')[1];
    if (firstSegment && this.services[firstSegment]) {
      return this.services[firstSegment].replace(/\/$/, '');
    }
    return this.baseURL;
  }

  private getToken(): string | null | Promise<string | null> {
    return this.storage.getItem('accessToken');
  }

  setToken(token: string): void | Promise<void> {
    return this.storage.setItem('accessToken', token);
  }

  clearToken(): void | Promise<void> {
    return this.storage.removeItem('accessToken');
  }

  private async defaultRequestAdapter<T>(options: {
    url: string;
    method: string;
    headers?: Record<string, string>;
    data?: any;
  }): Promise<ApiResponse<T>> {
    const url = new URL(options.url);

    const response = await fetch(url.toString(), {
      method: options.method,
      headers: options.headers,
      body: options.data ? JSON.stringify(options.data) : undefined,
    });

    return response.json();
  }

  private async request<T>(
    method: string,
    path: string,
    body?: any,
    params?: Record<string, any>,
    extraHeaders?: Record<string, string>,
  ): Promise<ApiResponse<T>> {
    var base = this.resolveBaseURL(path);
    let url = `${base}${path}`;

    if (params) {
      var queryParts = [];
      for (var key in params) {
        if (Object.prototype.hasOwnProperty.call(params, key)) {
          var value = params[key];
          if (value !== undefined && value !== null) {
            var encodedKey = encodeURIComponent(key);
            var encodedValue = encodeURIComponent(String(value));
            queryParts.push(encodedKey + '=' + encodedValue);
          }
        }
      }
      var queryString = queryParts.join('&');
      if (queryString) {
        url += (url.includes('?') ? '&' : '?') + queryString;
      }
    }

    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
    };

    if (extraHeaders) {
      for (var hKey in extraHeaders) {
        if (Object.prototype.hasOwnProperty.call(extraHeaders, hKey)) {
          headers[hKey] = extraHeaders[hKey];
        }
      }
    }

    const token = await this.getToken();
    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }

    logApiRequest(method, url, headers, body);

    try {
      const response = await this.requestAdapter<T>({
        url,
        method: method as 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE',
        headers,
        data: body,
      });

      logApiResponse(method, url, response);

      if ((response as any).code === 401 || (response as any).statusCode === 401) {
        await this.clearToken();
        this.onAuthError?.();
      }

      return response;
    } catch (error: any) {
      logApiError(method, url, error);
      if (error.statusCode === 401 || error.status === 401) {
        await this.clearToken();
        this.onAuthError?.();
      }
      throw error;
    }
  }

  async get<T>(path: string, params?: Record<string, any>, headers?: Record<string, string>): Promise<ApiResponse<T>> {
    return this.request<T>('GET', path, undefined, params, headers);
  }

  async post<T>(path: string, body?: any, headers?: Record<string, string>): Promise<ApiResponse<T>> {
    return this.request<T>('POST', path, body, undefined, headers);
  }

  async patch<T>(path: string, body?: any, headers?: Record<string, string>): Promise<ApiResponse<T>> {
    return this.request<T>('PATCH', path, body, undefined, headers);
  }

  async put<T>(path: string, body?: any, headers?: Record<string, string>): Promise<ApiResponse<T>> {
    return this.request<T>('PUT', path, body, undefined, headers);
  }

  async delete<T>(path: string, headers?: Record<string, string>): Promise<ApiResponse<T>> {
    return this.request<T>('DELETE', path, undefined, undefined, headers);
  }

  async postStream(path: string, body?: any): Promise<ReadableStream<Uint8Array>> {
    var base = this.resolveBaseURL(path);
    let url = `${base}${path}`;

    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
    };

    const token = await this.getToken();
    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }

    logApiRequest('POST', url, headers, body);

    try {
      const response = await fetch(url, {
        method: 'POST',
        headers,
        body: body ? JSON.stringify(body) : undefined,
      });

      if (!response.ok) {
        const errorText = await response.text();
        logApiError('POST', url, new Error(`HTTP ${response.status}: ${errorText}`));
        throw new Error(`HTTP ${response.status}: ${errorText}`);
      }

      if (!response.body) {
        logApiError('POST', url, new Error('Response body is null'));
        throw new Error('Response body is null');
      }

      logApiResponse('POST', url, { status: response.status, statusText: response.statusText });
      return response.body;
    } catch (error: any) {
      if (!error.message?.startsWith('HTTP ')) {
        logApiError('POST', url, error);
      }
      throw error;
    }
  }
}
