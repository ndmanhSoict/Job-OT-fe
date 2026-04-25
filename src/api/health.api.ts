import api from './axiosInstance';
import type { ApiSuccess } from '@/types/api.types';

export interface HealthResponse {
  status?: string;
  message?: string;
  [key: string]: unknown;
}

export async function fetchHealthApi(): Promise<HealthResponse> {
  const res = await api.get<ApiSuccess<HealthResponse>>('/health');
  return res.data.data;
}
