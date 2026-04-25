import api from './axiosInstance';
import type {
  AssetDocument,
  AssetImage,
  IpAssetDetail,
  IpAssetFormData,
  IpAssetSummary,
  LinkCraftVillagePayload,
  QueryIpAssetParams,
} from '@/types/ipAsset.types';
import type { CraftVillage } from '@/types/entity.types';
import type { ApiSuccess, PaginationMeta } from '@/types/api.types';

export interface IpAssetListResponse {
  data: IpAssetSummary[];
  meta: PaginationMeta;
}

export async function fetchIpAssetsApi(params: QueryIpAssetParams): Promise<IpAssetListResponse> {
  const res = await api.get<ApiSuccess<IpAssetSummary[]>>('/ip-assets', { params });
  return { data: res.data.data, meta: res.data.meta! };
}

export async function fetchIpAssetByIdApi(id: string): Promise<IpAssetDetail> {
  const res = await api.get<ApiSuccess<IpAssetDetail>>(`/ip-assets/${id}`);
  return res.data.data;
}

export async function createIpAssetApi(payload: IpAssetFormData): Promise<IpAssetDetail> {
  const res = await api.post<ApiSuccess<IpAssetDetail>>('/ip-assets', payload);
  return res.data.data;
}

export async function updateIpAssetApi(id: string, payload: Partial<IpAssetFormData>): Promise<IpAssetDetail> {
  const res = await api.patch<ApiSuccess<IpAssetDetail>>(`/ip-assets/${id}`, payload);
  return res.data.data;
}

export async function deleteIpAssetApi(id: string): Promise<void> {
  await api.delete(`/ip-assets/${id}`);
}

export async function hardDeleteIpAssetApi(id: string): Promise<void> {
  await api.delete(`/ip-assets/${id}/hard`);
}

export async function restoreIpAssetApi(id: string): Promise<IpAssetDetail> {
  const res = await api.post<ApiSuccess<IpAssetDetail>>(`/ip-assets/${id}/restore`);
  return res.data.data;
}

export async function exportIpAssetPdfApi(id: string): Promise<Blob> {
  const res = await api.get(`/ip-assets/${id}/export-pdf`, { responseType: 'blob' });
  return res.data as Blob;
}

export async function fetchIpAssetImagesApi(id: string): Promise<AssetImage[]> {
  const res = await api.get<ApiSuccess<AssetImage[]>>(`/ip-assets/${id}/images`);
  return res.data.data;
}

export async function uploadIpAssetImageApi(
  id: string,
  payload: { file: File; image_type?: string; is_primary?: boolean }
): Promise<AssetImage> {
  const formData = new FormData();
  formData.append('file', payload.file);

  if (payload.image_type) formData.append('image_type', payload.image_type);
  if (typeof payload.is_primary === 'boolean') {
    formData.append('is_primary', String(payload.is_primary));
  }

  const res = await api.post<ApiSuccess<AssetImage>>(`/ip-assets/${id}/images`, formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });
  return res.data.data;
}

export async function deleteIpAssetImageApi(id: string, imageId: string): Promise<void> {
  await api.delete(`/ip-assets/${id}/images/${imageId}`);
}

export async function fetchIpAssetDocumentsApi(id: string): Promise<AssetDocument[]> {
  const res = await api.get<ApiSuccess<AssetDocument[]>>(`/ip-assets/${id}/documents`);
  return res.data.data;
}

export async function uploadIpAssetDocumentApi(
  id: string,
  payload: { file: File; doc_type?: AssetDocument['doc_type'] }
): Promise<AssetDocument> {
  const formData = new FormData();
  formData.append('file', payload.file);
  if (payload.doc_type) formData.append('doc_type', payload.doc_type);

  const res = await api.post<ApiSuccess<AssetDocument>>(`/ip-assets/${id}/documents`, formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });
  return res.data.data;
}

export async function deleteIpAssetDocumentApi(id: string, docId: string): Promise<void> {
  await api.delete(`/ip-assets/${id}/documents/${docId}`);
}

export async function fetchLinkedCraftVillagesApi(id: string): Promise<CraftVillage[]> {
  const res = await api.get<ApiSuccess<CraftVillage[]>>(`/ip-assets/${id}/craft-villages`);
  return res.data.data;
}

export async function linkCraftVillageToAssetApi(
  id: string,
  villageId: string,
  payload?: LinkCraftVillagePayload
): Promise<void> {
  await api.post(`/ip-assets/${id}/craft-villages/${villageId}`, payload);
}

export async function unlinkCraftVillageFromAssetApi(id: string, villageId: string): Promise<void> {
  await api.delete(`/ip-assets/${id}/craft-villages/${villageId}`);
}
