import api from './axiosInstance';
import type { ApiSuccess } from '@/types/api.types';
import type {
  CreatePersonPayload,
  PaginatedListResponse,
  Person,
  PersonQueryParams,
} from '@/types/entity.types';

export async function fetchPersonsApi(
  params?: PersonQueryParams
): Promise<PaginatedListResponse<Person>> {
  const res = await api.get<ApiSuccess<Person[]>>('/persons', { params });
  return { data: res.data.data, meta: res.data.meta! };
}

export async function fetchPersonByIdApi(id: string): Promise<Person> {
  const res = await api.get<ApiSuccess<Person>>(`/persons/${id}`);
  return res.data.data;
}

export async function createPersonApi(payload: CreatePersonPayload): Promise<Person> {
  const res = await api.post<ApiSuccess<Person>>('/persons', payload);
  return res.data.data;
}

export async function updatePersonApi(
  id: string,
  payload: Partial<CreatePersonPayload>
): Promise<Person> {
  const res = await api.patch<ApiSuccess<Person>>(`/persons/${id}`, payload);
  return res.data.data;
}

export async function deletePersonApi(id: string): Promise<void> {
  await api.delete(`/persons/${id}`);
}
