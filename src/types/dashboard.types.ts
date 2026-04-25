import type { AssetType, IpAssetSummary } from './ipAsset.types';
import type { AssetTypeCount, StatsData } from './stats.types';

export type DashboardStats = Partial<StatsData> & {
  by_status?: Array<{ status: string; count: number }>;
};

export interface ExpiringAssetsQueryParams {
  days?: number;
}

export interface TimelineQueryParams {
  year?: number;
  groupBy?: 'month' | 'quarter';
  asset_type?: AssetType;
}

export interface TimelinePoint {
  label: string;
  applications?: number;
  grants?: number;
  [key: string]: unknown;
}

export interface TopApplicantItem {
  name: string;
  count: number;
  asset_type?: AssetType;
}

export interface TopApplicantsQueryParams {
  limit?: number;
  asset_type?: string;
}

export interface TopGroupItem {
  name: string;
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
