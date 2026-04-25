import { createAsyncThunk, createSlice, type PayloadAction } from '@reduxjs/toolkit';
import axios from 'axios';
import { fetchIpAssetsApi } from '@/api/ipAsset.api';
import type { IpAssetSummary, QueryIpAssetParams } from '@/types/ipAsset.types';
import type { ApiError, PaginationMeta } from '@/types/api.types';

interface SearchState {
  filters: QueryIpAssetParams;
  results: IpAssetSummary[];
  meta: PaginationMeta | null;
  hasSearched: boolean;
  loading: boolean;
  error: string | null;
}

const initialState: SearchState = {
  filters: { page: 1, limit: 10 },
  results: [],
  meta: null,
  hasSearched: false,
  loading: false,
  error: null,
};

export const searchAssets = createAsyncThunk(
  'search/searchAssets',
  async (params: QueryIpAssetParams, { rejectWithValue }) => {
    try {
      return await fetchIpAssetsApi(params);
    } catch (error) {
      if (axios.isAxiosError(error)) {
        const apiError = error.response?.data as ApiError;
        return rejectWithValue(apiError?.error?.message || 'Có lỗi xảy ra khi tìm kiếm');
      }
      return rejectWithValue('Lỗi kết nối. Vui lòng thử lại.');
    }
  }
);

const searchSlice = createSlice({
  name: 'search',
  initialState,
  reducers: {
    setFilters(state, action: PayloadAction<QueryIpAssetParams>) {
      state.filters = action.payload;
    },
    resetSearch(state) {
      state.filters = { page: 1, limit: 10 };
      state.results = [];
      state.meta = null;
      state.hasSearched = false;
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(searchAssets.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(searchAssets.fulfilled, (state, action) => {
        state.loading = false;
        state.results = action.payload.data;
        state.meta = action.payload.meta ?? null;
        state.hasSearched = true;
      })
      .addCase(searchAssets.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      });
  },
});

export const { setFilters, resetSearch } = searchSlice.actions;
export default searchSlice.reducer;
