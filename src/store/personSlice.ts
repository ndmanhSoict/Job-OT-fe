import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import axios from 'axios';
import {
  createPersonApi,
  deletePersonApi,
  fetchPersonByIdApi,
  fetchPersonsApi,
  updatePersonApi,
} from '@/api/person.api';
import type {
  CreatePersonPayload,
  Person,
  PersonQueryParams,
} from '@/types/entity.types';
import type { ApiError, PaginationMeta } from '@/types/api.types';

interface PersonState {
  list: Person[];
  detail: Person | null;
  meta: PaginationMeta | null;
  loading: boolean;
  detailLoading: boolean;
  submitting: boolean;
  error: string | null;
}

const initialState: PersonState = {
  list: [],
  detail: null,
  meta: null,
  loading: false,
  detailLoading: false,
  submitting: false,
  error: null,
};

function parsePersonError(error: unknown, fallback: string) {
  if (axios.isAxiosError(error)) {
    const apiError = error.response?.data as ApiError | undefined;
    const isBrokenListApi =
      error.config?.url?.includes('/persons') &&
      error.response?.status === 422 &&
      apiError?.error?.code === 'VALIDATION_ERROR';

    if (isBrokenListApi) {
      return 'API danh sách cá nhân đang lỗi ở backend. FE đã gọi đúng `/persons`, nhưng BE trả 422 cho cả request không có query.';
    }

    return apiError?.error?.message || fallback;
  }

  return 'Lỗi kết nối. Vui lòng thử lại.';
}

export const fetchPersons = createAsyncThunk(
  'person/fetchList',
  async (params: PersonQueryParams | undefined, { rejectWithValue }) => {
    try {
      return await fetchPersonsApi(params);
    } catch (error) {
      return rejectWithValue(parsePersonError(error, 'Có lỗi xảy ra'));
    }
  }
);

export const createPerson = createAsyncThunk(
  'person/create',
  async (payload: CreatePersonPayload, { rejectWithValue }) => {
    try {
      return await createPersonApi(payload);
    } catch (error) {
      return rejectWithValue(parsePersonError(error, 'Có lỗi khi tạo cá nhân'));
    }
  }
);

export const fetchPersonById = createAsyncThunk(
  'person/fetchById',
  async (id: string, { rejectWithValue }) => {
    try {
      return await fetchPersonByIdApi(id);
    } catch (error) {
      return rejectWithValue(parsePersonError(error, 'Không tìm thấy cá nhân'));
    }
  }
);

export const updatePerson = createAsyncThunk(
  'person/update',
  async (
    { id, payload }: { id: string; payload: Partial<CreatePersonPayload> },
    { rejectWithValue }
    ) => {
    try {
      return await updatePersonApi(id, payload);
    } catch (error) {
      return rejectWithValue(parsePersonError(error, 'Có lỗi khi cập nhật'));
    }
  }
);

export const deletePerson = createAsyncThunk(
  'person/delete',
  async (id: string, { rejectWithValue }) => {
    try {
      await deletePersonApi(id);
      return id;
    } catch (error) {
      return rejectWithValue(parsePersonError(error, 'Có lỗi khi xóa'));
    }
  }
);

const personSlice = createSlice({
  name: 'person',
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
      .addCase(fetchPersons.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchPersons.fulfilled, (state, action) => {
        state.loading = false;
        state.list = action.payload.data;
        state.meta = action.payload.meta;
      })
      .addCase(fetchPersons.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      })
      .addCase(fetchPersonById.pending, (state) => {
        state.detailLoading = true;
        state.error = null;
      })
      .addCase(fetchPersonById.fulfilled, (state, action) => {
        state.detailLoading = false;
        state.detail = action.payload;
      })
      .addCase(fetchPersonById.rejected, (state, action) => {
        state.detailLoading = false;
        state.error = action.payload as string;
      })
      .addCase(createPerson.pending, (state) => {
        state.submitting = true;
        state.error = null;
      })
      .addCase(createPerson.fulfilled, (state, action) => {
        state.submitting = false;
        state.detail = action.payload;
        state.list.unshift(action.payload);
      })
      .addCase(createPerson.rejected, (state, action) => {
        state.submitting = false;
        state.error = action.payload as string;
      })
      .addCase(updatePerson.pending, (state) => {
        state.submitting = true;
        state.error = null;
      })
      .addCase(updatePerson.fulfilled, (state, action) => {
        state.submitting = false;
        state.detail = action.payload;
        const idx = state.list.findIndex((p) => p.id === action.payload.id);
        if (idx !== -1) state.list[idx] = action.payload;
      })
      .addCase(updatePerson.rejected, (state, action) => {
        state.submitting = false;
        state.error = action.payload as string;
      })
      .addCase(deletePerson.pending, (state) => {
        state.submitting = true;
        state.error = null;
      })
      .addCase(deletePerson.fulfilled, (state, action) => {
        state.submitting = false;
        state.list = state.list.filter((p) => p.id !== action.payload);
      })
      .addCase(deletePerson.rejected, (state, action) => {
        state.submitting = false;
        state.error = action.payload as string;
      });
  },
});

export const { clearError, clearDetail } = personSlice.actions;
export default personSlice.reducer;
