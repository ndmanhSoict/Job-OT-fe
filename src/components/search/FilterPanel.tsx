import { useEffect, useMemo, useState } from 'react';
import {
  Autocomplete,
  Box,
  Button,
  Chip,
  Drawer,
  FormControl,
  InputLabel,
  MenuItem,
  Paper,
  Select,
  Stack,
  TextField,
  Typography,
  useMediaQuery,
  useTheme,
} from '@mui/material';
import FilterListIcon from '@mui/icons-material/FilterList';
import type { AssetStatus, AssetType, QueryIpAssetParams } from '@/types/ipAsset.types';
import { ASSET_STATUS_LABEL, ASSET_TYPE_LABEL } from '@/utils/constants';
import { useAppDispatch, useAppSelector } from '@/hooks/useStore';
import {
  fetchDistricts,
  fetchIpcCodes,
  fetchLocarnoCodes,
  fetchNiceClasses,
  fetchProvinces,
} from '@/store/referenceSlice';

interface FilterPanelProps {
  filters: QueryIpAssetParams;
  assetType?: AssetType;
  onChange: (filters: Partial<QueryIpAssetParams>) => void;
  onReset: () => void;
}

const STATUS_OPTIONS = Object.entries(ASSET_STATUS_LABEL) as [AssetStatus, string][];
const FALLBACK_NICE_CLASSES = Array.from({ length: 45 }, (_, index) => ({
  value: index + 1,
  name: `Nhóm ${index + 1}`,
}));

function getReferenceValue(item: { value: number; name: string } | { value?: string | number; code?: string; id?: string }) {
  if ('value' in item && typeof item.value !== 'undefined') return item.value;
  if ('code' in item && typeof item.code !== 'undefined') return item.code;
  return 'id' in item ? item.id : undefined;
}

function getReferenceLabel(item: { value: number; name: string } | { name: string; label?: string }) {
  if ('label' in item && item.label) return item.label;
  return item.name;
}

export function FilterPanel({ filters, onChange, onReset, assetType }: FilterPanelProps) {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));
  const [drawerOpen, setDrawerOpen] = useState(false);
  const dispatch = useAppDispatch();
  const { provinces, districts, ipcCodes, locarnoCodes, niceClasses } = useAppSelector(
    (state) => state.reference
  );

  useEffect(() => {
    dispatch(fetchProvinces());
    if (assetType === 'patent') dispatch(fetchIpcCodes(undefined));
    if (assetType === 'design') dispatch(fetchLocarnoCodes());
    if (assetType === 'trademark') dispatch(fetchNiceClasses());
  }, [assetType, dispatch]);

  useEffect(() => {
    if (filters.province_code) {
      dispatch(fetchDistricts(filters.province_code));
    }
  }, [dispatch, filters.province_code]);

  const selectedProvince = useMemo(
    () =>
      provinces.find((item) => String(item.code ?? item.value ?? item.id) === filters.province_code) ??
      null,
    [filters.province_code, provinces]
  );

  const selectedDistrict = useMemo(
    () =>
      districts.find((item) => String(item.code ?? item.value ?? item.id) === filters.district_code) ??
      null,
    [districts, filters.district_code]
  );

  const niceClassOptions = niceClasses.length > 0 ? niceClasses : FALLBACK_NICE_CLASSES;
  const activeFilterCount = [
    filters.status,
    filters.province_code,
    filters.district_code,
    filters.asset_type,
    filters.ipc_code,
    filters.locarno_code,
    filters.nice_class,
    filters.application_date_from,
    filters.application_date_to,
    filters.grant_date_from,
    filters.grant_date_to,
  ].filter(Boolean).length;

  const content = (
    <Paper
      elevation={0}
      sx={{
        p: { xs: 2.5, md: 2.25 },
        minWidth: isMobile ? 300 : 'auto',
        borderRadius: 4,
        border: '1px solid',
        borderColor: 'divider',
        background: 'linear-gradient(180deg, #FFFFFF 0%, #F8FAFD 100%)',
      }}
    >
      <Stack spacing={2}>
        <Stack direction="row" justifyContent="space-between" alignItems="center" spacing={1}>
          <Box>
            <Typography variant="subtitle1" fontWeight={700}>
              Bộ lọc tra cứu
            </Typography>
            <Typography variant="caption" color="text.secondary">
              Thu hẹp kết quả theo loại hồ sơ, địa bàn và mốc thời gian.
            </Typography>
          </Box>
          {activeFilterCount > 0 && <Chip label={`${activeFilterCount} lọc`} size="small" color="primary" />}
        </Stack>

        <FormControl size="small" fullWidth>
          <InputLabel>Trạng thái</InputLabel>
          <Select
            label="Trạng thái"
            value={filters.status ?? ''}
            onChange={(e) => onChange({ status: (e.target.value as AssetStatus) || undefined })}
          >
            <MenuItem value="">Tất cả</MenuItem>
            {STATUS_OPTIONS.map(([value, label]) => (
              <MenuItem key={value} value={value}>
                {label}
              </MenuItem>
            ))}
          </Select>
        </FormControl>

        <Autocomplete
          size="small"
          options={provinces}
          value={selectedProvince}
          getOptionLabel={(option) => option.name ?? option.label ?? String(option.code ?? option.value ?? '')}
          onChange={(_, value) =>
            onChange({
              province_code: value ? String(value.code ?? value.value ?? value.id ?? '') : undefined,
              district_code: undefined,
            })
          }
          renderInput={(params) => <TextField {...params} label="Tỉnh/Thành" />}
        />

        <Autocomplete
          size="small"
          options={districts}
          value={selectedDistrict}
          getOptionLabel={(option) => option.name ?? option.label ?? String(option.code ?? option.value ?? '')}
          onChange={(_, value) =>
            onChange({
              district_code: value ? String(value.code ?? value.value ?? value.id ?? '') : undefined,
            })
          }
          renderInput={(params) => <TextField {...params} label="Quận/Huyện" />}
          disabled={!filters.province_code}
        />

        {!assetType && (
          <FormControl size="small" fullWidth>
            <InputLabel>Loại tài sản</InputLabel>
            <Select
              label="Loại tài sản"
              value={filters.asset_type ?? ''}
              onChange={(e) => onChange({ asset_type: (e.target.value as AssetType) || undefined })}
            >
              <MenuItem value="">Tất cả</MenuItem>
              {(Object.entries(ASSET_TYPE_LABEL) as [AssetType, string][]).map(([value, label]) => (
                <MenuItem key={value} value={value}>
                  {label}
                </MenuItem>
              ))}
            </Select>
          </FormControl>
        )}

        {assetType === 'patent' && (
          <Autocomplete
            size="small"
            options={ipcCodes}
            value={
              ipcCodes.find((item) => String(item.code ?? item.value ?? item.id) === filters.ipc_code) ??
              null
            }
            getOptionLabel={(option) =>
              option.name ?? option.label ?? String(option.code ?? option.value ?? option.id ?? '')
            }
            onChange={(_, value) =>
              onChange({
                ipc_code: value ? String(value.code ?? value.value ?? value.id ?? '') : undefined,
              })
            }
            renderInput={(params) => <TextField {...params} label="Mã IPC" placeholder="Ví dụ: A61K" />}
          />
        )}

        {assetType === 'design' && (
          <Autocomplete
            size="small"
            options={locarnoCodes}
            value={
              locarnoCodes.find((item) => String(item.code ?? item.value ?? item.id) === filters.locarno_code) ??
              null
            }
            getOptionLabel={(option) =>
              option.name ?? option.label ?? String(option.code ?? option.value ?? option.id ?? '')
            }
            onChange={(_, value) =>
              onChange({
                locarno_code: value ? String(value.code ?? value.value ?? value.id ?? '') : undefined,
              })
            }
            renderInput={(params) => (
              <TextField {...params} label="Mã Locarno" placeholder="Ví dụ: 09-01" />
            )}
          />
        )}

        {assetType === 'trademark' && (
          <FormControl size="small" fullWidth>
            <InputLabel>Nhóm Nice</InputLabel>
            <Select
              label="Nhóm Nice"
              value={filters.nice_class ?? ''}
              onChange={(e) =>
                onChange({ nice_class: e.target.value ? Number(e.target.value) : undefined })
              }
            >
              <MenuItem value="">Tất cả</MenuItem>
              {niceClassOptions.map((item) => {
                const value = Number(getReferenceValue(item));
                const label = getReferenceLabel(item) ?? `Nhóm ${value}`;
                return (
                  <MenuItem key={value} value={value}>
                    {label}
                  </MenuItem>
                );
              })}
            </Select>
          </FormControl>
        )}

        <TextField
          size="small"
          label="Từ ngày nộp đơn"
          type="date"
          value={filters.application_date_from ?? ''}
          onChange={(e) => onChange({ application_date_from: e.target.value || undefined })}
          InputLabelProps={{ shrink: true }}
          fullWidth
        />

        <TextField
          size="small"
          label="Đến ngày nộp đơn"
          type="date"
          value={filters.application_date_to ?? ''}
          onChange={(e) => onChange({ application_date_to: e.target.value || undefined })}
          InputLabelProps={{ shrink: true }}
          fullWidth
        />

        <TextField
          size="small"
          label="Từ ngày cấp"
          type="date"
          value={filters.grant_date_from ?? ''}
          onChange={(e) => onChange({ grant_date_from: e.target.value || undefined })}
          InputLabelProps={{ shrink: true }}
          fullWidth
        />

        <TextField
          size="small"
          label="Đến ngày cấp"
          type="date"
          value={filters.grant_date_to ?? ''}
          onChange={(e) => onChange({ grant_date_to: e.target.value || undefined })}
          InputLabelProps={{ shrink: true }}
          fullWidth
        />

        <Button variant="outlined" size="small" onClick={onReset} fullWidth>
          Xóa bộ lọc
        </Button>
      </Stack>
    </Paper>
  );

  if (isMobile) {
    return (
      <>
        <Button
          startIcon={<FilterListIcon />}
          variant="outlined"
          size="small"
          onClick={() => setDrawerOpen(true)}
        >
          Bộ lọc {activeFilterCount > 0 ? `(${activeFilterCount})` : ''}
        </Button>
        <Drawer anchor="right" open={drawerOpen} onClose={() => setDrawerOpen(false)}>
          {content}
        </Drawer>
      </>
    );
  }

  return <Box sx={{ width: 280 }}>{content}</Box>;
}
