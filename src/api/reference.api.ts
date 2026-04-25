import api from './axiosInstance';
import type { ApiSuccess } from '@/types/api.types';
import type {
  DistrictQueryParams,
  HierarchyReferenceQueryParams,
  ReferenceItem,
} from '@/types/reference.types';

export async function fetchProvincesApi(): Promise<ReferenceItem[]> {
  const res = await api.get<ApiSuccess<ReferenceItem[]>>('/ref/provinces');
  return res.data.data;
}

export async function fetchDistrictsApi(params?: DistrictQueryParams): Promise<ReferenceItem[]> {
  const res = await api.get<ApiSuccess<ReferenceItem[]>>('/ref/districts', { params });
  return res.data.data;
}

export async function fetchStatusesApi(): Promise<ReferenceItem[]> {
  const res = await api.get<ApiSuccess<ReferenceItem[]>>('/ref/statuses');
  return res.data.data;
}

export async function fetchNiceClassesApi(): Promise<ReferenceItem[]> {
  const res = await api.get<ApiSuccess<ReferenceItem[]>>('/ref/nice-classes');
  return res.data.data;
}

export async function fetchIpcCodesApi(params?: HierarchyReferenceQueryParams): Promise<ReferenceItem[]> {
  const res = await api.get<ApiSuccess<ReferenceItem[]>>('/ref/ipc-codes', { params });
  return res.data.data;
}

export async function fetchLocarnoCodesApi(
  params?: Pick<HierarchyReferenceQueryParams, 'parent'>
): Promise<ReferenceItem[]> {
  const res = await api.get<ApiSuccess<ReferenceItem[]>>('/ref/locarno-codes', { params });
  return res.data.data;
}

export async function fetchViennaCodesApi(
  params?: Pick<HierarchyReferenceQueryParams, 'parent'>
): Promise<ReferenceItem[]> {
  const res = await api.get<ApiSuccess<ReferenceItem[]>>('/ref/vienna-codes', { params });
  return res.data.data;
}

export async function fetchCopyrightWorkTypesApi(): Promise<ReferenceItem[]> {
  const res = await api.get<ApiSuccess<ReferenceItem[]>>('/ref/copyright-work-types');
  return res.data.data;
}
