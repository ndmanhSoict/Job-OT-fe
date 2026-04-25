import type { AssetType } from '@/types/ipAsset.types';
import { ASSET_TYPE_LABEL } from './constants';

export function formatAssetType(type: AssetType): string {
  return ASSET_TYPE_LABEL[type] ?? type;
}
