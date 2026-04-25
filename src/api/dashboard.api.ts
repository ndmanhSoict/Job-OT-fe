import api from './axiosInstance';
import type { ApiSuccess } from '@/types/api.types';
import type {
  DashboardStats,
  ExpiringAssetsQueryParams,
  TimelinePoint,
  TimelineQueryParams,
  TopApplicantItem,
  TopApplicantsQueryParams,
  TopGroupItem,
} from '@/types/dashboard.types';
import type { IpAssetSummary } from '@/types/ipAsset.types';

export async function fetchDashboardStatsApi(): Promise<DashboardStats> {
  const res = await api.get<ApiSuccess<DashboardStats>>('/dashboard/stats');
  return res.data.data;
}

export async function fetchExpiringAssetsApi(
  params?: ExpiringAssetsQueryParams
): Promise<IpAssetSummary[]> {
  const res = await api.get<ApiSuccess<IpAssetSummary[]>>('/dashboard/expiring', { params });
  return res.data.data;
}

export async function fetchDashboardTimelineApi(
  params?: TimelineQueryParams
): Promise<TimelinePoint[]> {
  const res = await api.get<ApiSuccess<TimelinePoint[]>>('/dashboard/timeline', { params });
  return res.data.data;
}

export async function fetchTopApplicantsApi(
  params?: TopApplicantsQueryParams
): Promise<TopApplicantItem[]> {
  const res = await api.get<ApiSuccess<TopApplicantItem[]>>('/dashboard/top-applicants', {
    params,
  });
  return res.data.data;
}

export async function fetchTopGroupsApi(params?: {
  limit?: number;
}): Promise<TopGroupItem[]> {
  const res = await api.get<ApiSuccess<TopGroupItem[]>>('/dashboard/top-groups', { params });
  return res.data.data;
}
