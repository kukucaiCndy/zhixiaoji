import type { RequestAdapter } from '../client/http-client';
import type { ApiResponse } from '../types/common';

declare const wx: any;

export interface WechatRequestConfig {
  timeout?: number;
}

export function createWechatRequestAdapter(config: WechatRequestConfig = {}): RequestAdapter {
  const { timeout = 60000 } = config;

  return async function wechatRequest<T>(options: {
    url: string;
    method: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';
    headers?: Record<string, string>;
    data?: any;
  }): Promise<ApiResponse<T>> {
    return new Promise((resolve, reject) => {
      wx.request({
        url: options.url,
        method: options.method,
        header: options.headers,
        data: options.data,
        timeout,
        success: (res: any) => {
          if (res.statusCode >= 200 && res.statusCode < 300) {
            resolve(res.data as ApiResponse<T>);
          } else {
            reject(new Error(`请求失败：${res.statusCode}`));
          }
        },
        fail: (err: any) => {
          const error = new Error(err.errMsg || '网络请求失败');
          (error as any).statusCode = err.statusCode;
          reject(error);
        },
      });
    });
  };
}
