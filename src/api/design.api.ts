import api from './axiosInstance';
import type { IpAssetSummary, QueryIpAssetParams } from '@/types/ipAsset.types';
import type { ApiSuccess, PaginationMeta } from '@/types/api.types';

export interface DesignListResponse {
  data: IpAssetSummary[];
  meta: PaginationMeta;
}

export async function fetchDesignsApi(params: QueryIpAssetParams): Promise<DesignListResponse> {
  const res = await api.get<ApiSuccess<IpAssetSummary[]>>('/ip-assets', {
    params: { ...params, asset_type: 'design' },
  });
  return { data: res.data.data, meta: res.data.meta! };
}
