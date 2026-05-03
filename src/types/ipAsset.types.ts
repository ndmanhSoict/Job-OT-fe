export type AssetType = 'patent' | 'design' | 'trademark' | 'copyright' | 'gi' | 'craft';

export type AssetStatus =
  | 'draft'
  | 'pending_formal'
  | 'pending_substantive'
  | 'published'
  | 'granted'
  | 'refused'
  | 'withdrawn'
  | 'lapsed';

export interface QueryIpAssetParams {
  q?: string;
  asset_type?: AssetType | AssetType[];
  status?: AssetStatus;
  application_number?: string;
  grant_number?: string;
  applicant_name?: string;
  application_date_from?: string;
  application_date_to?: string;
  grant_date_from?: string;
  grant_date_to?: string;
  expiry_date_from?: string;
  expiry_date_to?: string;
  province_code?: string;
  district_code?: string;
  ipc_code?: string;
  locarno_code?: string;
  nice_class?: number;
  page?: number;
  limit?: number;
  sort_by?: string;
  sort_order?: 'ASC' | 'DESC';
}

export interface IpAssetOwner {
  name: string;
  address?: string;
}

export interface IpAssetSummary {
  id: string;
  title: string;
  asset_type: AssetType;
  status: AssetStatus;
  application_number?: string;
  application_date?: string;
  grant_number?: string;
  grant_date?: string;
  expiry_date?: string;
  thumbnail_url?: string;
  applicant_name?: string;
  province_code?: string;
  district_code?: string;
  owner?: IpAssetOwner;
}

export interface PatentDetail {
  inventors: string[];
  ipc_codes: string[];
  abstract?: string;
}

export interface DesignDetail {
  locarno_codes: string[];
  product_description?: string;
  image_urls: string[];
}

export interface TrademarkDetail {
  nice_classes: number[];
  vienna_codes?: string[];
  trademark_type?: string;
  logo_url?: string;
}

export interface GiDetail {
  geographical_area?: string;
  product_characteristics?: string;
}

export interface CopyrightDetail {
  authors: string[];
  work_type?: string;
  sample_url?: string;
}

export interface IpAssetDetail extends IpAssetSummary {
  publication_number?: string;
  publication_date?: string;
  certificate_number?: string;
  grant_number?: string;
  expiry_date?: string;
  owners: IpAssetOwner[];
  applicant_org_id?: string;
  applicant_person_id?: string;
  internal_notes?: string;
  meta?: Record<string, unknown>;
  patent_detail?: PatentDetail;
  design_detail?: DesignDetail;
  trademark_detail?: TrademarkDetail;
  gi_detail?: GiDetail;
  copyright_detail?: CopyrightDetail;
  created_by?: string;
  created_at?: string;
  updated_at?: string;
  deleted_at?: string;
}

export interface IpAssetFormData {
  title: string;
  asset_type: AssetType;
  status: AssetStatus;
  application_number?: string;
  application_date?: string;
  publication_number?: string;
  publication_date?: string;
  certificate_number?: string;
  grant_number?: string;
  grant_date?: string;
  expiry_date?: string;
  applicant_org_id?: string;
  applicant_person_id?: string;
  applicant_name?: string;
  province_code?: string;
  district_code?: string;
  internal_notes?: string;
  meta?: Record<string, unknown>;
  owners: IpAssetOwner[];
  patent_detail?: Partial<PatentDetail>;
  design_detail?: Partial<DesignDetail>;
  trademark_detail?: Partial<TrademarkDetail>;
  gi_detail?: Partial<GiDetail>;
  copyright_detail?: Partial<CopyrightDetail>;
}

export interface AssetImage {
  id: string;
  asset_id?: string;
  image_url: string;
  original_filename?: string;
  mime_type?: string;
  file_size?: number;
  view_angle?: 'logo' | 'main' | 'front' | 'back' | 'top' | 'bottom' | 'side_left' | 'side_right' | 'perspective' | 'cross_section' | 'detail' | 'other' | null;
  sort_order?: number;
  is_primary?: boolean;
  created_at?: string;
  uploaded_by?: string | null;
}

export interface AssetDocument {
  id: string;
  asset_id?: string;
  doc_url: string;
  doc_type?: 'description' | 'claim' | 'work_sample' | 'certificate' | 'other';
  original_filename?: string;
  mime_type?: string;
  file_size?: number;
  created_at?: string;
  uploaded_by?: string | null;
}

export interface LinkCraftVillagePayload {
  relation_note?: string;
}
