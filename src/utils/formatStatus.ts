import type { AssetStatus } from '@/types/ipAsset.types';
import { ASSET_STATUS_LABEL, ASSET_STATUS_COLOR } from './constants';

export function formatStatus(status: AssetStatus): string {
  return ASSET_STATUS_LABEL[status] ?? status;
}

export function getStatusColor(
  status: AssetStatus
): 'success' | 'warning' | 'error' | 'default' | 'info' {
  return ASSET_STATUS_COLOR[status] ?? 'default';
}
