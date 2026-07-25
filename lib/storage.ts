import * as SecureStore from 'expo-secure-store';
import { Platform } from 'react-native';
import type { UserDto } from './types';

const KEYS = {
  accessToken: 'accessToken',
  refreshToken: 'refreshToken',
  expiresAt: 'tokenExpiresAt',
  user: 'user',
} as const;

async function setItem(key: string, value: string) {
  if (Platform.OS === 'web') {
    localStorage.setItem(key, value);
    return;
  }
  await SecureStore.setItemAsync(key, value);
}

async function getItem(key: string): Promise<string | null> {
  if (Platform.OS === 'web') {
    return localStorage.getItem(key);
  }
  return SecureStore.getItemAsync(key);
}

async function deleteItem(key: string) {
  if (Platform.OS === 'web') {
    localStorage.removeItem(key);
    return;
  }
  await SecureStore.deleteItemAsync(key);
}

export const sessionStorage = {
  async saveSession(payload: {
    accessToken: string;
    refreshToken: string;
    expiresAt: string;
    user: UserDto;
  }) {
    await Promise.all([
      setItem(KEYS.accessToken, payload.accessToken),
      setItem(KEYS.refreshToken, payload.refreshToken),
      setItem(KEYS.expiresAt, payload.expiresAt),
      setItem(KEYS.user, JSON.stringify(payload.user)),
    ]);
  },

  async getAccessToken() {
    return getItem(KEYS.accessToken);
  },

  async getRefreshToken() {
    return getItem(KEYS.refreshToken);
  },

  async getUser(): Promise<UserDto | null> {
    const raw = await getItem(KEYS.user);
    if (!raw) return null;
    try {
      return JSON.parse(raw) as UserDto;
    } catch {
      return null;
    }
  },

  async clear() {
    await Promise.all([
      deleteItem(KEYS.accessToken),
      deleteItem(KEYS.refreshToken),
      deleteItem(KEYS.expiresAt),
      deleteItem(KEYS.user),
    ]);
  },
};
