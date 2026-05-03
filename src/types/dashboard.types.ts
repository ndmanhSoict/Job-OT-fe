import type { AssetType } from './ipAsset.types';
import type { AssetTypeCount, StatsData } from './stats.types';
import type { IpAssetSummary } from './ipAsset.types';

// Raw response from GET /dashboard/stats
export interface RawDashboardStats {
  total: number;
  by_type: Record<string, number>;
  by_status: Record<string, number>;
  expiring_soon?: number;
}

// Normalized stats used throughout the app
export type DashboardStats = StatsData & {
  expiring_soon?: number;
};

export interface ExpiringAssetsQueryParams {
  days?: number;
  page?: number;
  limit?: number;
}

export interface TimelineQueryParams {
  year?: number;
  groupBy?: 'month' | 'quarter';
  asset_type?: AssetType;
}

// Raw response from GET /dashboard/timeline
export interface RawTimelinePoint {
  period: string;
  applications: number;
  grants: number;
}

// Normalized for chart consumption
export interface TimelinePoint {
  period: string;
  label: string;
  applications: number;
  grants: number;
}

// Raw response from GET /dashboard/top-applicants
export interface RawTopApplicantItem {
  applicant_name: string;
  count: number;
  org_id?: string | null;
  person_id?: string | null;
}

export interface TopApplicantItem {
  name: string;
  count: number;
  org_id?: string | null;
  person_id?: string | null;
}

export interface TopApplicantsQueryParams {
  limit?: number;
  asset_type?: string;
}

// Raw response from GET /dashboard/top-groups
export interface RawTopGroupItem {
  district_code: string;
  district_name: string;
  count: number;
}

export interface TopGroupItem {
  name: string;
  district_code?: string;
  count: number;
}

export interface DashboardOverviewResponse {
  stats: DashboardStats;
  expiring?: IpAssetSummary[];
  timeline?: TimelinePoint[];
  topApplicants?: TopApplicantItem[];
  topGroups?: TopGroupItem[];
  byType?: AssetTypeCount[];
}
