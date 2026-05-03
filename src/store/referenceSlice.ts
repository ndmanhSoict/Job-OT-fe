import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import axios from 'axios';
import {
  fetchCopyrightWorkTypesApi,
  fetchDistrictsApi,
  fetchIpcCodesApi,
  fetchLocarnoCodesApi,
  fetchNiceClassesApi,
  fetchProvincesApi,
  fetchViennaCodesApi,
} from '@/api/reference.api';
import type { ApiError } from '@/types/api.types';
import type { ReferenceItem } from '@/types/reference.types';

interface ReferenceState {
  provinces: ReferenceItem[];
  districts: ReferenceItem[];
  ipcCodes: ReferenceItem[];
  locarnoCodes: ReferenceItem[];
  niceClasses: ReferenceItem[];
  viennaCodes: ReferenceItem[];
  copyrightWorkTypes: ReferenceItem[];
  loading: boolean;
  error: string | null;
}

const initialState: ReferenceState = {
  provinces: [],
  districts: [],
  ipcCodes: [],
  locarnoCodes: [],
  niceClasses: [],
  viennaCodes: [],
  copyrightWorkTypes: [],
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

export const fetchProvinces = createAsyncThunk('reference/fetchProvinces', async (_, { rejectWithValue }) => {
  try {
    return await fetchProvincesApi();
  } catch (error) {
    return rejectWithValue(parseError(error, 'Không thể tải danh sách tỉnh/thành'));
  }
});

export const fetchDistricts = createAsyncThunk(
  'reference/fetchDistricts',
  async (province_code: string | undefined, { rejectWithValue }) => {
    try {
      return await fetchDistrictsApi({ province_code });
    } catch (error) {
      return rejectWithValue(parseError(error, 'Không thể tải danh sách quận/huyện'));
    }
  }
);

export const fetchIpcCodes = createAsyncThunk(
  'reference/fetchIpcCodes',
  async (q: string | undefined, { rejectWithValue }) => {
    try {
      return await fetchIpcCodesApi({ q });
    } catch (error) {
      return rejectWithValue(parseError(error, 'Không thể tải danh sách IPC'));
    }
  }
);

export const fetchLocarnoCodes = createAsyncThunk(
  'reference/fetchLocarnoCodes',
  async (_, { rejectWithValue }) => {
    try {
      return await fetchLocarnoCodesApi();
    } catch (error) {
      return rejectWithValue(parseError(error, 'Không thể tải danh sách Locarno'));
    }
  }
);

export const fetchNiceClasses = createAsyncThunk('reference/fetchNiceClasses', async (_, { rejectWithValue }) => {
  try {
    return await fetchNiceClassesApi();
  } catch (error) {
    return rejectWithValue(parseError(error, 'Không thể tải danh sách Nice'));
  }
});

export const fetchViennaCodes = createAsyncThunk('reference/fetchViennaCodes', async (_, { rejectWithValue }) => {
  try {
    return await fetchViennaCodesApi();
  } catch (error) {
    return rejectWithValue(parseError(error, 'Không thể tải danh sách Vienna'));
  }
});

export const fetchCopyrightWorkTypes = createAsyncThunk(
  'reference/fetchCopyrightWorkTypes',
  async (_, { rejectWithValue }) => {
    try {
      return await fetchCopyrightWorkTypesApi();
    } catch (error) {
      return rejectWithValue(parseError(error, 'Không thể tải loại hình tác phẩm'));
    }
  }
);

const referenceSlice = createSlice({
  name: 'reference',
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchProvinces.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchProvinces.fulfilled, (state, action) => {
        state.loading = false;
        state.provinces = action.payload;
      })
      .addCase(fetchProvinces.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      })
      .addCase(fetchDistricts.fulfilled, (state, action) => {
        state.districts = action.payload;
      })
      .addCase(fetchIpcCodes.fulfilled, (state, action) => {
        state.ipcCodes = action.payload;
      })
      .addCase(fetchLocarnoCodes.fulfilled, (state, action) => {
        state.locarnoCodes = action.payload;
      })
      .addCase(fetchNiceClasses.fulfilled, (state, action) => {
        state.niceClasses = action.payload;
      })
      .addCase(fetchViennaCodes.fulfilled, (state, action) => {
        state.viennaCodes = action.payload;
      })
      .addCase(fetchCopyrightWorkTypes.fulfilled, (state, action) => {
        state.copyrightWorkTypes = action.payload;
      });
  },
});

export default referenceSlice.reducer;
