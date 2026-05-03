import { useEffect } from 'react';
import {
  Autocomplete,
  Box,
  Button,
  Divider,
  FormControl,
  Grid,
  InputLabel,
  MenuItem,
  Select,
  Stack,
  TextField,
  Typography,
} from '@mui/material';
import SearchIcon from '@mui/icons-material/Search';
import RestartAltIcon from '@mui/icons-material/RestartAlt';
import type { AssetStatus, AssetType, QueryIpAssetParams } from '@/types/ipAsset.types';
import { ASSET_STATUS_LABEL } from '@/utils/constants';
import { useAppDispatch, useAppSelector } from '@/hooks/useStore';
import { fetchIpcCodes, fetchLocarnoCodes, fetchNiceClasses } from '@/store/referenceSlice';

interface InlineSearchFormProps {
  form: Partial<QueryIpAssetParams>;
  assetType: AssetType;
  onChange: (update: Partial<QueryIpAssetParams>) => void;
  onSearch: () => void;
  onReset: () => void;
}

const STATUS_OPTIONS = Object.entries(ASSET_STATUS_LABEL) as [AssetStatus, string][];
const FALLBACK_NICE = Array.from({ length: 45 }, (_, i) => ({ value: i + 1, name: `Nhóm ${i + 1}` }));

const SPECIFIC_LABEL: Record<string, string> = {
  patent: 'Phân loại IPC',
  design: 'Phân loại Locarno',
};

export function InlineSearchForm({ form, assetType, onChange, onSearch, onReset }: InlineSearchFormProps) {
  const dispatch = useAppDispatch();
  const { ipcCodes, locarnoCodes, niceClasses } = useAppSelector((s) => s.reference);

  useEffect(() => {
    if (assetType === 'patent') dispatch(fetchIpcCodes(undefined));
    else if (assetType === 'design') dispatch(fetchLocarnoCodes());
    else if (assetType === 'trademark') dispatch(fetchNiceClasses());
  }, [assetType, dispatch]);

  const set = (key: keyof QueryIpAssetParams, value: unknown) =>
    onChange({ [key]: value || undefined });

  const niceOptions = niceClasses.length > 0 ? niceClasses : FALLBACK_NICE;

  const ipcOptions = ipcCodes.map((c) =>
    String((c as { code?: string; value?: string | number; id?: string }).code ??
      (c as { code?: string; value?: string | number; id?: string }).value ??
      (c as { code?: string; value?: string | number; id?: string }).id ?? '')
  );
  const locarnoOptions = locarnoCodes.map((c) =>
    String((c as { code?: string; value?: string | number; id?: string }).code ??
      (c as { code?: string; value?: string | number; id?: string }).value ??
      (c as { code?: string; value?: string | number; id?: string }).id ?? '')
  );

  return (
    <Box>
      <Stack direction="row" alignItems="center" spacing={1} sx={{ mb: 2 }}>
        <SearchIcon color="primary" />
        <Typography variant="subtitle1" fontWeight={700}>
          Điều kiện tra cứu
        </Typography>
      </Stack>

      <Grid container spacing={2}>
        {/* Row 1 */}
        <Grid item xs={12} sm={6} md={4}>
          <TextField
            size="small"
            fullWidth
            label="Tên"
            placeholder={
              assetType === 'patent'
                ? 'Tên sáng chế...'
                : assetType === 'design'
                ? 'Tên kiểu dáng...'
                : 'Tên nhãn hiệu...'
            }
            value={form.q ?? ''}
            onChange={(e) => set('q', e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && onSearch()}
          />
        </Grid>
        <Grid item xs={12} sm={6} md={4}>
          <TextField
            size="small"
            fullWidth
            label="Số đơn"
            placeholder="VD: 1-2024-00123"
            value={form.application_number ?? ''}
            onChange={(e) => set('application_number', e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && onSearch()}
          />
        </Grid>
        <Grid item xs={12} sm={6} md={4}>
          <TextField
            size="small"
            fullWidth
            label="Chủ đơn / Chủ bằng"
            placeholder="Tên tổ chức hoặc cá nhân..."
            value={form.applicant_name ?? ''}
            onChange={(e) => set('applicant_name', e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && onSearch()}
          />
        </Grid>

        {/* Row 2 */}
        <Grid item xs={12} sm={6} md={4}>
          <TextField
            size="small"
            fullWidth
            label="Số bằng / Số GCN"
            placeholder="VD: 123456"
            value={form.grant_number ?? ''}
            onChange={(e) => set('grant_number', e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && onSearch()}
          />
        </Grid>

        {/* Asset-type-specific field */}
        <Grid item xs={12} sm={6} md={4}>
          {assetType === 'patent' && (
            <Autocomplete
              size="small"
              freeSolo
              options={ipcOptions}
              value={form.ipc_code ?? ''}
              onInputChange={(_, v) => set('ipc_code', v)}
              renderInput={(params) => (
                <TextField {...params} label={SPECIFIC_LABEL.patent} placeholder="VD: A61K" />
              )}
            />
          )}
          {assetType === 'design' && (
            <Autocomplete
              size="small"
              freeSolo
              options={locarnoOptions}
              value={form.locarno_code ?? ''}
              onInputChange={(_, v) => set('locarno_code', v)}
              renderInput={(params) => (
                <TextField {...params} label={SPECIFIC_LABEL.design} placeholder="VD: 09-01" />
              )}
            />
          )}
          {assetType === 'trademark' && (
            <FormControl size="small" fullWidth>
              <InputLabel>Nhóm Nice</InputLabel>
              <Select
                label="Nhóm Nice"
                value={form.nice_class ?? ''}
                onChange={(e) => set('nice_class', e.target.value ? Number(e.target.value) : undefined)}
              >
                <MenuItem value="">Tất cả</MenuItem>
                {niceOptions.map((item) => (
                  <MenuItem key={item.value} value={item.value}>
                    {item.name ?? `Nhóm ${item.value}`}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
          )}
        </Grid>

        <Grid item xs={12} sm={6} md={4}>
          <FormControl size="small" fullWidth>
            <InputLabel>Trạng thái</InputLabel>
            <Select
              label="Trạng thái"
              value={form.status ?? ''}
              onChange={(e) => set('status', e.target.value)}
            >
              <MenuItem value="">Tất cả</MenuItem>
              {STATUS_OPTIONS.map(([v, l]) => (
                <MenuItem key={v} value={v}>
                  {l}
                </MenuItem>
              ))}
            </Select>
          </FormControl>
        </Grid>

        {/* Date range row */}
        <Grid item xs={12}>
          <Divider>
            <Typography variant="caption" color="text.secondary">
              Khoảng thời gian
            </Typography>
          </Divider>
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <TextField
            size="small"
            fullWidth
            type="date"
            label="Nộp đơn từ"
            value={form.application_date_from ?? ''}
            onChange={(e) => set('application_date_from', e.target.value)}
            InputLabelProps={{ shrink: true }}
          />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <TextField
            size="small"
            fullWidth
            type="date"
            label="Nộp đơn đến"
            value={form.application_date_to ?? ''}
            onChange={(e) => set('application_date_to', e.target.value)}
            InputLabelProps={{ shrink: true }}
          />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <TextField
            size="small"
            fullWidth
            type="date"
            label="Cấp bằng từ"
            value={form.grant_date_from ?? ''}
            onChange={(e) => set('grant_date_from', e.target.value)}
            InputLabelProps={{ shrink: true }}
          />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <TextField
            size="small"
            fullWidth
            type="date"
            label="Cấp bằng đến"
            value={form.grant_date_to ?? ''}
            onChange={(e) => set('grant_date_to', e.target.value)}
            InputLabelProps={{ shrink: true }}
          />
        </Grid>

        {/* Action buttons */}
        <Grid item xs={12}>
          <Stack direction="row" spacing={1.5} justifyContent="flex-end">
            <Button
              variant="outlined"
              startIcon={<RestartAltIcon />}
              onClick={onReset}
              sx={{ minWidth: 120 }}
            >
              Khôi phục
            </Button>
            <Button
              variant="contained"
              startIcon={<SearchIcon />}
              onClick={onSearch}
              sx={{ minWidth: 120 }}
            >
              Tra cứu
            </Button>
          </Stack>
        </Grid>
      </Grid>
    </Box>
  );
}
