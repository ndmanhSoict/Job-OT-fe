import api from './axiosInstance';
import type {
  CreateUserPayload,
  ResetPasswordPayload,
  UpdateUserPayload,
  User,
  UserQueryParams,
} from '@/types/user.types';
import type { ApiSuccess, PaginationMeta } from '@/types/api.types';

export interface UserListResponse {
  data: User[];
  meta: PaginationMeta;
}

export async function fetchUsersApi(params?: UserQueryParams): Promise<UserListResponse> {
  const res = await api.get<ApiSuccess<User[]>>('/users', { params });
  return { data: res.data.data, meta: res.data.meta! };
}

export async function fetchUserByIdApi(id: string): Promise<User> {
  const res = await api.get<ApiSuccess<User>>(`/users/${id}`);
  return res.data.data;
}

export async function createUserApi(payload: CreateUserPayload): Promise<User> {
  const res = await api.post<ApiSuccess<User>>('/users', payload);
  return res.data.data;
}

export async function updateUserApi(id: string, payload: UpdateUserPayload): Promise<User> {
  const res = await api.patch<ApiSuccess<User>>(`/users/${id}`, payload);
  return res.data.data;
}

export async function deleteUserApi(id: string): Promise<void> {
  await api.delete(`/users/${id}`);
}

export async function toggleUserActiveApi(id: string): Promise<{ is_active: boolean }> {
  const res = await api.patch<ApiSuccess<{ is_active: boolean }>>(`/users/${id}/toggle-active`);
  return res.data.data;
}

export async function resetUserPasswordApi(
  id: string,
  payload: ResetPasswordPayload
): Promise<void> {
  await api.post(`/users/${id}/reset-password`, payload);
}
