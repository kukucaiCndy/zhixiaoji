import type { StorageAdapter } from '@zhixiaoji/api-sdk-core';

// ========== wechat 专有存储适配器 ==========

export const wechatStorageAdapter: StorageAdapter = {
  getItem: function (key: string): string | null {
    try {
      if (typeof wx !== 'undefined' && (wx as any).getStorageSync) {
        var value = (wx as any).getStorageSync(key);
        return value || null;
      }
    } catch (error) {
      console.error('微信存储读取失败:', error);
    }
    return null;
  },
  setItem: function (key: string, value: string): void {
    try {
      if (typeof wx !== 'undefined' && (wx as any).setStorageSync) {
        (wx as any).setStorageSync(key, value);
      }
    } catch (error) {
      console.error('微信存储设置失败:', error);
    }
  },
  removeItem: function (key: string): void {
    try {
      if (typeof wx !== 'undefined' && (wx as any).removeStorageSync) {
        (wx as any).removeStorageSync(key);
      }
    } catch (error) {
      console.error('微信存储删除失败:', error);
    }
  },
};
