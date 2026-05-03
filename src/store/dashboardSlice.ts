import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import axios from 'axios';
import {
  fetchDashboardStatsApi,
  fetchDashboardTimelineApi,
  fetchExpiringAssetsApi,
  fetchTopApplicantsApi,
  fetchTopGroupsApi,
} from '@/api/dashboard.api';
import type {
  DashboardStats,
  TimelinePoint,
  TopApplicantItem,
  TopGroupItem,
} from '@/types/dashboard.types';
import type { ApiError } from '@/types/api.types';
import type { IpAssetSummary } from '@/types/ipAsset.types';
import type { MonthlyGrant, YearlyRegistration } from '@/types/stats.types';

interface DashboardState {
  stats: DashboardStats | null;
  expiring: IpAssetSummary[];
  timeline: TimelinePoint[];
  topApplicants: TopApplicantItem[];
  topGroups: TopGroupItem[];
  loading: boolean;
  error: string | null;
}

const initialState: DashboardState = {
  stats: null,
  expiring: [],
  timeline: [],
  topApplicants: [],
  topGroups: [],
  loading: false,
  error: null,
};

function parseError(error: unknown, fallback: string) {
  if (axios.isAxiosError(error)) {
    const apiError = error.response?.data as ApiError;
    return apiError?.error?.message || fallback;
  }
  return 'Lỗi kết nối. Vui lòng thử lại.';
}

function buildMonthlyGrants(timeline: TimelinePoint[]): MonthlyGrant[] {
  const monthlyMap = new Map<number, number>();

  timeline.forEach((item) => {
    const match = item.period.match(/^(\d{4})-(\d{2})$/);
    if (!match) return;

    const month = Number.parseInt(match[2], 10);
    if (month >= 1 && month <= 12) {
      monthlyMap.set(month, item.grants);
    }
  });

  return Array.from({ length: 12 }, (_, index) => ({
    month: index + 1,
    count: monthlyMap.get(index + 1) ?? 0,
  }));
}

function buildYearlyRegistrations(
  years: number[],
  timelinesByYear: TimelinePoint[][]
): YearlyRegistration[] {
  return years.map((year, index) => ({
    year,
    count: timelinesByYear[index]?.reduce((sum, item) => sum + item.applications, 0) ?? 0,
  }));
}

function buildNewThisMonth(timeline: TimelinePoint[]): number {
  const now = new Date();
  const currentMonth = now.getMonth() + 1;

  const currentMonthPoint = timeline.find((item) => {
    const match = item.period.match(/^(\d{4})-(\d{2})$/);
    return match ? Number.parseInt(match[2], 10) === currentMonth : false;
  });

  return currentMonthPoint?.applications ?? 0;
}

export const fetchDashboardOverview = createAsyncThunk(
  'dashboard/fetchOverview',
  async (_, { rejectWithValue }) => {
    try {
      const currentYear = new Date().getFullYear();
      const years = Array.from({ length: 5 }, (_, index) => currentYear - 4 + index);

      const [stats, expiring, timeline, topApplicants, topGroups, timelinesByYear] = await Promise.all([
        fetchDashboardStatsApi(),
        fetchExpiringAssetsApi({ days: 90 }),
        fetchDashboardTimelineApi({ groupBy: 'month' }),
        fetchTopApplicantsApi({ limit: 5 }),
        fetchTopGroupsApi({ limit: 5 }),
        Promise.all(years.map((year) => fetchDashboardTimelineApi({ year, groupBy: 'month' }))),
      ]);

      const enrichedStats: DashboardStats = {
        ...stats,
        new_this_month: buildNewThisMonth(timeline),
        monthly_grants: buildMonthlyGrants(timeline),
        yearly_registrations: buildYearlyRegistrations(years, timelinesByYear),
      };

      return { stats: enrichedStats, expiring, timeline, topApplicants, topGroups };
    } catch (error) {
      return rejectWithValue(parseError(error, 'Không thể tải dữ liệu dashboard'));
    }
  }
);

const dashboardSlice = createSlice({
  name: 'dashboard',
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchDashboardOverview.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchDashboardOverview.fulfilled, (state, action) => {
        state.loading = false;
        state.stats = action.payload.stats;
        state.expiring = action.payload.expiring;
        state.timeline = action.payload.timeline;
        state.topApplicants = action.payload.topApplicants;
        state.topGroups = action.payload.topGroups;
      })
      .addCase(fetchDashboardOverview.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      });
  },
});

export default dashboardSlice.reducer;
