import api from './axiosInstance';
import type { ApiSuccess } from '@/types/api.types';
import type { ExportQueryParams, ImportPayload, ImportResult } from '@/types/entity.types';

export async function downloadImportTemplateApi(assetType: ImportPayload['asset_type']): Promise<Blob> {
  const res = await api.get('/import/template', {
    params: { asset_type: assetType },
    responseType: 'blob',
  });
  return res.data as Blob;
}

export async function importIpAssetsApi(payload: ImportPayload): Promise<ImportResult> {
  const formData = new FormData();
  formData.append('file', payload.file);
  formData.append('asset_type', payload.asset_type);

  if (payload.on_duplicate) {
    formData.append('on_duplicate', payload.on_duplicate);
  }

  const res = await api.post<ApiSuccess<ImportResult>>('/import', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });

  return res.data.data;
}

export async function exportIpAssetsApi(params?: ExportQueryParams): Promise<Blob> {
  const res = await api.get('/export', {
    params,
    responseType: 'blob',
  });
  return res.data as Blob;
}

export async function exportPublicIpAssetsApi(params?: ExportQueryParams): Promise<Blob> {
  const res = await api.get('/export/public', {
    params,
    responseType: 'blob',
  });
  return res.data as Blob;
}
