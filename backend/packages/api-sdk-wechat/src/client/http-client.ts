import type { ApiResponse, StorageAdapter, RequestAdapter } from '@zhixiaoji/api-sdk-core';
import { logApiRequest, logApiResponse, logApiError } from '../utils/logger';

export type { StorageAdapter, RequestAdapter };

export interface HttpClientConfig {
  /** 服务器 Base URL（指向 core-service），如 http://your-domain.com */
  baseURL: string;
  /** 按路径前缀路由到不同服务的 baseURL，如 { knowledge: 'http://host:12303/api/v1' } */
  services?: Record<string, string>;
  storage: StorageAdapter;
  requestAdapter: RequestAdapter;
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
    this.requestAdapter = config.requestAdapter;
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

  private resolveBaseURL(path: string): string {
    // 按路径第一段匹配 services 中的服务 URL
    const firstSegment = path.split('/')[1];
    if (firstSegment && this.services[firstSegment]) {
      return this.services[firstSegment].replace(/\/$/, '');
    }
    return this.baseURL;
  }

  private async request<T>(
    method: string,
    path: string,
    body?: any,
    params?: Record<string, any>,
    extraHeaders?: Record<string, string>,
  ): Promise<ApiResponse<T>> {
    var url = this.resolveBaseURL(path) + path;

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
        url += (url.indexOf('?') !== -1 ? '&' : '?') + queryString;
      }
    }

    var headers: Record<string, string> = {
      'Content-Type': 'application/json',
    };

    if (extraHeaders) {
      for (var hk in extraHeaders) {
        if (Object.prototype.hasOwnProperty.call(extraHeaders, hk)) {
          headers[hk] = extraHeaders[hk];
        }
      }
    }

    var token = await this.getToken();
    if (token) {
      headers['Authorization'] = 'Bearer ' + token;
    }

    logApiRequest(method, url, headers, body);

    try {
      var response = await this.requestAdapter({
        url: url,
        method: method,
        headers: headers,
        data: body,
      });

      logApiResponse(method, url, response);

      if ((response as any).code === 401 || (response as any).statusCode === 401) {
        await this.clearToken();
        if (this.onAuthError) {
          this.onAuthError();
        }
      }

      return response;
    } catch (error: any) {
      logApiError(method, url, error);
      if (error.statusCode === 401 || error.status === 401) {
        await this.clearToken();
        if (this.onAuthError) {
          this.onAuthError();
        }
      }
      throw error;
    }
  }

  async get<T>(path: string, params?: Record<string, any>, extraHeaders?: Record<string, string>): Promise<ApiResponse<T>> {
    return this.request('GET', path, undefined, params, extraHeaders);
  }

  async post<T>(path: string, body?: any, extraHeaders?: Record<string, string>): Promise<ApiResponse<T>> {
    return this.request('POST', path, body, undefined, extraHeaders);
  }

  async put<T>(path: string, body?: any, extraHeaders?: Record<string, string>): Promise<ApiResponse<T>> {
    return this.request('PUT', path, body, undefined, extraHeaders);
  }

  async patch<T>(path: string, body?: any): Promise<ApiResponse<T>> {
    return this.request('PATCH', path, body);
  }

  async delete<T>(path: string): Promise<ApiResponse<T>> {
    return this.request('DELETE', path);
  }

  async upload<T>(
    path: string,
    filePath: string,
    formData?: Record<string, string>
  ): Promise<ApiResponse<T>> {
    var url = this.resolveBaseURL(path) + path;
    var token = await this.getToken();

    return new Promise((resolve, reject) => {
      var uploadTask = wx.uploadFile({
        url: url,
        filePath: filePath,
        name: 'file',
        header: token ? { 'Authorization': 'Bearer ' + token } : {},
        formData: formData,
        success: (res: any) => {
          try {
            var data = JSON.parse(res.data);
            resolve(data as ApiResponse<T>);
          } catch (e) {
            reject(new Error('解析响应失败'));
          }
        },
        fail: (err: any) => {
          reject(err);
        },
      });
    });
  }
}
