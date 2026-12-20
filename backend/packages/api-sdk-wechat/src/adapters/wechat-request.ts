import type { RequestAdapter } from '../client/http-client';
import type { ApiResponse } from '../types/common';

export interface WechatRequestConfig {
  timeout?: number;
}

export function createWechatRequestAdapter(config?: WechatRequestConfig): RequestAdapter {
  var timeout = (config && config.timeout) || 60000;

  return function wechatRequest(options) {
    return new Promise(function (resolve, reject) {
      wx.request({
        url: options.url,
        method: options.method,
        header: options.headers,
        data: options.data,
        timeout: timeout,
        success: function (res: any) {
          if (res.statusCode >= 200 && res.statusCode < 300) {
            resolve(res.data as ApiResponse<any>);
          } else {
            reject(new Error('请求失败：' + res.statusCode));
          }
        },
        fail: function (err: any) {
          var error = new Error(err.errMsg || '网络请求失败');
          error.statusCode = err.statusCode;
          reject(error);
        },
      });
    });
  };
}
