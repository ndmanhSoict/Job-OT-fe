import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import axios from 'axios';
import {
  createCraftVillageApi,
  deleteCraftVillageApi,
  fetchCraftVillagesApi,
  hardDeleteCraftVillageApi,
  restoreCraftVillageApi,
  updateCraftVillageApi,
} from '@/api/craftVillage.api';
import type {
  CraftVillage,
  CraftVillageQueryParams,
  CreateCraftVillagePayload,
} from '@/types/entity.types';
import type { ApiError, PaginationMeta } from '@/types/api.types';

interface CraftVillageState {
  list: CraftVillage[];
  meta: PaginationMeta | null;
  loading: boolean;
  submitting: boolean;
  error: string | null;
}

const initialState: CraftVillageState = {
  list: [],
  meta: null,
  loading: false,
  submitting: false,
  error: null,
};

export const fetchCraftVillages = createAsyncThunk(
  'craftVillage/fetchList',
  async (params: CraftVillageQueryParams | undefined, { rejectWithValue }) => {
    try {
      return await fetchCraftVillagesApi(params);
    } catch (error) {
      if (axios.isAxiosError(error)) {
        const apiError = error.response?.data as ApiError;
        return rejectWithValue(apiError?.error?.message || 'Có lỗi xảy ra');
      }
      return rejectWithValue('Lỗi kết nối. Vui lòng thử lại.');
    }
  }
);

export const createCraftVillage = createAsyncThunk(
  'craftVillage/create',
  async (payload: CreateCraftVillagePayload, { rejectWithValue }) => {
    try {
      return await createCraftVillageApi(payload);
    } catch (error) {
      if (axios.isAxiosError(error)) {
        const apiError = error.response?.data as ApiError;
        return rejectWithValue(apiError?.error?.message || 'Có lỗi khi tạo làng nghề');
      }
      return rejectWithValue('Lỗi kết nối. Vui lòng thử lại.');
    }
  }
);

export const updateCraftVillage = createAsyncThunk(
  'craftVillage/update',
  async (
    { id, payload }: { id: string; payload: Partial<CreateCraftVillagePayload> },
    { rejectWithValue }
  ) => {
    try {
      return await updateCraftVillageApi(id, payload);
    } catch (error) {
      if (axios.isAxiosError(error)) {
        const apiError = error.response?.data as ApiError;
        return rejectWithValue(apiError?.error?.message || 'Có lỗi khi cập nhật');
      }
      return rejectWithValue('Lỗi kết nối. Vui lòng thử lại.');
    }
  }
);

export const deleteCraftVillage = createAsyncThunk(
  'craftVillage/delete',
  async (id: string, { rejectWithValue }) => {
    try {
      await deleteCraftVillageApi(id);
      return id;
    } catch (error) {
      if (axios.isAxiosError(error)) {
        const apiError = error.response?.data as ApiError;
        return rejectWithValue(apiError?.error?.message || 'Có lỗi khi xóa');
      }
      return rejectWithValue('Lỗi kết nối. Vui lòng thử lại.');
    }
  }
);

export const hardDeleteCraftVillage = createAsyncThunk(
  'craftVillage/hardDelete',
  async (id: string, { rejectWithValue }) => {
    try {
      await hardDeleteCraftVillageApi(id);
      return id;
    } catch (error) {
      if (axios.isAxiosError(error)) {
        const apiError = error.response?.data as ApiError;
        return rejectWithValue(apiError?.error?.message || 'Có lỗi khi xóa vĩnh viễn');
      }
      return rejectWithValue('Lỗi kết nối. Vui lòng thử lại.');
    }
  }
);

export const restoreCraftVillage = createAsyncThunk(
  'craftVillage/restore',
  async (id: string, { rejectWithValue }) => {
    try {
      return await restoreCraftVillageApi(id);
    } catch (error) {
      if (axios.isAxiosError(error)) {
        const apiError = error.response?.data as ApiError;
        return rejectWithValue(apiError?.error?.message || 'Có lỗi khi khôi phục');
      }
      return rejectWithValue('Lỗi kết nối. Vui lòng thử lại.');
    }
  }
);

const craftVillageSlice = createSlice({
  name: 'craftVillage',
  initialState,
  reducers: {
    clearError(state) {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchCraftVillages.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchCraftVillages.fulfilled, (state, action) => {
        state.loading = false;
        state.list = action.payload.data;
        state.meta = action.payload.meta;
      })
      .addCase(fetchCraftVillages.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      })
      .addCase(createCraftVillage.pending, (state) => {
        state.submitting = true;
        state.error = null;
      })
      .addCase(createCraftVillage.fulfilled, (state, action) => {
        state.submitting = false;
        state.list.unshift(action.payload);
      })
      .addCase(createCraftVillage.rejected, (state, action) => {
        state.submitting = false;
        state.error = action.payload as string;
      })
      .addCase(updateCraftVillage.pending, (state) => {
        state.submitting = true;
        state.error = null;
      })
      .addCase(updateCraftVillage.fulfilled, (state, action) => {
        state.submitting = false;
        const idx = state.list.findIndex((v) => v.id === action.payload.id);
        if (idx !== -1) state.list[idx] = action.payload;
      })
      .addCase(updateCraftVillage.rejected, (state, action) => {
        state.submitting = false;
        state.error = action.payload as string;
      })
      .addCase(deleteCraftVillage.pending, (state) => {
        state.submitting = true;
        state.error = null;
      })
      .addCase(deleteCraftVillage.fulfilled, (state, action) => {
        state.submitting = false;
        state.list = state.list.filter((v) => v.id !== action.payload);
      })
      .addCase(deleteCraftVillage.rejected, (state, action) => {
        state.submitting = false;
        state.error = action.payload as string;
      })
      .addCase(hardDeleteCraftVillage.pending, (state) => {
        state.submitting = true;
        state.error = null;
      })
      .addCase(hardDeleteCraftVillage.fulfilled, (state, action) => {
        state.submitting = false;
        state.list = state.list.filter((v) => v.id !== action.payload);
      })
      .addCase(hardDeleteCraftVillage.rejected, (state, action) => {
        state.submitting = false;
        state.error = action.payload as string;
      })
      .addCase(restoreCraftVillage.pending, (state) => {
        state.submitting = true;
        state.error = null;
      })
      .addCase(restoreCraftVillage.fulfilled, (state, action) => {
        state.submitting = false;
        const idx = state.list.findIndex((v) => v.id === action.payload.id);
        if (idx !== -1) state.list[idx] = action.payload;
      })
      .addCase(restoreCraftVillage.rejected, (state, action) => {
        state.submitting = false;
        state.error = action.payload as string;
      });
  },
});

export const { clearError } = craftVillageSlice.actions;
export default craftVillageSlice.reducer;
