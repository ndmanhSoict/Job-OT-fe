import type { AssetType, AssetStatus } from './ipAsset.types';

export interface AssetTypeCount {
  asset_type: AssetType;
  count: number;
}

export interface AssetStatusCount {
  status: AssetStatus;
  count: number;
}

export interface YearlyRegistration {
  year: number;
  count: number;
}

export interface MonthlyGrant {
  month: number;
  count: number;
}

export interface StatsData {
  total: number;
  new_this_month: number;
  pending_count: number;
  granted_count: number;
  by_type: AssetTypeCount[];
  by_status: AssetStatusCount[];
  yearly_registrations: YearlyRegistration[];
  monthly_grants: MonthlyGrant[];
}
