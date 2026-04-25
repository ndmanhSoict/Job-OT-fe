import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import axios from 'axios';
import {
  changePasswordApi,
  getCurrentUserApi,
  loginApi,
  logoutApi,
  refreshTokenApi,
} from '@/api/auth.api';
import type { ApiError } from '@/types/api.types';
import type { ChangePasswordPayload, LoginPayload, UserRole } from '@/types/user.types';
import {
  clearStoredAuth,
  getStoredAccessToken,
  getStoredRefreshToken,
  getStoredUser,
  setStoredAuth,
  updateStoredAccessToken,
  updateStoredRefreshToken,
} from '@/utils/authStorage';

interface AuthUser {
  id: string;
  username: string;
  email?: string;
  full_name?: string;
  role: UserRole;
}

interface AuthState {
  accessToken: string | null;
  refreshToken: string | null;
  user: AuthUser | null;
  isAuthenticated: boolean;
  loading: boolean;
  initialized: boolean;
  error: string | null;
}

function loadAuthFromStorage(): Pick<
  AuthState,
  'accessToken' | 'refreshToken' | 'user' | 'isAuthenticated'
> {
  const accessToken = getStoredAccessToken();
  const refreshToken = getStoredRefreshToken();
  const user = getStoredUser();

  if (accessToken && refreshToken && user) {
    return {
      accessToken,
      refreshToken,
      user,
      isAuthenticated: true,
    };
  }

  return {
    accessToken: null,
    refreshToken: null,
    user: null,
    isAuthenticated: false,
  };
}

const initialState: AuthState = {
  ...loadAuthFromStorage(),
  loading: false,
  initialized: false,
  error: null,
};

function parseAuthError(error: unknown, fallback: string) {
  if (axios.isAxiosError(error)) {
    const apiError = error.response?.data as ApiError;
    return apiError?.error?.message || fallback;
  }

  return 'Lỗi kết nối. Vui lòng thử lại.';
}

export const initializeAuth = createAsyncThunk(
  'auth/initialize',
  async (_, { rejectWithValue }) => {
    const storedRefreshToken = getStoredRefreshToken();
    const storedAccessToken = getStoredAccessToken();
    const storedUser = getStoredUser();

    if (!storedRefreshToken && !storedAccessToken) {
      return {
        accessToken: null,
        refreshToken: null,
        user: null,
        isAuthenticated: false,
      };
    }

    try {
      let accessToken = storedAccessToken;
      let refreshToken = storedRefreshToken;

      if (!accessToken && refreshToken) {
        const refreshed = await refreshTokenApi(refreshToken);
        accessToken = refreshed.accessToken;
        refreshToken = refreshed.refreshToken;
      }

      if (!accessToken || !refreshToken) {
        clearStoredAuth();
        return {
          accessToken: null,
          refreshToken: null,
          user: null,
          isAuthenticated: false,
        };
      }

      updateStoredAccessToken(accessToken);
      const user = await getCurrentUserApi();
      setStoredAuth({ accessToken, refreshToken, user });

      return {
        accessToken,
        refreshToken,
        user,
        isAuthenticated: true,
      };
    } catch (error) {
      clearStoredAuth();

      if (!storedUser) {
        return {
          accessToken: null,
          refreshToken: null,
          user: null,
          isAuthenticated: false,
        };
      }

      return rejectWithValue(parseAuthError(error, 'Phiên đăng nhập đã hết hạn'));
    }
  }
);

export const login = createAsyncThunk(
  'auth/login',
  async (payload: LoginPayload, { rejectWithValue }) => {
    try {
      return await loginApi(payload);
    } catch (error) {
      return rejectWithValue(parseAuthError(error, 'Sai tên đăng nhập hoặc mật khẩu'));
    }
  }
);

export const logoutThunk = createAsyncThunk(
  'auth/logout',
  async (_, { getState }) => {
    const state = getState() as { auth: AuthState };
    const refreshToken = state.auth.refreshToken ?? getStoredRefreshToken();

    try {
      if (refreshToken) {
        await logoutApi(refreshToken);
      }
    } catch {
      // ignore logout errors
    } finally {
      clearStoredAuth();
    }
  }
);

export const refreshAccessToken = createAsyncThunk(
  'auth/refreshAccessToken',
  async (refreshToken: string, { rejectWithValue }) => {
    try {
      return await refreshTokenApi(refreshToken);
    } catch (error) {
      return rejectWithValue(parseAuthError(error, 'Không thể làm mới phiên đăng nhập'));
    }
  }
);

export const verifyCurrentUser = createAsyncThunk(
  'auth/verifyCurrentUser',
  async (_, { rejectWithValue }) => {
    try {
      return await getCurrentUserApi();
    } catch (error) {
      return rejectWithValue(parseAuthError(error, 'Không thể xác minh tài khoản'));
    }
  }
);

export const changePassword = createAsyncThunk(
  'auth/changePassword',
  async (payload: ChangePasswordPayload, { rejectWithValue }) => {
    try {
      await changePasswordApi(payload);
    } catch (error) {
      return rejectWithValue(parseAuthError(error, 'Đổi mật khẩu thất bại'));
    }
  }
);

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    logout(state) {
      state.accessToken = null;
      state.refreshToken = null;
      state.user = null;
      state.isAuthenticated = false;
      state.loading = false;
      state.initialized = true;
      state.error = null;
      clearStoredAuth();
    },
    clearError(state) {
      state.error = null;
    },
    setCredentials(
      state,
      action: {
        payload: { accessToken: string; refreshToken?: string; user?: AuthUser | null };
        type: string;
      }
    ) {
      state.accessToken = action.payload.accessToken;
      if (action.payload.refreshToken) {
        state.refreshToken = action.payload.refreshToken;
      }
      if (typeof action.payload.user !== 'undefined') {
        state.user = action.payload.user;
      }
      state.isAuthenticated = Boolean(state.accessToken && state.refreshToken);
      state.initialized = true;

      if (state.accessToken && state.refreshToken && state.user) {
        setStoredAuth({
          accessToken: state.accessToken,
          refreshToken: state.refreshToken,
          user: state.user,
        });
      } else if (state.accessToken) {
        updateStoredAccessToken(state.accessToken);
      }
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(initializeAuth.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(initializeAuth.fulfilled, (state, action) => {
        state.loading = false;
        state.initialized = true;
        state.accessToken = action.payload.accessToken;
        state.refreshToken = action.payload.refreshToken;
        state.user = action.payload.user;
        state.isAuthenticated = action.payload.isAuthenticated;
      })
      .addCase(initializeAuth.rejected, (state, action) => {
        state.loading = false;
        state.initialized = true;
        state.accessToken = null;
        state.refreshToken = null;
        state.user = null;
        state.isAuthenticated = false;
        state.error = action.payload as string;
      })
      .addCase(login.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(login.fulfilled, (state, action) => {
        state.loading = false;
        state.initialized = true;
        state.accessToken = action.payload.accessToken;
        state.refreshToken = action.payload.refreshToken;
        state.user = action.payload.user;
        state.isAuthenticated = true;
        setStoredAuth({
          accessToken: action.payload.accessToken,
          refreshToken: action.payload.refreshToken,
          user: action.payload.user,
        });
      })
      .addCase(login.rejected, (state, action) => {
        state.loading = false;
        state.initialized = true;
        state.error = action.payload as string;
      })
      .addCase(logoutThunk.fulfilled, (state) => {
        state.accessToken = null;
        state.refreshToken = null;
        state.user = null;
        state.isAuthenticated = false;
        state.loading = false;
        state.initialized = true;
      })
      .addCase(refreshAccessToken.fulfilled, (state, action) => {
        state.accessToken = action.payload.accessToken;
        state.refreshToken = action.payload.refreshToken;
        state.isAuthenticated = true;
        updateStoredAccessToken(action.payload.accessToken);
        updateStoredRefreshToken(action.payload.refreshToken);
      })
      .addCase(refreshAccessToken.rejected, (state) => {
        state.accessToken = null;
        state.refreshToken = null;
        state.user = null;
        state.isAuthenticated = false;
      })
      .addCase(verifyCurrentUser.fulfilled, (state, action) => {
        state.user = action.payload;
        state.isAuthenticated = Boolean(state.accessToken && state.refreshToken);
        if (state.accessToken && state.refreshToken) {
          setStoredAuth({
            accessToken: state.accessToken,
            refreshToken: state.refreshToken,
            user: action.payload,
          });
        }
      })
      .addCase(verifyCurrentUser.rejected, (state, action) => {
        state.error = action.payload as string;
      })
      .addCase(changePassword.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(changePassword.fulfilled, (state) => {
        state.loading = false;
      })
      .addCase(changePassword.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      });
  },
});

export const { logout, clearError, setCredentials } = authSlice.actions;
export default authSlice.reducer;
