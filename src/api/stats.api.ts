import api from './axiosInstance';
import type { StatsData } from '@/types/stats.types';
import type { ApiSuccess } from '@/types/api.types';
import type { IpAssetSummary } from '@/types/ipAsset.types';

async function getCount(params: Record<string, unknown>): Promise<number> {
  const res = await api.get<ApiSuccess<IpAssetSummary[]>>('/ip-assets', {
    params: { ...params, limit: 1 },
  });
  return res.data.meta?.total ?? 0;
}

export async function fetchStatsApi(): Promise<StatsData> {
  const now = new Date();
  const currentYear = now.getFullYear();
  const currentMonth = now.getMonth() + 1;

  const padMonth = (m: number) => String(m).padStart(2, '0');
  const daysInMonth = (y: number, m: number) => new Date(y, m, 0).getDate();

  // 1. Base call — gets total + facets (by_type, by_status)
  const baseFacetsCall = api.get<ApiSuccess<IpAssetSummary[]>>('/search', {
    params: { limit: 1 },
  });

  // 2. New this month
  const monthStart = `${currentYear}-${padMonth(currentMonth)}-01`;
  const today = now.toISOString().split('T')[0];
  const newThisMonthCall = getCount({
    application_date_from: monthStart,
    application_date_to: today,
  });

  // 3. Yearly registrations — 5 years in parallel
  const years = [
    currentYear - 4,
    currentYear - 3,
    currentYear - 2,
    currentYear - 1,
    currentYear,
  ];
  const yearlyCalls = years.map((year) =>
    getCount({
      application_date_from: `${year}-01-01`,
      application_date_to: `${year}-12-31`,
    })
  );

  // 4. Monthly grants (current year) — 12 months in parallel
  const monthlyCalls = Array.from({ length: 12 }, (_, i) => {
    const m = i + 1;
    const dim = daysInMonth(currentYear, m);
    return getCount({
      status: 'granted',
      grant_date_from: `${currentYear}-${padMonth(m)}-01`,
      grant_date_to: `${currentYear}-${padMonth(m)}-${String(dim).padStart(2, '0')}`,
    });
  });

  // Run all calls in parallel
  const [baseFacetsRes, newThisMonth, ...countResults] = await Promise.all([
    baseFacetsCall,
    newThisMonthCall,
    ...yearlyCalls,
    ...monthlyCalls,
  ]);

  const yearlyCountResults = countResults.slice(0, 5) as number[];
  const monthlyCountResults = countResults.slice(5) as number[];

  const total = baseFacetsRes.data.meta?.total ?? 0;
  const facets = baseFacetsRes.data.facets ?? {};
  const byTypeObj = facets.asset_type ?? {};
  const byStatusObj = facets.status ?? {};

  return {
    total,
    granted_count: byStatusObj.granted ?? 0,
    pending_count:
      (byStatusObj.pending_formal ?? 0) + (byStatusObj.pending_substantive ?? 0),
    new_this_month: newThisMonth as number,
    by_type: Object.entries(byTypeObj).map(([asset_type, count]) => ({
      asset_type: asset_type as StatsData['by_type'][number]['asset_type'],
      count,
    })),
    by_status: Object.entries(byStatusObj).map(([status, count]) => ({
      status: status as StatsData['by_status'][number]['status'],
      count,
    })),
    yearly_registrations: years.map((year, i) => ({
      year,
      count: yearlyCountResults[i],
    })),
    monthly_grants: Array.from({ length: 12 }, (_, i) => ({
      month: i + 1,
      count: monthlyCountResults[i],
    })),
  };
}
