import api from './axiosInstance';
import type { ApiSuccess } from '@/types/api.types';
import type { IpAssetSummary, QueryIpAssetParams } from '@/types/ipAsset.types';
import type { PaginationMeta } from '@/types/api.types';
import type { SearchSuggestItem } from '@/types/search.types';

export interface SearchApiResult {
  data: IpAssetSummary[];
  meta: PaginationMeta;
}

export async function searchFullTextApi(params: QueryIpAssetParams): Promise<SearchApiResult> {
  const res = await api.get<ApiSuccess<IpAssetSummary[]>>('/search', { params });
  return {
    data: res.data.data,
    meta: res.data.meta!,
  };
}

export async function fetchSearchSuggestionsApi(params: {
  q: string;
  asset_type?: QueryIpAssetParams['asset_type'];
}): Promise<SearchSuggestItem[]> {
  if (params.q.length < 3) return [];
  const res = await api.get<ApiSuccess<SearchSuggestItem[]>>('/search/suggest', { params });
  return res.data.data;
}
