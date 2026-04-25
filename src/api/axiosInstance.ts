import axios, { AxiosError, type InternalAxiosRequestConfig } from 'axios';
import { store } from '@/store';
import { logout, setCredentials } from '@/store/authSlice';
import {
  clearStoredAuth,
  getStoredAccessToken,
  getStoredRefreshToken,
  getStoredUser,
  setStoredAuth,
} from '@/utils/authStorage';

type RetryableRequestConfig = InternalAxiosRequestConfig & { _retry?: boolean };

const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || 'http://localhost:3000/api/v1',
  timeout: 15000,
  headers: { 'Content-Type': 'application/json' },
});

const refreshClient = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || 'http://localhost:3000/api/v1',
  timeout: 15000,
  headers: { 'Content-Type': 'application/json' },
});

let isRefreshing = false;
let failedQueue: Array<{
  resolve: (token: string) => void;
  reject: (error: unknown) => void;
}> = [];

function processQueue(error: unknown, token: string | null = null) {
  failedQueue.forEach((pending) => {
    if (error) {
      pending.reject(error);
      return;
    }

    pending.resolve(token ?? '');
  });

  failedQueue = [];
}

function shouldSkipRefresh(config?: RetryableRequestConfig) {
  const url = config?.url ?? '';
  return ['/auth/login', '/auth/refresh', '/auth/logout'].some((path) => url.includes(path));
}

api.interceptors.request.use((config) => {
  const token = store.getState().auth.accessToken ?? getStoredAccessToken();
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  async (error: AxiosError) => {
    const originalRequest = error.config as RetryableRequestConfig | undefined;

    if (
      error.response?.status !== 401 ||
      !originalRequest ||
      originalRequest._retry ||
      shouldSkipRefresh(originalRequest)
    ) {
      return Promise.reject(error);
    }

    const refreshToken = store.getState().auth.refreshToken ?? getStoredRefreshToken();
    const user = store.getState().auth.user ?? getStoredUser();

    if (!refreshToken) {
      store.dispatch(logout());
      return Promise.reject(error);
    }

    if (isRefreshing) {
      return new Promise((resolve, reject) => {
        failedQueue.push({
          resolve: (token) => {
            if (!originalRequest.headers) {
              originalRequest.headers = {} as InternalAxiosRequestConfig['headers'];
            }

            originalRequest.headers.Authorization = `Bearer ${token}`;
            resolve(api(originalRequest));
          },
          reject,
        });
      });
    }

    originalRequest._retry = true;
    isRefreshing = true;

    try {
      const response = await refreshClient.post('/auth/refresh', {
        refresh_token: refreshToken,
      });

      const nextAccessToken = String(
        (response.data?.data?.accessToken as string | undefined) ??
          (response.data?.data?.access_token as string | undefined) ??
          ''
      );
      const nextRefreshToken = String(
        (response.data?.data?.refreshToken as string | undefined) ??
          (response.data?.data?.refresh_token as string | undefined) ??
          refreshToken
      );

      if (!nextAccessToken) {
        throw error;
      }

      if (user) {
        setStoredAuth({
          accessToken: nextAccessToken,
          refreshToken: nextRefreshToken,
          user,
        });
      }

      store.dispatch(
        setCredentials({
          accessToken: nextAccessToken,
          refreshToken: nextRefreshToken,
          user,
        })
      );

      processQueue(null, nextAccessToken);

      if (!originalRequest.headers) {
        originalRequest.headers = {} as InternalAxiosRequestConfig['headers'];
      }
      originalRequest.headers.Authorization = `Bearer ${nextAccessToken}`;

      return api(originalRequest);
    } catch (refreshError) {
      processQueue(refreshError, null);
      clearStoredAuth();
      store.dispatch(logout());
      return Promise.reject(refreshError);
    } finally {
      isRefreshing = false;
    }
  }
);

export default api;
