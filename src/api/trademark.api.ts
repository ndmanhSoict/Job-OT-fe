import api from './axiosInstance';
import type { IpAssetSummary, QueryIpAssetParams } from '@/types/ipAsset.types';
import type { ApiSuccess, PaginationMeta } from '@/types/api.types';

export interface TrademarkListResponse {
  data: IpAssetSummary[];
  meta: PaginationMeta;
}

export async function fetchTrademarksApi(params: QueryIpAssetParams): Promise<TrademarkListResponse> {
  const res = await api.get<ApiSuccess<IpAssetSummary[]>>('/ip-assets', {
    params: { ...params, asset_type: 'trademark' },
  });
  return { data: res.data.data, meta: res.data.meta! };
}
