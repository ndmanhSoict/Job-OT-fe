import api from './axiosInstance';
import type { IpAssetSummary, QueryIpAssetParams } from '@/types/ipAsset.types';
import type { ApiSuccess, PaginationMeta } from '@/types/api.types';

export interface PatentListResponse {
  data: IpAssetSummary[];
  meta: PaginationMeta;
}

export async function fetchPatentsApi(params: QueryIpAssetParams): Promise<PatentListResponse> {
  const res = await api.get<ApiSuccess<IpAssetSummary[]>>('/ip-assets', {
    params: { ...params, asset_type: 'patent' },
  });
  return { data: res.data.data, meta: res.data.meta! };
}
