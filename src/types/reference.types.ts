export interface ReferenceItem {
  id?: string;
  code?: string;
  name: string;
  label?: string;
  value?: string | number;
  parent?: string | null;
  description?: string;
  [key: string]: unknown;
}

export interface DistrictQueryParams {
  province_code?: string;
}

export interface HierarchyReferenceQueryParams {
  q?: string;
  parent?: string;
}
