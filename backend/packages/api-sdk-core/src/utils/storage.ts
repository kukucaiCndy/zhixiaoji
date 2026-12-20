import type { StorageAdapter } from '../types/common';

// ========== 浏览器 localStorage 适配器 ==========

export const localStorageAdapter: StorageAdapter = {
  getItem: (key: string): string | null => {
    if (typeof localStorage !== 'undefined') {
      return localStorage.getItem(key);
    }
    return null;
  },
  setItem: (key: string, value: string): void => {
    if (typeof localStorage !== 'undefined') {
      localStorage.setItem(key, value);
    }
  },
  removeItem: (key: string): void => {
    if (typeof localStorage !== 'undefined') {
      localStorage.removeItem(key);
    }
  },
};

// ========== Pinia 存储适配器 ==========

export function createPiniaStorageAdapter(store: any, tokenKey: string = 'accessToken'): StorageAdapter {
  return {
    getItem: (_key: string): string | null => {
      try {
        return store.state[tokenKey] || null;
      } catch (error) {
        console.error('Pinia 存储读取失败:', error);
        return null;
      }
    },
    setItem: (_key: string, value: string): void => {
      try {
        store.commit('SET_TOKEN', { key: tokenKey, value });
      } catch (error) {
        console.error('Pinia 存储设置失败:', error);
      }
    },
    removeItem: (_key: string): void => {
      try {
        store.commit('CLEAR_TOKEN', { key: tokenKey });
      } catch (error) {
        console.error('Pinia 存储删除失败:', error);
      }
    },
  };
}

// ========== Vuex 存储适配器 ==========

export function createVuexStorageAdapter(store: any, tokenKey: string = 'accessToken'): StorageAdapter {
  return {
    getItem: (_key: string): string | null => {
      try {
        return store.state[tokenKey] || null;
      } catch (error) {
        console.error('Vuex 存储读取失败:', error);
        return null;
      }
    },
    setItem: (_key: string, value: string): void => {
      try {
        store.commit('SET_TOKEN', { key: tokenKey, value });
      } catch (error) {
        console.error('Vuex 存储设置失败:', error);
      }
    },
    removeItem: (_key: string): void => {
      try {
        store.commit('CLEAR_TOKEN', { key: tokenKey });
      } catch (error) {
        console.error('Vuex 存储删除失败:', error);
      }
    },
  };
}
