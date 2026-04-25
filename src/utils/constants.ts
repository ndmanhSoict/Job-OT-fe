import type { AssetType, AssetStatus } from '@/types/ipAsset.types';
import type { UserRole } from '@/types/user.types';

export const ASSET_TYPE_LABEL: Record<AssetType, string> = {
  patent: 'Sáng chế',
  design: 'Kiểu dáng công nghiệp',
  trademark: 'Nhãn hiệu',
  copyright: 'Quyền tác giả',
  gi: 'Chỉ dẫn địa lý',
  craft: 'Làng nghề',
};

export const ASSET_STATUS_LABEL: Record<AssetStatus, string> = {
  draft: 'Bản nháp',
  pending_formal: 'Chờ thẩm định hình thức',
  pending_substantive: 'Chờ thẩm định nội dung',
  published: 'Đã công bố',
  granted: 'Đã cấp bằng',
  refused: 'Bị từ chối',
  withdrawn: 'Đã rút đơn',
  lapsed: 'Mất hiệu lực',
};

export const ASSET_STATUS_COLOR: Record<
  AssetStatus,
  'success' | 'warning' | 'error' | 'default' | 'info'
> = {
  draft: 'default',
  pending_formal: 'warning',
  pending_substantive: 'warning',
  published: 'info',
  granted: 'success',
  refused: 'error',
  withdrawn: 'default',
  lapsed: 'error',
};

export const ASSET_TYPE_COLOR: Record<AssetType, string> = {
  patent: '#1565C0',
  design: '#6A1B9A',
  trademark: '#E65100',
  copyright: '#2E7D32',
  gi: '#F57F17',
  craft: '#4E342E',
};

export const USER_ROLE_LABEL: Record<UserRole, string> = {
  admin: 'Quản trị viên',
  staff: 'Cán bộ',
};

export const DEFAULT_PAGE_SIZE = 10;
export const DEBOUNCE_DELAY = 300;
