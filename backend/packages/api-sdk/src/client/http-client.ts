import type { ApiResponse } from '../types/common';

export interface StorageAdapter {
  getItem(key: string): string | null | Promise<string | null>;
  setItem(key: string, value: string): void | Promise<void>;
  removeItem(key: string): void | Promise<void>;
}

export interface RequestAdapter {
  <T>(options: {
    url: string;
    method: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';
    headers?: Record<string, string>;
    data?: any;
  }): Promise<ApiResponse<T>>;
}

export interface HttpClientConfig {
  baseURL: string;
  storage: StorageAdapter;
  requestAdapter?: RequestAdapter;
  onAuthError?: () => void;
}

export class HttpClient {
  private readonly baseURL: string;
  private readonly storage: StorageAdapter;
  private readonly requestAdapter: RequestAdapter;
  private readonly onAuthError?: () => void;

  constructor(config: HttpClientConfig) {
    this.baseURL = config.baseURL.replace(/\/$/, '');
    this.storage = config.storage;
    this.onAuthError = config.onAuthError;
    this.requestAdapter = config.requestAdapter || this.defaultRequestAdapter.bind(this);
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
  ): Promise<ApiResponse<T>> {
    let url = `${this.baseURL}${path}`;
    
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

    const token = await this.getToken();
    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }

    try {
      const response = await this.requestAdapter<T>({
        url,
        method: method as 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE',
        headers,
        data: body,
      });

      if ((response as any).code === 401 || (response as any).statusCode === 401) {
        await this.clearToken();
        this.onAuthError?.();
      }

      return response;
    } catch (error: any) {
      if (error.statusCode === 401 || error.status === 401) {
        await this.clearToken();
        this.onAuthError?.();
      }
      throw error;
    }
  }

  async get<T>(path: string, params?: Record<string, any>): Promise<ApiResponse<T>> {
    return this.request<T>('GET', path, undefined, params);
  }

  async post<T>(path: string, body?: any): Promise<ApiResponse<T>> {
    return this.request<T>('POST', path, body);
  }

  async patch<T>(path: string, body?: any): Promise<ApiResponse<T>> {
    return this.request<T>('PATCH', path, body);
  }

  async delete<T>(path: string): Promise<ApiResponse<T>> {
    return this.request<T>('DELETE', path);
  }
}
