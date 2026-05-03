import { useCallback } from 'react';
import { useSearchParams as useRouterSearchParams } from 'react-router-dom';
import type { QueryIpAssetParams } from '@/types/ipAsset.types';

export function useSearchParams() {
  const [searchParams, setSearchParams] = useRouterSearchParams();

  const getFilters = useCallback((): QueryIpAssetParams => {
    const params: QueryIpAssetParams = {};
    const q = searchParams.get('q');
    const status = searchParams.get('status');
    const asset_type = searchParams.get('asset_type');
    const application_number = searchParams.get('application_number');
    const applicant_name = searchParams.get('applicant_name');
    const grant_number = searchParams.get('grant_number');
    const application_date_from = searchParams.get('application_date_from');
    const application_date_to = searchParams.get('application_date_to');
    const grant_date_from = searchParams.get('grant_date_from');
    const grant_date_to = searchParams.get('grant_date_to');
    const province_code = searchParams.get('province_code');
    const district_code = searchParams.get('district_code');
    const ipc_code = searchParams.get('ipc_code');
    const locarno_code = searchParams.get('locarno_code');
    const nice_class = searchParams.get('nice_class');
    const page = searchParams.get('page');
    const limit = searchParams.get('limit');

    if (q) params.q = q;
    if (status) params.status = status as QueryIpAssetParams['status'];
    if (asset_type) params.asset_type = asset_type as QueryIpAssetParams['asset_type'];
    if (application_number) params.application_number = application_number;
    if (applicant_name) params.applicant_name = applicant_name;
    if (grant_number) params.grant_number = grant_number;
    if (application_date_from) params.application_date_from = application_date_from;
    if (application_date_to) params.application_date_to = application_date_to;
    if (grant_date_from) params.grant_date_from = grant_date_from;
    if (grant_date_to) params.grant_date_to = grant_date_to;
    if (province_code) params.province_code = province_code;
    if (district_code) params.district_code = district_code;
    if (ipc_code) params.ipc_code = ipc_code;
    if (locarno_code) params.locarno_code = locarno_code;
    if (nice_class) params.nice_class = parseInt(nice_class, 10);
    params.page = page ? parseInt(page, 10) : 1;
    params.limit = limit ? parseInt(limit, 10) : 10;

    return params;
  }, [searchParams]);

  const setFilters = useCallback(
    (filters: QueryIpAssetParams) => {
      const params: Record<string, string> = {};
      Object.entries(filters).forEach(([k, v]) => {
        if (v !== undefined && v !== null && v !== '') {
          params[k] = String(v);
        }
      });
      setSearchParams(params, { replace: true });
    },
    [setSearchParams]
  );

  return { getFilters, setFilters };
}
