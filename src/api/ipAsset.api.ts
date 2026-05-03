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
import type {
  CopyrightDetail,
  DesignDetail,
  GiDetail,
  IpAssetOwner,
  PatentDetail,
  TrademarkDetail,
} from '@/types/ipAsset.types';

type IpAssetRequestPayload = Omit<
  IpAssetFormData,
  'patent_detail' | 'design_detail' | 'trademark_detail' | 'gi_detail' | 'copyright_detail'
> & {
  patent_detail?: Partial<PatentDetail>;
  design_detail?: Partial<DesignDetail>;
  trademark_detail?: Partial<TrademarkDetail>;
  gi_detail?: Partial<GiDetail>;
  copyright_detail?: Partial<CopyrightDetail>;
};

function asStringArray(value: unknown): string[] {
  if (!Array.isArray(value)) return [];
  return value.filter((item): item is string => typeof item === 'string' && item.length > 0);
}

function asNumberArray(value: unknown): number[] {
  if (!Array.isArray(value)) return [];
  return value
    .map((item) => (typeof item === 'number' ? item : Number(item)))
    .filter((item) => Number.isFinite(item));
}

function asOwners(value: unknown): IpAssetOwner[] {
  if (!Array.isArray(value)) return [];

  return value
    .map<IpAssetOwner | null>((item) => {
      if (!item || typeof item !== 'object') return null;
      const owner = item as Record<string, unknown>;
      const name = typeof owner.name === 'string' ? owner.name : undefined;
      if (!name) return null;

      return {
        name,
        address: typeof owner.address === 'string' ? owner.address : undefined,
      };
    })
    .filter((item): item is IpAssetOwner => item !== null);
}

function normalizePatentDetail(meta: Record<string, unknown>): PatentDetail | undefined {
  const ipcCodes = asStringArray(meta.ipc_codes);
  const inventors = asStringArray(meta.inventors);
  const abstract =
    typeof meta.abstract === 'string'
      ? meta.abstract
      : typeof meta.patent_abstract === 'string'
        ? meta.patent_abstract
        : undefined;

  if (ipcCodes.length === 0 && inventors.length === 0 && !abstract) return undefined;

  return {
    ipc_codes: ipcCodes,
    inventors,
    abstract,
  };
}

function normalizeDesignDetail(meta: Record<string, unknown>): DesignDetail | undefined {
  const locarnoCodes = asStringArray(meta.locarno_codes);
  const imageUrls = asStringArray(meta.image_urls);
  const productDescription =
    typeof meta.product_description === 'string'
      ? meta.product_description
      : typeof meta.applied_product === 'string'
        ? meta.applied_product
        : undefined;

  if (locarnoCodes.length === 0 && imageUrls.length === 0 && !productDescription) return undefined;

  return {
    locarno_codes: locarnoCodes,
    image_urls: imageUrls,
    product_description: productDescription,
  };
}

function normalizeTrademarkDetail(meta: Record<string, unknown>): TrademarkDetail | undefined {
  const niceClasses = asNumberArray(meta.nice_classes);
  const viennaCodes = asStringArray(meta.vienna_codes);
  const trademarkType =
    typeof meta.trademark_type === 'string' ? meta.trademark_type : undefined;
  const logoUrl = typeof meta.logo_url === 'string' ? meta.logo_url : undefined;

  if (niceClasses.length === 0 && viennaCodes.length === 0 && !trademarkType && !logoUrl) {
    return undefined;
  }

  return {
    nice_classes: niceClasses,
    vienna_codes: viennaCodes,
    trademark_type: trademarkType,
    logo_url: logoUrl,
  };
}

function normalizeGiDetail(meta: Record<string, unknown>): GiDetail | undefined {
  const geographicalArea =
    typeof meta.geographical_area === 'string' ? meta.geographical_area : undefined;
  const productCharacteristics =
    typeof meta.product_characteristics === 'string' ? meta.product_characteristics : undefined;

  if (!geographicalArea && !productCharacteristics) return undefined;

  return {
    geographical_area: geographicalArea,
    product_characteristics: productCharacteristics,
  };
}

function normalizeCopyrightDetail(meta: Record<string, unknown>): CopyrightDetail | undefined {
  const authors = asStringArray(meta.authors);
  const workType = typeof meta.work_type === 'string' ? meta.work_type : undefined;
  const sampleUrl = typeof meta.sample_url === 'string' ? meta.sample_url : undefined;

  if (authors.length === 0 && !workType && !sampleUrl) return undefined;

  return {
    authors,
    work_type: workType,
    sample_url: sampleUrl,
  };
}

function normalizeIpAssetDetail(raw: IpAssetDetail): IpAssetDetail {
  const meta =
    raw.meta && typeof raw.meta === 'object' && !Array.isArray(raw.meta)
      ? (raw.meta as Record<string, unknown>)
      : {};

  const owners =
    raw.owners && raw.owners.length > 0
      ? raw.owners
      : asOwners(meta.owners).length > 0
        ? asOwners(meta.owners)
        : raw.applicant_name
          ? [{ name: raw.applicant_name }]
          : [];

  return {
    ...raw,
    owners,
    patent_detail: raw.patent_detail ?? normalizePatentDetail(meta),
    design_detail: raw.design_detail ?? normalizeDesignDetail(meta),
    trademark_detail: raw.trademark_detail ?? normalizeTrademarkDetail(meta),
    gi_detail: raw.gi_detail ?? normalizeGiDetail(meta),
    copyright_detail: raw.copyright_detail ?? normalizeCopyrightDetail(meta),
  };
}

function sanitizeString(value: string | undefined): string | undefined {
  const trimmed = value?.trim();
  return trimmed ? trimmed : undefined;
}

function sanitizeStringArray(value: string[] | undefined): string[] {
  if (!value) return [];
  return value.map((item) => item.trim()).filter((item) => item.length > 0);
}

function sanitizeNumberArray(value: number[] | undefined): number[] {
  if (!value) return [];
  return value.filter((item) => Number.isFinite(item));
}

function buildIpAssetRequestPayload(payload: Partial<IpAssetFormData>): Partial<IpAssetRequestPayload> {
  const patentDetail = payload.patent_detail
    ? {
        inventors: sanitizeStringArray(payload.patent_detail.inventors),
        ipc_codes: sanitizeStringArray(payload.patent_detail.ipc_codes),
        abstract: sanitizeString(payload.patent_detail.abstract),
      }
    : undefined;

  const hasPatentDetail =
    !!patentDetail &&
    (patentDetail.inventors.length > 0 ||
      patentDetail.ipc_codes.length > 0 ||
      !!patentDetail.abstract);

  const designDetail = payload.design_detail
    ? {
        locarno_codes: sanitizeStringArray(payload.design_detail.locarno_codes),
        image_urls: sanitizeStringArray(payload.design_detail.image_urls),
        product_description: sanitizeString(payload.design_detail.product_description),
      }
    : undefined;

  const hasDesignDetail =
    !!designDetail &&
    (designDetail.locarno_codes.length > 0 ||
      designDetail.image_urls.length > 0 ||
      !!designDetail.product_description);

  const trademarkDetail = payload.trademark_detail
    ? {
        nice_classes: sanitizeNumberArray(payload.trademark_detail.nice_classes),
        vienna_codes: sanitizeStringArray(payload.trademark_detail.vienna_codes),
        trademark_type: sanitizeString(payload.trademark_detail.trademark_type),
        logo_url: sanitizeString(payload.trademark_detail.logo_url),
      }
    : undefined;

  const hasTrademarkDetail =
    !!trademarkDetail &&
    (trademarkDetail.nice_classes.length > 0 ||
      trademarkDetail.vienna_codes.length > 0 ||
      !!trademarkDetail.trademark_type ||
      !!trademarkDetail.logo_url);

  const giDetail = payload.gi_detail
    ? {
        geographical_area: sanitizeString(payload.gi_detail.geographical_area),
        product_characteristics: sanitizeString(payload.gi_detail.product_characteristics),
      }
    : undefined;

  const hasGiDetail =
    !!giDetail && (!!giDetail.geographical_area || !!giDetail.product_characteristics);

  const copyrightDetail = payload.copyright_detail
    ? {
        authors: sanitizeStringArray(payload.copyright_detail.authors),
        work_type: sanitizeString(payload.copyright_detail.work_type),
        sample_url: sanitizeString(payload.copyright_detail.sample_url),
      }
    : undefined;

  const hasCopyrightDetail =
    !!copyrightDetail &&
    (copyrightDetail.authors.length > 0 ||
      !!copyrightDetail.work_type ||
      !!copyrightDetail.sample_url);

  const normalizedMeta: Record<string, unknown> = {
    ...(payload.meta ?? {}),
  };

  if (hasPatentDetail && patentDetail) {
    normalizedMeta.inventors = patentDetail.inventors;
    normalizedMeta.ipc_codes = patentDetail.ipc_codes;
    normalizedMeta.abstract = patentDetail.abstract;
    normalizedMeta.patent_abstract = patentDetail.abstract;
  }

  if (hasDesignDetail && designDetail) {
    normalizedMeta.locarno_codes = designDetail.locarno_codes;
    normalizedMeta.image_urls = designDetail.image_urls;
    normalizedMeta.product_description = designDetail.product_description;
    normalizedMeta.applied_product = designDetail.product_description;
  }

  if (hasTrademarkDetail && trademarkDetail) {
    normalizedMeta.nice_classes = trademarkDetail.nice_classes;
    normalizedMeta.vienna_codes = trademarkDetail.vienna_codes;
    normalizedMeta.trademark_type = trademarkDetail.trademark_type;
    normalizedMeta.logo_url = trademarkDetail.logo_url;
  }

  if (hasGiDetail && giDetail) {
    normalizedMeta.geographical_area = giDetail.geographical_area;
    normalizedMeta.product_characteristics = giDetail.product_characteristics;
  }

  if (hasCopyrightDetail && copyrightDetail) {
    normalizedMeta.authors = copyrightDetail.authors;
    normalizedMeta.work_type = copyrightDetail.work_type;
    normalizedMeta.sample_url = copyrightDetail.sample_url;
  }

  const normalizedOwners =
    payload.owners?.filter((owner) => sanitizeString(owner.name)).map((owner) => ({
      name: sanitizeString(owner.name)!,
      address: sanitizeString(owner.address),
    })) ?? [];

  return {
    ...payload,
    title: sanitizeString(payload.title) ?? '',
    application_number: sanitizeString(payload.application_number),
    application_date: sanitizeString(payload.application_date),
    publication_number: sanitizeString(payload.publication_number),
    publication_date: sanitizeString(payload.publication_date),
    certificate_number: sanitizeString(payload.certificate_number),
    grant_number: sanitizeString(payload.grant_number),
    grant_date: sanitizeString(payload.grant_date),
    expiry_date: sanitizeString(payload.expiry_date),
    applicant_org_id: sanitizeString(payload.applicant_org_id),
    applicant_person_id: sanitizeString(payload.applicant_person_id),
    applicant_name: sanitizeString(payload.applicant_name),
    province_code: sanitizeString(payload.province_code),
    district_code: sanitizeString(payload.district_code),
    internal_notes: sanitizeString(payload.internal_notes),
    owners: normalizedOwners,
    patent_detail: hasPatentDetail ? patentDetail : undefined,
    design_detail: hasDesignDetail ? designDetail : undefined,
    trademark_detail: hasTrademarkDetail ? trademarkDetail : undefined,
    gi_detail: hasGiDetail ? giDetail : undefined,
    copyright_detail: hasCopyrightDetail ? copyrightDetail : undefined,
    meta: Object.keys(normalizedMeta).length > 0 ? normalizedMeta : undefined,
  };
}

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
  return normalizeIpAssetDetail(res.data.data);
}

export async function createIpAssetApi(payload: IpAssetFormData): Promise<IpAssetDetail> {
  const res = await api.post<ApiSuccess<IpAssetDetail>>('/ip-assets', buildIpAssetRequestPayload(payload));
  return normalizeIpAssetDetail(res.data.data);
}

export async function updateIpAssetApi(id: string, payload: Partial<IpAssetFormData>): Promise<IpAssetDetail> {
  const res = await api.patch<ApiSuccess<IpAssetDetail>>(`/ip-assets/${id}`, buildIpAssetRequestPayload(payload));
  return normalizeIpAssetDetail(res.data.data);
}

export async function deleteIpAssetApi(id: string): Promise<void> {
  await api.delete(`/ip-assets/${id}`);
}

export async function hardDeleteIpAssetApi(id: string): Promise<void> {
  await api.delete(`/ip-assets/${id}/hard`);
}

export async function restoreIpAssetApi(id: string): Promise<void> {
  await api.post(`/ip-assets/${id}/restore`);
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
