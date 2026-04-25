import api from './axiosInstance';
import type {
  ChangePasswordPayload,
  LoginPayload,
  LoginResponse,
  ResetPasswordPayload,
  User,
} from '@/types/user.types';
import type { ApiSuccess } from '@/types/api.types';

function normalizeUser(user: Record<string, unknown>): LoginResponse['user'] {
  return {
    id: String(user.id ?? ''),
    username: String(user.username ?? ''),
    email: String(user.email ?? ''),
    full_name: typeof user.full_name === 'string' ? user.full_name : undefined,
    role: (user.role as LoginResponse['user']['role']) ?? 'staff',
  };
}

function normalizeLoginResponse(payload: Record<string, unknown>): LoginResponse {
  return {
    accessToken: String(payload.accessToken ?? payload.access_token ?? ''),
    refreshToken: String(payload.refreshToken ?? payload.refresh_token ?? ''),
    user: normalizeUser((payload.user as Record<string, unknown>) ?? payload),
  };
}

export async function loginApi(payload: LoginPayload): Promise<LoginResponse> {
  const res = await api.post<ApiSuccess<Record<string, unknown>>>('/auth/login', payload);
  return normalizeLoginResponse(res.data.data);
}

export async function logoutApi(refreshToken: string): Promise<void> {
  await api.post('/auth/logout', { refresh_token: refreshToken });
}

export async function refreshTokenApi(refreshToken: string): Promise<{ accessToken: string; refreshToken: string }> {
  const res = await api.post<ApiSuccess<Record<string, unknown>>>('/auth/refresh', {
    refresh_token: refreshToken,
  });

  return {
    accessToken: String(res.data.data.accessToken ?? res.data.data.access_token ?? ''),
    refreshToken: String(
      res.data.data.refreshToken ?? res.data.data.refresh_token ?? refreshToken
    ),
  };
}

export async function getCurrentUserApi(): Promise<LoginResponse['user']> {
  const res = await api.get<ApiSuccess<User | Record<string, unknown>>>('/auth/me');
  return normalizeUser(res.data.data as Record<string, unknown>);
}

export async function changePasswordApi(payload: ChangePasswordPayload): Promise<void> {
  await api.post('/auth/change-password', payload);
}

export async function resetPasswordApi(id: string, payload: ResetPasswordPayload): Promise<void> {
  await api.post(`/users/${id}/reset-password`, payload);
}
