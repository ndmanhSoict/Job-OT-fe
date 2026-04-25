import api from './axiosInstance';
import type { ApiSuccess } from '@/types/api.types';
import type {
  CraftVillage,
  CraftVillageQueryParams,
  CreateCraftVillagePayload,
  PaginatedListResponse,
} from '@/types/entity.types';

export async function fetchCraftVillagesApi(
  params?: CraftVillageQueryParams
): Promise<PaginatedListResponse<CraftVillage>> {
  const res = await api.get<ApiSuccess<CraftVillage[]>>('/craft-villages', { params });
  return { data: res.data.data, meta: res.data.meta! };
}

export async function fetchCraftVillageByIdApi(id: string): Promise<CraftVillage> {
  const res = await api.get<ApiSuccess<CraftVillage>>(`/craft-villages/${id}`);
  return res.data.data;
}

export async function createCraftVillageApi(
  payload: CreateCraftVillagePayload
): Promise<CraftVillage> {
  const res = await api.post<ApiSuccess<CraftVillage>>('/craft-villages', payload);
  return res.data.data;
}

export async function updateCraftVillageApi(
  id: string,
  payload: Partial<CreateCraftVillagePayload>
): Promise<CraftVillage> {
  const res = await api.patch<ApiSuccess<CraftVillage>>(`/craft-villages/${id}`, payload);
  return res.data.data;
}

export async function deleteCraftVillageApi(id: string): Promise<void> {
  await api.delete(`/craft-villages/${id}`);
}

export async function hardDeleteCraftVillageApi(id: string): Promise<void> {
  await api.delete(`/craft-villages/${id}/hard`);
}

export async function restoreCraftVillageApi(id: string): Promise<CraftVillage> {
  const res = await api.post<ApiSuccess<CraftVillage>>(`/craft-villages/${id}/restore`);
  return res.data.data;
}
