import type { AssetStatus, AssetType, IpAssetSummary } from './ipAsset.types';
import type { PaginationMeta } from './api.types';

export interface SearchFacetItem {
  key: string;
  label?: string;
  count: number;
}

export interface SearchHighlight {
  field: string;
  snippets: string[];
}

export interface SearchResultItem extends IpAssetSummary {
  highlights?: SearchHighlight[];
}

export interface SearchFacetGroup {
  name: string;
  items: SearchFacetItem[];
}

export interface SearchResponse {
  items: SearchResultItem[];
  facets?: SearchFacetGroup[];
  meta?: PaginationMeta;
}

export interface SearchSuggestItem {
  id?: string;
  title: string;
  asset_type?: AssetType;
}

export interface SearchQueryParams {
  q?: string;
  asset_type?: AssetType | AssetType[];
  status?: AssetStatus;
  district_code?: string;
  application_date_from?: string;
  application_date_to?: string;
  page?: number;
  limit?: number;
}
