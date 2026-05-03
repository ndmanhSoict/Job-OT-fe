import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import axios from 'axios';
import {
  createOrganizationApi,
  deleteOrganizationApi,
  fetchOrganizationByIdApi,
  fetchOrganizationsApi,
  updateOrganizationApi,
} from '@/api/organization.api';
import type {
  CreateOrganizationPayload,
  Organization,
  OrganizationQueryParams,
} from '@/types/entity.types';
import type { ApiError, PaginationMeta } from '@/types/api.types';

interface OrganizationState {
  list: Organization[];
  detail: Organization | null;
  meta: PaginationMeta | null;
  loading: boolean;
  detailLoading: boolean;
  submitting: boolean;
  error: string | null;
}

const initialState: OrganizationState = {
  list: [],
  detail: null,
  meta: null,
  loading: false,
  detailLoading: false,
  submitting: false,
  error: null,
};

function parseOrganizationError(error: unknown, fallback: string) {
  if (axios.isAxiosError(error)) {
    const apiError = error.response?.data as ApiError | undefined;
    const isBrokenListApi =
      error.config?.url?.includes('/organizations') &&
      error.response?.status === 422 &&
      apiError?.error?.code === 'VALIDATION_ERROR';

    if (isBrokenListApi) {
      return 'API danh sách tổ chức đang lỗi ở backend. FE đã gọi đúng `/organizations`, nhưng BE trả 422 cho cả request không có query.';
    }

    return apiError?.error?.message || fallback;
  }

  return 'Lỗi kết nối. Vui lòng thử lại.';
}

export const fetchOrganizations = createAsyncThunk(
  'organization/fetchList',
  async (params: OrganizationQueryParams | undefined, { rejectWithValue }) => {
    try {
      return await fetchOrganizationsApi(params);
    } catch (error) {
      return rejectWithValue(parseOrganizationError(error, 'Có lỗi xảy ra'));
    }
  }
);

export const createOrganization = createAsyncThunk(
  'organization/create',
  async (payload: CreateOrganizationPayload, { rejectWithValue }) => {
    try {
      return await createOrganizationApi(payload);
    } catch (error) {
      return rejectWithValue(parseOrganizationError(error, 'Có lỗi khi tạo tổ chức'));
    }
  }
);

export const fetchOrganizationById = createAsyncThunk(
  'organization/fetchById',
  async (id: string, { rejectWithValue }) => {
    try {
      return await fetchOrganizationByIdApi(id);
    } catch (error) {
      return rejectWithValue(parseOrganizationError(error, 'Không tìm thấy tổ chức'));
    }
  }
);

export const updateOrganization = createAsyncThunk(
  'organization/update',
  async (
    { id, payload }: { id: string; payload: Partial<CreateOrganizationPayload> },
    { rejectWithValue }
    ) => {
    try {
      return await updateOrganizationApi(id, payload);
    } catch (error) {
      return rejectWithValue(parseOrganizationError(error, 'Có lỗi khi cập nhật'));
    }
  }
);

export const deleteOrganization = createAsyncThunk(
  'organization/delete',
  async (id: string, { rejectWithValue }) => {
    try {
      await deleteOrganizationApi(id);
      return id;
    } catch (error) {
      return rejectWithValue(parseOrganizationError(error, 'Có lỗi khi xóa tổ chức'));
    }
  }
);

const organizationSlice = createSlice({
  name: 'organization',
  initialState,
  reducers: {
    clearError(state) {
      state.error = null;
    },
    clearDetail(state) {
      state.detail = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchOrganizations.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchOrganizations.fulfilled, (state, action) => {
        state.loading = false;
        state.list = action.payload.data;
        state.meta = action.payload.meta;
      })
      .addCase(fetchOrganizations.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      })
      .addCase(fetchOrganizationById.pending, (state) => {
        state.detailLoading = true;
        state.error = null;
      })
      .addCase(fetchOrganizationById.fulfilled, (state, action) => {
        state.detailLoading = false;
        state.detail = action.payload;
      })
      .addCase(fetchOrganizationById.rejected, (state, action) => {
        state.detailLoading = false;
        state.error = action.payload as string;
      })
      .addCase(createOrganization.pending, (state) => {
        state.submitting = true;
        state.error = null;
      })
      .addCase(createOrganization.fulfilled, (state, action) => {
        state.submitting = false;
        state.detail = action.payload;
        state.list.unshift(action.payload);
      })
      .addCase(createOrganization.rejected, (state, action) => {
        state.submitting = false;
        state.error = action.payload as string;
      })
      .addCase(updateOrganization.pending, (state) => {
        state.submitting = true;
        state.error = null;
      })
      .addCase(updateOrganization.fulfilled, (state, action) => {
        state.submitting = false;
        state.detail = action.payload;
        const idx = state.list.findIndex((o) => o.id === action.payload.id);
        if (idx !== -1) state.list[idx] = action.payload;
      })
      .addCase(updateOrganization.rejected, (state, action) => {
        state.submitting = false;
        state.error = action.payload as string;
      })
      .addCase(deleteOrganization.pending, (state) => {
        state.submitting = true;
        state.error = null;
      })
      .addCase(deleteOrganization.fulfilled, (state, action) => {
        state.submitting = false;
        state.list = state.list.filter((o) => o.id !== action.payload);
      })
      .addCase(deleteOrganization.rejected, (state, action) => {
        state.submitting = false;
        state.error = action.payload as string;
      });
  },
});

export const { clearError, clearDetail } = organizationSlice.actions;
export default organizationSlice.reducer;
