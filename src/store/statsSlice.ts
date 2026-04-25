import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import axios from 'axios';
import { fetchStatsApi } from '@/api/stats.api';
import type { StatsData } from '@/types/stats.types';
import type { ApiError } from '@/types/api.types';

interface StatsState {
  data: StatsData | null;
  loading: boolean;
  error: string | null;
}

const initialState: StatsState = {
  data: null,
  loading: false,
  error: null,
};

export const fetchStats = createAsyncThunk('stats/fetch', async (_, { rejectWithValue }) => {
  try {
    return await fetchStatsApi();
  } catch (error) {
    if (axios.isAxiosError(error)) {
      const apiError = error.response?.data as ApiError;
      return rejectWithValue(apiError?.error?.message || 'Có lỗi khi tải thống kê');
    }
    return rejectWithValue('Lỗi kết nối. Vui lòng thử lại.');
  }
});

const statsSlice = createSlice({
  name: 'stats',
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchStats.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchStats.fulfilled, (state, action) => {
        state.loading = false;
        state.data = action.payload;
      })
      .addCase(fetchStats.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      });
  },
});

export default statsSlice.reducer;
