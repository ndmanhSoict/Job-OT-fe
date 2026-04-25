import { useEffect, useState } from 'react';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import {
  Alert,
  Box,
  Button,
  CircularProgress,
  FormControl,
  FormHelperText,
  InputLabel,
  MenuItem,
  Select,
  Tab,
  Tabs,
  TextField,
  Typography,
} from '@mui/material';
import SaveIcon from '@mui/icons-material/Save';
import PublishIcon from '@mui/icons-material/Publish';
import type { IpAssetDetail, IpAssetFormData } from '@/types/ipAsset.types';
import { ASSET_TYPE_LABEL } from '@/utils/constants';

const baseSchema = z.object({
  title: z.string().min(1, 'Tên tài sản không được để trống'),
  asset_type: z.enum(['patent', 'design', 'trademark', 'copyright', 'gi', 'craft']),
  application_number: z.string().min(1, 'Số đơn không được để trống'),
  application_date: z.string().optional(),
  status: z.enum([
    'draft',
    'pending_formal',
    'pending_substantive',
    'published',
    'granted',
    'refused',
    'withdrawn',
    'lapsed',
  ]),
  publication_number: z.string().optional(),
  publication_date: z.string().optional(),
  grant_number: z.string().optional(),
  grant_date: z.string().optional(),
  expiry_date: z.string().optional(),
  applicant_name: z.string().optional(),
  province_code: z.string().optional(),
  district_code: z.string().optional(),
  internal_notes: z.string().optional(),
});

type BaseFormData = z.infer<typeof baseSchema>;

interface IpAssetFormProps {
  initial?: IpAssetDetail;
  loading?: boolean;
  onSubmit: (data: IpAssetFormData, isDraft: boolean) => void;
}

export function IpAssetForm({ initial, loading, onSubmit }: IpAssetFormProps) {
  const [tab, setTab] = useState(0);

  const {
    control,
    handleSubmit,
    watch,
    reset,
    formState: { errors },
  } = useForm<BaseFormData>({
    resolver: zodResolver(baseSchema),
    defaultValues: {
      title: initial?.title ?? '',
      asset_type: initial?.asset_type ?? 'patent',
      application_number: initial?.application_number ?? '',
      application_date: initial?.application_date ?? '',
      status: initial?.status ?? 'pending_formal',
      publication_number: initial?.publication_number ?? '',
      publication_date: initial?.publication_date ?? '',
      grant_number: initial?.grant_number ?? initial?.certificate_number ?? '',
      grant_date: initial?.grant_date ?? '',
      expiry_date: initial?.expiry_date ?? '',
      applicant_name: initial?.applicant_name ?? '',
      province_code: initial?.province_code ?? '',
      district_code: initial?.district_code ?? '',
      internal_notes: initial?.internal_notes ?? '',
    },
  });

  useEffect(() => {
    if (initial) {
      reset({
        title: initial.title,
        asset_type: initial.asset_type,
        application_number: initial.application_number,
        application_date: initial.application_date ?? '',
        status: initial.status,
        publication_number: initial.publication_number ?? '',
        publication_date: initial.publication_date ?? '',
        grant_number: initial.grant_number ?? initial.certificate_number ?? '',
        grant_date: initial.grant_date ?? '',
        expiry_date: initial.expiry_date ?? '',
        applicant_name: initial.applicant_name ?? '',
        province_code: initial.province_code ?? '',
        district_code: initial.district_code ?? '',
        internal_notes: initial.internal_notes ?? '',
      });
    }
  }, [initial, reset]);

  const assetType = watch('asset_type');

  const handleFormSubmit = (data: BaseFormData, isDraft: boolean) => {
    onSubmit(
      {
        ...data,
        owners: initial?.owners ?? [],
      } as IpAssetFormData,
      isDraft
    );
  };

  const submitDraft = handleSubmit((data: BaseFormData) => handleFormSubmit(data, true));
  const submitPublish = handleSubmit((data: BaseFormData) => handleFormSubmit(data, false));

  return (
    <Box>
      <Alert severity="info" sx={{ mb: 3, borderRadius: 3 }}>
        Điền đầy đủ thông tin cơ bản trước, sau đó bổ sung trường chuyên sâu theo từng loại tài sản.
      </Alert>
      <Tabs value={tab} onChange={(_, v) => setTab(v)} sx={{ mb: 3 }}>
        <Tab label="Thông tin chung" />
        <Tab label={`Chi tiết ${ASSET_TYPE_LABEL[assetType] ?? ''}`} />
        <Tab label="Phân loại" />
      </Tabs>

      {tab === 0 && (
        <Box
          component="form"
          sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}
          noValidate
        >
          <Controller
            name="title"
            control={control}
            render={({ field }) => (
              <TextField
                {...field}
                label="Tên tài sản"
                required
                error={!!errors.title}
                helperText={errors.title?.message}
                fullWidth
              />
            )}
          />

          <Controller
            name="asset_type"
            control={control}
            render={({ field }) => (
              <FormControl fullWidth required error={!!errors.asset_type}>
                <InputLabel>Loại tài sản</InputLabel>
                <Select {...field} label="Loại tài sản">
                  {(Object.entries(ASSET_TYPE_LABEL) as [string, string][]).map(([v, l]) => (
                    <MenuItem key={v} value={v}>
                      {l}
                    </MenuItem>
                  ))}
                </Select>
                <FormHelperText>{errors.asset_type?.message}</FormHelperText>
              </FormControl>
            )}
          />

          <Controller
            name="application_number"
            control={control}
            render={({ field }) => (
              <TextField
                {...field}
                label="Số đơn"
                required
                error={!!errors.application_number}
                helperText={errors.application_number?.message}
                fullWidth
              />
            )}
          />

          <Controller
            name="application_date"
            control={control}
            render={({ field }) => (
              <TextField {...field} label="Ngày nộp đơn" type="date" InputLabelProps={{ shrink: true }} fullWidth />
            )}
          />

          <Controller
            name="publication_number"
            control={control}
            render={({ field }) => (
              <TextField {...field} label="Số công bố" fullWidth />
            )}
          />

          <Controller
            name="publication_date"
            control={control}
            render={({ field }) => (
              <TextField
                {...field}
                label="Ngày công bố"
                type="date"
                InputLabelProps={{ shrink: true }}
                fullWidth
              />
            )}
          />

          <Controller
            name="grant_number"
            control={control}
            render={({ field }) => (
              <TextField {...field} label="Số bằng / GCN" fullWidth />
            )}
          />

          <Controller
            name="grant_date"
            control={control}
            render={({ field }) => (
              <TextField {...field} label="Ngày cấp" type="date" InputLabelProps={{ shrink: true }} fullWidth />
            )}
          />

          <Controller
            name="expiry_date"
            control={control}
            render={({ field }) => (
              <TextField {...field} label="Ngày hết hạn" type="date" InputLabelProps={{ shrink: true }} fullWidth />
            )}
          />

          <Typography variant="subtitle2" fontWeight={700} sx={{ mt: 1 }}>
            Thông tin người nộp đơn
          </Typography>

          <Controller
            name="applicant_name"
            control={control}
            render={({ field }) => (
              <TextField {...field} label="Tên người nộp đơn" fullWidth />
            )}
          />

          <Controller
            name="province_code"
            control={control}
            render={({ field }) => (
              <TextField {...field} label="Mã tỉnh/thành" fullWidth />
            )}
          />

          <Controller
            name="district_code"
            control={control}
            render={({ field }) => (
              <TextField {...field} label="Mã quận/huyện" fullWidth />
            )}
          />

          <Controller
            name="internal_notes"
            control={control}
            render={({ field }) => (
              <TextField {...field} label="Ghi chú nội bộ" fullWidth multiline minRows={3} />
            )}
          />

          <Box sx={{ display: 'flex', gap: 2, justifyContent: 'flex-end', mt: 1 }}>
            <Button
              variant="outlined"
              startIcon={loading ? <CircularProgress size={16} /> : <SaveIcon />}
              disabled={loading}
              onClick={submitDraft}
            >
              Lưu nháp
            </Button>
            <Button
              variant="contained"
              startIcon={loading ? <CircularProgress size={16} /> : <PublishIcon />}
              disabled={loading}
              onClick={submitPublish}
            >
              Xuất bản
            </Button>
          </Box>
        </Box>
      )}

      {tab === 1 && (
        <Box sx={{ color: 'text.secondary', py: 4 }}>
          <Typography variant="body1" fontWeight={600} gutterBottom>
            Khu vực chi tiết theo loại tài sản
          </Typography>
          <Typography variant="body2">
            Biểu mẫu hiện đã sẵn sàng cho luồng tạo/sửa cơ bản. Bạn có thể mở rộng tiếp các nhóm
            trường sâu như IPC, Locarno, Nice hoặc gallery ảnh theo đúng schema BE.
          </Typography>
        </Box>
      )}

      {tab === 2 && (
        <Box sx={{ color: 'text.secondary', py: 4 }}>
          <Typography variant="body1" fontWeight={600} gutterBottom>
            Thông tin phân loại
          </Typography>
          <Typography variant="body2">
            Đây là khu vực dành cho mã IPC, Locarno, Vienna hoặc nhóm Nice khi bạn muốn triển khai
            form chuyên sâu theo từng loại tài sản.
          </Typography>
        </Box>
      )}
    </Box>
  );
}
