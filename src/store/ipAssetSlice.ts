import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import axios from 'axios';
import {
  fetchIpAssetDocumentsApi,
  fetchIpAssetsApi,
  fetchIpAssetByIdApi,
  fetchIpAssetImagesApi,
  fetchLinkedCraftVillagesApi,
  createIpAssetApi,
  updateIpAssetApi,
  deleteIpAssetApi,
  hardDeleteIpAssetApi,
  restoreIpAssetApi,
  uploadIpAssetDocumentApi,
  uploadIpAssetImageApi,
} from '@/api/ipAsset.api';
import type {
  AssetDocument,
  AssetImage,
  IpAssetDetail,
  IpAssetFormData,
  IpAssetSummary,
  QueryIpAssetParams,
} from '@/types/ipAsset.types';
import type { CraftVillage } from '@/types/entity.types';
import type { ApiError, PaginationMeta } from '@/types/api.types';

interface IpAssetState {
  list: IpAssetSummary[];
  detail: IpAssetDetail | null;
  detailImages: AssetImage[];
  detailDocuments: AssetDocument[];
  detailCraftVillages: CraftVillage[];
  meta: PaginationMeta | null;
  loading: boolean;
  detailLoading: boolean;
  submitting: boolean;
  error: string | null;
}

const initialState: IpAssetState = {
  list: [],
  detail: null,
  detailImages: [],
  detailDocuments: [],
  detailCraftVillages: [],
  meta: null,
  loading: false,
  detailLoading: false,
  submitting: false,
  error: null,
};

export const fetchIpAssets = createAsyncThunk(
  'ipAsset/fetchList',
  async (params: QueryIpAssetParams, { rejectWithValue }) => {
    try {
      return await fetchIpAssetsApi(params);
    } catch (error) {
      if (axios.isAxiosError(error)) {
        const apiError = error.response?.data as ApiError;
        return rejectWithValue(apiError?.error?.message || 'Có lỗi xảy ra');
      }
      return rejectWithValue('Lỗi kết nối. Vui lòng thử lại.');
    }
  }
);

export const fetchIpAssetById = createAsyncThunk(
  'ipAsset/fetchById',
  async (id: string, { rejectWithValue }) => {
    try {
      const [detail, images, documents, craftVillages] = await Promise.all([
        fetchIpAssetByIdApi(id),
        fetchIpAssetImagesApi(id).catch(() => []),
        fetchIpAssetDocumentsApi(id).catch(() => []),
        fetchLinkedCraftVillagesApi(id).catch(() => []),
      ]);
      return { detail, images, documents, craftVillages };
    } catch (error) {
      if (axios.isAxiosError(error)) {
        const apiError = error.response?.data as ApiError;
        return rejectWithValue(apiError?.error?.message || 'Không tìm thấy tài sản');
      }
      return rejectWithValue('Lỗi kết nối. Vui lòng thử lại.');
    }
  }
);

export const createIpAsset = createAsyncThunk(
  'ipAsset/create',
  async (payload: IpAssetFormData, { rejectWithValue }) => {
    try {
      return await createIpAssetApi(payload);
    } catch (error) {
      if (axios.isAxiosError(error)) {
        const apiError = error.response?.data as ApiError;
        return rejectWithValue(apiError?.error?.message || 'Có lỗi khi tạo tài sản');
      }
      return rejectWithValue('Lỗi kết nối. Vui lòng thử lại.');
    }
  }
);

export const updateIpAsset = createAsyncThunk(
  'ipAsset/update',
  async ({ id, payload }: { id: string; payload: Partial<IpAssetFormData> }, { rejectWithValue }) => {
    try {
      return await updateIpAssetApi(id, payload);
    } catch (error) {
      if (axios.isAxiosError(error)) {
        const apiError = error.response?.data as ApiError;
        return rejectWithValue(apiError?.error?.message || 'Có lỗi khi cập nhật');
      }
      return rejectWithValue('Lỗi kết nối. Vui lòng thử lại.');
    }
  }
);

export const deleteIpAsset = createAsyncThunk(
  'ipAsset/delete',
  async (id: string, { rejectWithValue }) => {
    try {
      await deleteIpAssetApi(id);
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

export const hardDeleteIpAsset = createAsyncThunk(
  'ipAsset/hardDelete',
  async (id: string, { rejectWithValue }) => {
    try {
      await hardDeleteIpAssetApi(id);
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

export const restoreIpAsset = createAsyncThunk(
  'ipAsset/restore',
  async (id: string, { rejectWithValue }) => {
    try {
      await restoreIpAssetApi(id);
      return id;
    } catch (error) {
      if (axios.isAxiosError(error)) {
        const apiError = error.response?.data as ApiError;
        return rejectWithValue(apiError?.error?.message || 'Có lỗi khi khôi phục');
      }
      return rejectWithValue('Lỗi kết nối. Vui lòng thử lại.');
    }
  }
);

export const uploadIpAssetImage = createAsyncThunk(
  'ipAsset/uploadImage',
  async (
    payload: { id: string; file: File; image_type?: string; is_primary?: boolean },
    { rejectWithValue }
  ) => {
    try {
      return await uploadIpAssetImageApi(payload.id, payload);
    } catch (error) {
      if (axios.isAxiosError(error)) {
        const apiError = error.response?.data as ApiError;
        return rejectWithValue(apiError?.error?.message || 'Có lỗi khi tải ảnh lên');
      }
      return rejectWithValue('Lỗi kết nối. Vui lòng thử lại.');
    }
  }
);

export const uploadIpAssetDocument = createAsyncThunk(
  'ipAsset/uploadDocument',
  async (payload: { id: string; file: File; doc_type?: AssetDocument['doc_type'] }, { rejectWithValue }) => {
    try {
      return await uploadIpAssetDocumentApi(payload.id, payload);
    } catch (error) {
      if (axios.isAxiosError(error)) {
        const apiError = error.response?.data as ApiError;
        return rejectWithValue(apiError?.error?.message || 'Có lỗi khi tải tài liệu lên');
      }
      return rejectWithValue('Lỗi kết nối. Vui lòng thử lại.');
    }
  }
);

const ipAssetSlice = createSlice({
  name: 'ipAsset',
  initialState,
  reducers: {
    clearDetail(state) {
      state.detail = null;
      state.detailImages = [];
      state.detailDocuments = [];
      state.detailCraftVillages = [];
    },
    clearError(state) {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchIpAssets.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchIpAssets.fulfilled, (state, action) => {
        state.loading = false;
        state.list = action.payload.data;
        state.meta = action.payload.meta;
      })
      .addCase(fetchIpAssets.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      })
      .addCase(fetchIpAssetById.pending, (state) => {
        state.detailLoading = true;
        state.error = null;
      })
      .addCase(fetchIpAssetById.fulfilled, (state, action) => {
        state.detailLoading = false;
        state.detail = action.payload.detail;
        state.detailImages = action.payload.images;
        state.detailDocuments = action.payload.documents;
        state.detailCraftVillages = action.payload.craftVillages;
      })
      .addCase(fetchIpAssetById.rejected, (state, action) => {
        state.detailLoading = false;
        state.error = action.payload as string;
      })
      .addCase(createIpAsset.pending, (state) => {
        state.submitting = true;
        state.error = null;
      })
      .addCase(createIpAsset.fulfilled, (state, action) => {
        state.submitting = false;
        state.detail = action.payload;
        state.list.unshift(action.payload);
      })
      .addCase(createIpAsset.rejected, (state, action) => {
        state.submitting = false;
        state.error = action.payload as string;
      })
      .addCase(updateIpAsset.pending, (state) => {
        state.submitting = true;
        state.error = null;
      })
      .addCase(updateIpAsset.fulfilled, (state, action) => {
        state.submitting = false;
        state.detail = action.payload;
        state.list = state.list.map((item) => (item.id === action.payload.id ? action.payload : item));
      })
      .addCase(updateIpAsset.rejected, (state, action) => {
        state.submitting = false;
        state.error = action.payload as string;
      })
      .addCase(deleteIpAsset.pending, (state) => {
        state.submitting = true;
      })
      .addCase(deleteIpAsset.fulfilled, (state, action) => {
        state.submitting = false;
        state.list = state.list.filter((item) => item.id !== action.payload);
      })
      .addCase(deleteIpAsset.rejected, (state, action) => {
        state.submitting = false;
        state.error = action.payload as string;
      })
      .addCase(hardDeleteIpAsset.pending, (state) => {
        state.submitting = true;
      })
      .addCase(hardDeleteIpAsset.fulfilled, (state, action) => {
        state.submitting = false;
        state.list = state.list.filter((item) => item.id !== action.payload);
      })
      .addCase(hardDeleteIpAsset.rejected, (state, action) => {
        state.submitting = false;
        state.error = action.payload as string;
      })
      .addCase(restoreIpAsset.pending, (state) => {
        state.submitting = true;
      })
      .addCase(restoreIpAsset.fulfilled, (state) => {
        state.submitting = false;
      })
      .addCase(restoreIpAsset.rejected, (state, action) => {
        state.submitting = false;
        state.error = action.payload as string;
      })
      .addCase(uploadIpAssetImage.pending, (state) => {
        state.submitting = true;
        state.error = null;
      })
      .addCase(uploadIpAssetImage.fulfilled, (state, action) => {
        state.submitting = false;
        state.detailImages.unshift(action.payload);
      })
      .addCase(uploadIpAssetImage.rejected, (state, action) => {
        state.submitting = false;
        state.error = action.payload as string;
      })
      .addCase(uploadIpAssetDocument.pending, (state) => {
        state.submitting = true;
        state.error = null;
      })
      .addCase(uploadIpAssetDocument.fulfilled, (state, action) => {
        state.submitting = false;
        state.detailDocuments.unshift(action.payload);
      })
      .addCase(uploadIpAssetDocument.rejected, (state, action) => {
        state.submitting = false;
        state.error = action.payload as string;
      });
  },
});

export const { clearDetail, clearError } = ipAssetSlice.actions;
export default ipAssetSlice.reducer;
