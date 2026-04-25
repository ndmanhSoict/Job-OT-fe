import api from './axiosInstance';
import type { ApiSuccess } from '@/types/api.types';
import type { SearchQueryParams, SearchResponse, SearchSuggestItem } from '@/types/search.types';

export async function searchFullTextApi(params: SearchQueryParams): Promise<SearchResponse> {
  const res = await api.get<ApiSuccess<SearchResponse | SearchResponse['items']>>('/search', {
    params,
  });

  if (Array.isArray(res.data.data)) {
    return { items: res.data.data, meta: res.data.meta };
  }

  return { ...res.data.data, meta: res.data.data.meta ?? res.data.meta };
}

export async function fetchSearchSuggestionsApi(params: {
  q: string;
  asset_type?: SearchQueryParams['asset_type'];
}): Promise<SearchSuggestItem[]> {
  const res = await api.get<ApiSuccess<SearchSuggestItem[]>>('/search/suggest', { params });
  return res.data.data;
}
