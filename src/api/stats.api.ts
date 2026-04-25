import api from './axiosInstance';
import type { StatsData } from '@/types/stats.types';
import type { ApiSuccess } from '@/types/api.types';

export async function fetchStatsApi(): Promise<StatsData> {
  const res = await api.get<ApiSuccess<StatsData>>('/ip-assets/stats');
  return res.data.data;
}
