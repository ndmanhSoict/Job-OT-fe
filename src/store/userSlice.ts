import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import axios from 'axios';
import {
  createUserApi,
  deleteUserApi,
  fetchUsersApi,
  resetUserPasswordApi,
  toggleUserActiveApi,
  updateUserApi,
} from '@/api/user.api';
import type {
  CreateUserPayload,
  ResetPasswordPayload,
  UpdateUserPayload,
  User,
  UserQueryParams,
} from '@/types/user.types';
import type { ApiError, PaginationMeta } from '@/types/api.types';

interface UserState {
  list: User[];
  meta: PaginationMeta | null;
  loading: boolean;
  submitting: boolean;
  error: string | null;
}

const initialState: UserState = {
  list: [],
  meta: null,
  loading: false,
  submitting: false,
  error: null,
};

export const fetchUsers = createAsyncThunk(
  'user/fetchList',
  async (params: UserQueryParams | undefined, { rejectWithValue }) => {
    try {
      return await fetchUsersApi(params);
    } catch (error) {
      if (axios.isAxiosError(error)) {
        const apiError = error.response?.data as ApiError;
        return rejectWithValue(apiError?.error?.message || 'Có lỗi xảy ra');
      }
      return rejectWithValue('Lỗi kết nối. Vui lòng thử lại.');
    }
  }
);

export const createUser = createAsyncThunk(
  'user/create',
  async (payload: CreateUserPayload, { rejectWithValue }) => {
    try {
      return await createUserApi(payload);
    } catch (error) {
      if (axios.isAxiosError(error)) {
        const apiError = error.response?.data as ApiError;
        return rejectWithValue(apiError?.error?.message || 'Có lỗi khi tạo tài khoản');
      }
      return rejectWithValue('Lỗi kết nối. Vui lòng thử lại.');
    }
  }
);

export const updateUser = createAsyncThunk(
  'user/update',
  async ({ id, payload }: { id: string; payload: UpdateUserPayload }, { rejectWithValue }) => {
    try {
      return await updateUserApi(id, payload);
    } catch (error) {
      if (axios.isAxiosError(error)) {
        const apiError = error.response?.data as ApiError;
        return rejectWithValue(apiError?.error?.message || 'Có lỗi khi cập nhật');
      }
      return rejectWithValue('Lỗi kết nối. Vui lòng thử lại.');
    }
  }
);

export const deleteUser = createAsyncThunk(
  'user/delete',
  async (id: string, { rejectWithValue }) => {
    try {
      await deleteUserApi(id);
      return id;
    } catch (error) {
      if (axios.isAxiosError(error)) {
        const apiError = error.response?.data as ApiError;
        return rejectWithValue(apiError?.error?.message || 'Có lỗi khi xóa tài khoản');
      }
      return rejectWithValue('Lỗi kết nối. Vui lòng thử lại.');
    }
  }
);

export const toggleUserActive = createAsyncThunk(
  'user/toggleActive',
  async (id: string, { rejectWithValue }) => {
    try {
      const result = await toggleUserActiveApi(id);
      return { id, is_active: result.is_active };
    } catch (error) {
      if (axios.isAxiosError(error)) {
        const apiError = error.response?.data as ApiError;
        return rejectWithValue(apiError?.error?.message || 'Có lỗi khi cập nhật trạng thái');
      }
      return rejectWithValue('Lỗi kết nối. Vui lòng thử lại.');
    }
  }
);

export const resetUserPassword = createAsyncThunk(
  'user/resetPassword',
  async ({ id, payload }: { id: string; payload: ResetPasswordPayload }, { rejectWithValue }) => {
    try {
      await resetUserPasswordApi(id, payload);
      return id;
    } catch (error) {
      if (axios.isAxiosError(error)) {
        const apiError = error.response?.data as ApiError;
        return rejectWithValue(apiError?.error?.message || 'Có lỗi khi đặt lại mật khẩu');
      }
      return rejectWithValue('Lỗi kết nối. Vui lòng thử lại.');
    }
  }
);

const userSlice = createSlice({
  name: 'user',
  initialState,
  reducers: {
    clearError(state) {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchUsers.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchUsers.fulfilled, (state, action) => {
        state.loading = false;
        state.list = action.payload.data;
        state.meta = action.payload.meta;
      })
      .addCase(fetchUsers.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      })
      .addCase(createUser.pending, (state) => {
        state.submitting = true;
        state.error = null;
      })
      .addCase(createUser.fulfilled, (state, action) => {
        state.submitting = false;
        state.list.unshift(action.payload);
      })
      .addCase(createUser.rejected, (state, action) => {
        state.submitting = false;
        state.error = action.payload as string;
      })
      .addCase(updateUser.pending, (state) => {
        state.submitting = true;
        state.error = null;
      })
      .addCase(updateUser.fulfilled, (state, action) => {
        state.submitting = false;
        const idx = state.list.findIndex((u) => u.id === action.payload.id);
        if (idx !== -1) state.list[idx] = action.payload;
      })
      .addCase(updateUser.rejected, (state, action) => {
        state.submitting = false;
        state.error = action.payload as string;
      })
      .addCase(deleteUser.pending, (state) => {
        state.submitting = true;
        state.error = null;
      })
      .addCase(deleteUser.fulfilled, (state, action) => {
        state.submitting = false;
        state.list = state.list.filter((u) => u.id !== action.payload);
      })
      .addCase(deleteUser.rejected, (state, action) => {
        state.submitting = false;
        state.error = action.payload as string;
      })
      .addCase(toggleUserActive.pending, (state) => {
        state.submitting = true;
        state.error = null;
      })
      .addCase(toggleUserActive.fulfilled, (state, action) => {
        state.submitting = false;
        const idx = state.list.findIndex((u) => u.id === action.payload.id);
        if (idx !== -1) state.list[idx].is_active = action.payload.is_active;
      })
      .addCase(toggleUserActive.rejected, (state, action) => {
        state.submitting = false;
        state.error = action.payload as string;
      })
      .addCase(resetUserPassword.pending, (state) => {
        state.submitting = true;
        state.error = null;
      })
      .addCase(resetUserPassword.fulfilled, (state) => {
        state.submitting = false;
      })
      .addCase(resetUserPassword.rejected, (state, action) => {
        state.submitting = false;
        state.error = action.payload as string;
      });
  },
});

export const { clearError } = userSlice.actions;
export default userSlice.reducer;
