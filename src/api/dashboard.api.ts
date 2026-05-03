import api from './axiosInstance';
import type { ApiSuccess } from '@/types/api.types';
import type {
  DashboardStats,
  ExpiringAssetsQueryParams,
  RawDashboardStats,
  RawTimelinePoint,
  RawTopApplicantItem,
  RawTopGroupItem,
  TimelinePoint,
  TimelineQueryParams,
  TopApplicantItem,
  TopApplicantsQueryParams,
  TopGroupItem,
} from '@/types/dashboard.types';
import type { IpAssetSummary } from '@/types/ipAsset.types';
import type { AssetType, AssetStatus } from '@/types/ipAsset.types';

function normalizeStats(raw: RawDashboardStats): DashboardStats {
  const byType = Object.entries(raw.by_type ?? {}).map(([asset_type, count]) => ({
    asset_type: asset_type as AssetType,
    count,
  }));
  const byStatus = Object.entries(raw.by_status ?? {}).map(([status, count]) => ({
    status: status as AssetStatus,
    count,
  }));

  return {
    total: raw.total,
    granted_count: raw.by_status?.granted ?? 0,
    pending_count:
      (raw.by_status?.pending_formal ?? 0) + (raw.by_status?.pending_substantive ?? 0),
    new_this_month: 0,
    by_type: byType,
    by_status: byStatus,
    yearly_registrations: [],
    monthly_grants: [],
    expiring_soon: raw.expiring_soon,
  };
}

function normalizeTimeline(raw: RawTimelinePoint[]): TimelinePoint[] {
  return raw.map((item) => ({
    period: item.period,
    label: item.period,
    applications: item.applications,
    grants: item.grants,
  }));
}

function normalizeTopApplicants(raw: RawTopApplicantItem[]): TopApplicantItem[] {
  return raw.map((item) => ({
    name: item.applicant_name,
    count: item.count,
    org_id: item.org_id,
    person_id: item.person_id,
  }));
}

function normalizeTopGroups(raw: RawTopGroupItem[]): TopGroupItem[] {
  return raw.map((item) => ({
    name: item.district_name,
    district_code: item.district_code,
    count: item.count,
  }));
}

export async function fetchDashboardStatsApi(): Promise<DashboardStats> {
  const res = await api.get<ApiSuccess<RawDashboardStats>>('/dashboard/stats');
  return normalizeStats(res.data.data);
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
  const res = await api.get<ApiSuccess<RawTimelinePoint[]>>('/dashboard/timeline', { params });
  return normalizeTimeline(res.data.data);
}

export async function fetchTopApplicantsApi(
  params?: TopApplicantsQueryParams
): Promise<TopApplicantItem[]> {
  const res = await api.get<ApiSuccess<RawTopApplicantItem[]>>('/dashboard/top-applicants', {
    params,
  });
  return normalizeTopApplicants(res.data.data);
}

export async function fetchTopGroupsApi(params?: { limit?: number }): Promise<TopGroupItem[]> {
  const res = await api.get<ApiSuccess<RawTopGroupItem[]>>('/dashboard/top-groups', { params });
  return normalizeTopGroups(res.data.data);
}
