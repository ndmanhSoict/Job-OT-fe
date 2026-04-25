import api from './axiosInstance';
import type { ApiSuccess } from '@/types/api.types';
import type {
  CreateOrganizationPayload,
  Organization,
  OrganizationQueryParams,
  PaginatedListResponse,
} from '@/types/entity.types';

export async function fetchOrganizationsApi(
  params?: OrganizationQueryParams
): Promise<PaginatedListResponse<Organization>> {
  const res = await api.get<ApiSuccess<Organization[]>>('/organizations', { params });
  return { data: res.data.data, meta: res.data.meta! };
}

export async function fetchOrganizationByIdApi(id: string): Promise<Organization> {
  const res = await api.get<ApiSuccess<Organization>>(`/organizations/${id}`);
  return res.data.data;
}

export async function createOrganizationApi(
  payload: CreateOrganizationPayload
): Promise<Organization> {
  const res = await api.post<ApiSuccess<Organization>>('/organizations', payload);
  return res.data.data;
}

export async function updateOrganizationApi(
  id: string,
  payload: Partial<CreateOrganizationPayload>
): Promise<Organization> {
  const res = await api.patch<ApiSuccess<Organization>>(`/organizations/${id}`, payload);
  return res.data.data;
}

export async function deleteOrganizationApi(id: string): Promise<void> {
  await api.delete(`/organizations/${id}`);
}
