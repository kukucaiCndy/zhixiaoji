import type { StorageAdapter } from '../client/http-client';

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

export const wechatStorageAdapter: StorageAdapter = {
  getItem: (key: string): string | null => {
    try {
      // eslint-disable-next-line no-undef
      if (typeof wx !== 'undefined' && (wx as any).getStorageSync) {
        // eslint-disable-next-line no-undef
        const value = (wx as any).getStorageSync(key);
        return value || null;
      }
    } catch (error) {
      console.error('微信存储读取失败:', error);
    }
    return null;
  },
  setItem: (key: string, value: string): void => {
    try {
      // eslint-disable-next-line no-undef
      if (typeof wx !== 'undefined' && (wx as any).setStorageSync) {
        // eslint-disable-next-line no-undef
        (wx as any).setStorageSync(key, value);
      }
    } catch (error) {
      console.error('微信存储设置失败:', error);
    }
  },
  removeItem: (key: string): void => {
    try {
      // eslint-disable-next-line no-undef
      if (typeof wx !== 'undefined' && (wx as any).removeStorageSync) {
        // eslint-disable-next-line no-undef
        (wx as any).removeStorageSync(key);
      }
    } catch (error) {
      console.error('微信存储删除失败:', error);
    }
  },
};

export function createPiniaStorageAdapter(store: any, tokenKey?: string): StorageAdapter {
  if (tokenKey === undefined) { tokenKey = 'accessToken'; }
  return {
    getItem: (key: string): string | null => {
      try {
        return store.state[tokenKey] || null;
      } catch (error) {
        console.error('Pinia 存储读取失败:', error);
        return null;
      }
    },
    setItem: (key: string, value: string): void => {
      try {
        store.commit('SET_TOKEN', { key: tokenKey, value });
      } catch (error) {
        console.error('Pinia 存储设置失败:', error);
      }
    },
    removeItem: (key: string): void => {
      try {
        store.commit('CLEAR_TOKEN', { key: tokenKey });
      } catch (error) {
        console.error('Pinia 存储删除失败:', error);
      }
    },
  };
}

export function createVuexStorageAdapter(store: any, tokenKey?: string): StorageAdapter {
  if (tokenKey === undefined) { tokenKey = 'accessToken'; }
  return {
    getItem: (key: string): string | null => {
      try {
        return store.state[tokenKey] || null;
      } catch (error) {
        console.error('Vuex 存储读取失败:', error);
        return null;
      }
    },
    setItem: (key: string, value: string): void => {
      try {
        store.commit('SET_TOKEN', { key: tokenKey, value });
      } catch (error) {
        console.error('Vuex 存储设置失败:', error);
      }
    },
    removeItem: (key: string): void => {
      try {
        store.commit('CLEAR_TOKEN', { key: tokenKey });
      } catch (error) {
        console.error('Vuex 存储删除失败:', error);
      }
    },
  };
}
