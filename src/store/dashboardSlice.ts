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

export const fetchDashboardOverview = createAsyncThunk(
  'dashboard/fetchOverview',
  async (_, { rejectWithValue }) => {
    try {
      const [stats, expiring, timeline, topApplicants, topGroups] = await Promise.all([
        fetchDashboardStatsApi(),
        fetchExpiringAssetsApi({ days: 90 }),
        fetchDashboardTimelineApi({ groupBy: 'month' }),
        fetchTopApplicantsApi({ limit: 5 }),
        fetchTopGroupsApi({ limit: 5 }),
      ]);

      return { stats, expiring, timeline, topApplicants, topGroups };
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
