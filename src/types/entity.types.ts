import type { AssetType, QueryIpAssetParams } from './ipAsset.types';
import type { PaginationMeta } from './api.types';

export type OrgType = 'company' | 'cooperative' | 'association' | 'state_agency' | 'other';

export interface ListQueryParams {
  page?: number;
  limit?: number;
  q?: string;
}

export interface Organization {
  id: string;
  org_name: string;
  org_name_en?: string;
  org_type?: OrgType;
  tax_code?: string;
  address?: string;
  district_code?: string;
  province_code?: string;
  phone?: string;
  email?: string;
  website?: string;
  created_at?: string;
  updated_at?: string;
  deleted_at?: string | null;
}

export interface CreateOrganizationPayload {
  org_name: string;
  org_name_en?: string;
  org_type?: OrgType;
  tax_code?: string;
  address?: string;
  district_code?: string;
  province_code?: string;
  phone?: string;
  email?: string;
  website?: string;
}

export interface OrganizationQueryParams extends ListQueryParams {
  org_type?: OrgType;
  province_code?: string;
}

export interface Person {
  id: string;
  full_name: string;
  full_name_en?: string;
  id_number?: string;
  nationality?: string;
  address?: string;
  district_code?: string;
  province_code?: string;
  phone?: string;
  email?: string;
  created_at?: string;
  updated_at?: string;
  deleted_at?: string | null;
}

export interface CreatePersonPayload {
  full_name: string;
  full_name_en?: string;
  id_number?: string;
  nationality?: string;
  address?: string;
  district_code?: string;
  province_code?: string;
  phone?: string;
  email?: string;
}

export interface PersonQueryParams extends ListQueryParams {
  nationality?: string;
  province_code?: string;
}

export interface CraftVillage {
  id: string;
  village_name: string;
  products: string[];
  address: string;
  district_code: string;
  recognition_number?: string;
  recognition_date?: string;
  description?: string;
  representative_image?: string;
  created_at?: string;
  updated_at?: string;
  deleted_at?: string | null;
}

export interface CreateCraftVillagePayload {
  village_name: string;
  products: string[];
  address: string;
  district_code: string;
  recognition_number?: string;
  recognition_date?: string;
  description?: string;
  representative_image?: string;
}

export interface CraftVillageQueryParams extends ListQueryParams {
  district_code?: string;
}

export interface PaginatedListResponse<T> {
  data: T[];
  meta: PaginationMeta;
}

export interface ExportQueryParams extends Pick<
  QueryIpAssetParams,
  | 'q'
  | 'asset_type'
  | 'status'
  | 'application_date_from'
  | 'application_date_to'
  | 'grant_date_from'
  | 'grant_date_to'
  | 'sort_by'
  | 'sort_order'
> {
  format?: 'excel' | 'csv';
  ids?: string;
}

export interface ImportPayload {
  file: File;
  asset_type: AssetType;
  on_duplicate?: 'skip' | 'update';
}

export interface ImportResult {
  total?: number;
  created?: number;
  updated?: number;
  skipped?: number;
  errors?: Array<{ row?: number; message: string }>;
  [key: string]: unknown;
}
