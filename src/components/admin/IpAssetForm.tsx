import { useEffect, useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import {
  Alert,
  Box,
  Button,
  Chip,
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
import { useAppDispatch, useAppSelector } from '@/hooks/useStore';
import {
  fetchCopyrightWorkTypes,
  fetchIpcCodes,
  fetchLocarnoCodes,
  fetchNiceClasses,
  fetchViennaCodes,
} from '@/store/referenceSlice';
import type { ReferenceItem } from '@/types/reference.types';
import type { AssetType, IpAssetDetail, IpAssetFormData } from '@/types/ipAsset.types';
import { ASSET_STATUS_LABEL, ASSET_TYPE_LABEL } from '@/utils/constants';

export interface IpAssetFormAttachments {
  imageFiles: File[];
  documentFiles: File[];
}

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
  patent_inventors_text: z.string().optional(),
  patent_ipc_codes_text: z.string().optional(),
  patent_abstract: z.string().optional(),
  design_product_description: z.string().optional(),
  design_locarno_codes_text: z.string().optional(),
  design_image_urls_text: z.string().optional(),
  trademark_nice_classes_text: z.string().optional(),
  trademark_vienna_codes_text: z.string().optional(),
  trademark_type: z.string().optional(),
  trademark_logo_url: z.string().optional(),
  gi_geographical_area: z.string().optional(),
  gi_product_characteristics: z.string().optional(),
  copyright_authors_text: z.string().optional(),
  copyright_work_type: z.string().optional(),
  copyright_sample_url: z.string().optional(),
});

type BaseFormData = z.infer<typeof baseSchema>;

const STATUS_OPTIONS = [
  'draft',
  'pending_formal',
  'pending_substantive',
  'published',
  'granted',
  'refused',
  'withdrawn',
  'lapsed',
] as const;

function toDelimitedText(values: string[] | undefined): string {
  return values?.join(', ') ?? '';
}

function toDelimitedNumberText(values: number[] | undefined): string {
  return values?.join(', ') ?? '';
}

function parseDelimitedText(value: string | undefined): string[] {
  if (!value) return [];

  return value
    .split(/[\n,;]/)
    .map((item) => item.trim())
    .filter((item, index, array) => item.length > 0 && array.indexOf(item) === index);
}

function parseDelimitedNumbers(value: string | undefined): number[] {
  if (!value) return [];

  return value
    .split(/[\n,;]/)
    .map((item) => Number(item.trim()))
    .filter((item, index, array) => Number.isFinite(item) && array.indexOf(item) === index);
}

function getReferenceLabel(item: ReferenceItem): string {
  return String(item.label ?? item.value ?? item.code ?? item.name);
}

function buildDefaultValues(initial?: IpAssetDetail): BaseFormData {
  return {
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
    patent_inventors_text: toDelimitedText(initial?.patent_detail?.inventors),
    patent_ipc_codes_text: toDelimitedText(initial?.patent_detail?.ipc_codes),
    patent_abstract: initial?.patent_detail?.abstract ?? '',
    design_product_description: initial?.design_detail?.product_description ?? '',
    design_locarno_codes_text: toDelimitedText(initial?.design_detail?.locarno_codes),
    design_image_urls_text: toDelimitedText(initial?.design_detail?.image_urls),
    trademark_nice_classes_text: toDelimitedNumberText(initial?.trademark_detail?.nice_classes),
    trademark_vienna_codes_text: toDelimitedText(initial?.trademark_detail?.vienna_codes),
    trademark_type: initial?.trademark_detail?.trademark_type ?? '',
    trademark_logo_url: initial?.trademark_detail?.logo_url ?? '',
    gi_geographical_area: initial?.gi_detail?.geographical_area ?? '',
    gi_product_characteristics: initial?.gi_detail?.product_characteristics ?? '',
    copyright_authors_text: toDelimitedText(initial?.copyright_detail?.authors),
    copyright_work_type: initial?.copyright_detail?.work_type ?? '',
    copyright_sample_url: initial?.copyright_detail?.sample_url ?? '',
  };
}

function buildSubmitPayload(
  data: BaseFormData,
  assetType: AssetType,
  initial?: IpAssetDetail
): IpAssetFormData {
  const {
    patent_inventors_text,
    patent_ipc_codes_text,
    patent_abstract,
    design_product_description,
    design_locarno_codes_text,
    design_image_urls_text,
    trademark_nice_classes_text,
    trademark_vienna_codes_text,
    trademark_type,
    trademark_logo_url,
    gi_geographical_area,
    gi_product_characteristics,
    copyright_authors_text,
    copyright_work_type,
    copyright_sample_url,
    ...basePayload
  } = data;

  const inventors = parseDelimitedText(patent_inventors_text);
  const ipcCodes = parseDelimitedText(patent_ipc_codes_text);
  const patentAbstractValue = patent_abstract?.trim();
  const locarnoCodes = parseDelimitedText(design_locarno_codes_text);
  const designImageUrls = parseDelimitedText(design_image_urls_text);
  const productDescription = design_product_description?.trim();
  const niceClasses = parseDelimitedNumbers(trademark_nice_classes_text);
  const viennaCodes = parseDelimitedText(trademark_vienna_codes_text);
  const trademarkTypeValue = trademark_type?.trim();
  const trademarkLogoUrl = trademark_logo_url?.trim();
  const geographicalArea = gi_geographical_area?.trim();
  const productCharacteristics = gi_product_characteristics?.trim();
  const authors = parseDelimitedText(copyright_authors_text);
  const workType = copyright_work_type?.trim();
  const sampleUrl = copyright_sample_url?.trim();

  const meta: Record<string, unknown> = { ...(initial?.meta ?? {}) };

  if (assetType === 'patent') {
    meta.inventors = inventors;
    meta.ipc_codes = ipcCodes;
    meta.abstract = patentAbstractValue || undefined;
    meta.patent_abstract = patentAbstractValue || undefined;
  }

  if (assetType === 'design') {
    meta.locarno_codes = locarnoCodes;
    meta.image_urls = designImageUrls;
    meta.product_description = productDescription || undefined;
    meta.applied_product = productDescription || undefined;
  }

  if (assetType === 'trademark') {
    meta.nice_classes = niceClasses;
    meta.vienna_codes = viennaCodes;
    meta.trademark_type = trademarkTypeValue || undefined;
    meta.logo_url = trademarkLogoUrl || undefined;
  }

  if (assetType === 'gi') {
    meta.geographical_area = geographicalArea || undefined;
    meta.product_characteristics = productCharacteristics || undefined;
  }

  if (assetType === 'copyright') {
    meta.authors = authors;
    meta.work_type = workType || undefined;
    meta.sample_url = sampleUrl || undefined;
  }

  return {
    ...basePayload,
    owners:
      initial?.owners && initial.owners.length > 0
        ? initial.owners
        : basePayload.applicant_name?.trim()
          ? [{ name: basePayload.applicant_name.trim() }]
          : [],
    patent_detail:
      assetType === 'patent'
        ? {
            inventors,
            ipc_codes: ipcCodes,
            abstract: patentAbstractValue || undefined,
          }
        : undefined,
    design_detail:
      assetType === 'design'
        ? {
            locarno_codes: locarnoCodes,
            image_urls: designImageUrls,
            product_description: productDescription || undefined,
          }
        : undefined,
    trademark_detail:
      assetType === 'trademark'
        ? {
            nice_classes: niceClasses,
            vienna_codes: viennaCodes,
            trademark_type: trademarkTypeValue || undefined,
            logo_url: trademarkLogoUrl || undefined,
          }
        : undefined,
    gi_detail:
      assetType === 'gi'
        ? {
            geographical_area: geographicalArea || undefined,
            product_characteristics: productCharacteristics || undefined,
          }
        : undefined,
    copyright_detail:
      assetType === 'copyright'
        ? {
            authors,
            work_type: workType || undefined,
            sample_url: sampleUrl || undefined,
          }
        : undefined,
    meta,
  };
}

interface IpAssetFormProps {
  initial?: IpAssetDetail;
  loading?: boolean;
  onSubmit: (data: IpAssetFormData, isDraft: boolean, attachments: IpAssetFormAttachments) => void;
}

export function IpAssetForm({ initial, loading, onSubmit }: IpAssetFormProps) {
  const [tab, setTab] = useState(0);
  const [imageFiles, setImageFiles] = useState<File[]>([]);
  const [documentFiles, setDocumentFiles] = useState<File[]>([]);
  const dispatch = useAppDispatch();
  const { ipcCodes, locarnoCodes, niceClasses, viennaCodes, copyrightWorkTypes } = useAppSelector(
    (state) => state.reference
  );

  const {
    control,
    handleSubmit,
    watch,
    reset,
    formState: { errors },
  } = useForm<BaseFormData>({
    resolver: zodResolver(baseSchema),
    defaultValues: buildDefaultValues(initial),
  });

  useEffect(() => {
    void dispatch(fetchIpcCodes(undefined));
    void dispatch(fetchLocarnoCodes());
    void dispatch(fetchNiceClasses());
    void dispatch(fetchViennaCodes());
    void dispatch(fetchCopyrightWorkTypes());
  }, [dispatch]);

  useEffect(() => {
    reset(buildDefaultValues(initial));
  }, [initial, reset]);

  const assetType = watch('asset_type');

  const handleFormSubmit = (data: BaseFormData, isDraft: boolean) => {
    onSubmit(buildSubmitPayload(data, assetType, initial), isDraft, {
      imageFiles,
      documentFiles,
    });
  };

  const submitDraft = handleSubmit((data) => handleFormSubmit(data, true));
  const submitPublish = handleSubmit((data) => handleFormSubmit(data, false));

  const renderDetailTab = () => {
    switch (assetType) {
      case 'patent':
        return (
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
            <Alert severity="info" sx={{ borderRadius: 3 }}>
              Thông tin sáng chế sẽ được gửi cùng payload tạo mới hoặc cập nhật, không cần gọi API
              tách rời.
            </Alert>
            <Controller
              name="patent_inventors_text"
              control={control}
              render={({ field }) => (
                <TextField
                  {...field}
                  label="Nhà phát minh"
                  placeholder="Nguyễn Văn A, Trần Thị B"
                  helperText="Nhập nhiều giá trị bằng dấu phẩy hoặc xuống dòng."
                  fullWidth
                  multiline
                  minRows={3}
                />
              )}
            />
            <Controller
              name="patent_abstract"
              control={control}
              render={({ field }) => (
                <TextField {...field} label="Tóm tắt sáng chế" fullWidth multiline minRows={4} />
              )}
            />
          </Box>
        );
      case 'design':
        return (
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
            <Controller
              name="design_product_description"
              control={control}
              render={({ field }) => (
                <TextField {...field} label="Sản phẩm áp dụng" fullWidth multiline minRows={3} />
              )}
            />
            <Controller
              name="design_image_urls_text"
              control={control}
              render={({ field }) => (
                <TextField
                  {...field}
                  label="Danh sách URL ảnh kiểu dáng"
                  placeholder="https://.../front.jpg, https://.../side.jpg"
                  helperText="Mỗi URL cách nhau bằng dấu phẩy hoặc xuống dòng."
                  fullWidth
                  multiline
                  minRows={3}
                />
              )}
            />
          </Box>
        );
      case 'trademark':
        return (
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
            <Controller
              name="trademark_type"
              control={control}
              render={({ field }) => <TextField {...field} label="Loại nhãn hiệu" fullWidth />}
            />
            <Controller
              name="trademark_logo_url"
              control={control}
              render={({ field }) => <TextField {...field} label="URL logo / ảnh nhãn hiệu" fullWidth />}
            />
          </Box>
        );
      case 'gi':
        return (
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
            <Controller
              name="gi_geographical_area"
              control={control}
              render={({ field }) => <TextField {...field} label="Vùng địa lý" fullWidth multiline minRows={3} />}
            />
            <Controller
              name="gi_product_characteristics"
              control={control}
              render={({ field }) => (
                <TextField {...field} label="Đặc trưng sản phẩm" fullWidth multiline minRows={4} />
              )}
            />
          </Box>
        );
      case 'copyright':
        return (
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
            <Controller
              name="copyright_authors_text"
              control={control}
              render={({ field }) => (
                <TextField
                  {...field}
                  label="Tác giả"
                  helperText="Nhập nhiều tác giả bằng dấu phẩy hoặc xuống dòng."
                  fullWidth
                  multiline
                  minRows={3}
                />
              )}
            />
            <Controller
              name="copyright_sample_url"
              control={control}
              render={({ field }) => <TextField {...field} label="URL mẫu tác phẩm" fullWidth />}
            />
          </Box>
        );
      default:
        return (
          <Box sx={{ color: 'text.secondary', py: 4 }}>
            <Typography variant="body1" fontWeight={600} gutterBottom>
              Chi tiết làng nghề
            </Typography>
            <Typography variant="body2">
              Dữ liệu riêng của làng nghề hiện đang quản lý qua module độc lập, nên form tài sản chỉ
              gửi phần thông tin chung.
            </Typography>
          </Box>
        );
    }
  };

  const renderClassificationTab = () => {
    switch (assetType) {
      case 'patent':
        return (
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
            <Controller
              name="patent_ipc_codes_text"
              control={control}
              render={({ field }) => (
                <TextField
                  {...field}
                  label="Mã IPC"
                  placeholder="A61K 31/00, C07D 401/12"
                  helperText="Nhập nhiều mã IPC bằng dấu phẩy hoặc xuống dòng."
                  fullWidth
                  multiline
                  minRows={3}
                />
              )}
            />
            {ipcCodes.length > 0 && (
              <Box>
                <Typography variant="subtitle2" fontWeight={700} gutterBottom>
                  Gợi ý IPC
                </Typography>
                <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
                  {ipcCodes.slice(0, 12).map((item) => (
                    <Chip key={getReferenceLabel(item)} label={getReferenceLabel(item)} size="small" variant="outlined" />
                  ))}
                </Box>
              </Box>
            )}
          </Box>
        );
      case 'design':
        return (
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
            <Controller
              name="design_locarno_codes_text"
              control={control}
              render={({ field }) => (
                <TextField
                  {...field}
                  label="Mã Locarno"
                  placeholder="09-01, 09-02"
                  helperText="Nhập nhiều mã Locarno bằng dấu phẩy hoặc xuống dòng."
                  fullWidth
                  multiline
                  minRows={3}
                />
              )}
            />
            {locarnoCodes.length > 0 && (
              <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
                {locarnoCodes.slice(0, 12).map((item) => (
                  <Chip key={getReferenceLabel(item)} label={getReferenceLabel(item)} size="small" variant="outlined" />
                ))}
              </Box>
            )}
          </Box>
        );
      case 'trademark':
        return (
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
            <Controller
              name="trademark_nice_classes_text"
              control={control}
              render={({ field }) => (
                <TextField
                  {...field}
                  label="Nhóm Nice"
                  placeholder="1, 9, 35"
                  helperText="Nhập số nhóm Nice, ngăn cách bằng dấu phẩy hoặc xuống dòng."
                  fullWidth
                  multiline
                  minRows={2}
                />
              )}
            />
            <Controller
              name="trademark_vienna_codes_text"
              control={control}
              render={({ field }) => (
                <TextField
                  {...field}
                  label="Mã Vienna"
                  placeholder="01.01.01, 26.01.02"
                  fullWidth
                  multiline
                  minRows={3}
                />
              )}
            />
            {niceClasses.length > 0 && (
              <Box>
                <Typography variant="subtitle2" fontWeight={700} gutterBottom>
                  Gợi ý Nice
                </Typography>
                <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1, mb: 2 }}>
                  {niceClasses.slice(0, 8).map((item) => (
                    <Chip key={getReferenceLabel(item)} label={getReferenceLabel(item)} size="small" variant="outlined" />
                  ))}
                </Box>
              </Box>
            )}
            {viennaCodes.length > 0 && (
              <Box>
                <Typography variant="subtitle2" fontWeight={700} gutterBottom>
                  Gợi ý Vienna
                </Typography>
                <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
                  {viennaCodes.slice(0, 8).map((item) => (
                    <Chip key={getReferenceLabel(item)} label={getReferenceLabel(item)} size="small" variant="outlined" />
                  ))}
                </Box>
              </Box>
            )}
          </Box>
        );
      case 'copyright':
        return (
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
            <Controller
              name="copyright_work_type"
              control={control}
              render={({ field }) => <TextField {...field} label="Loại hình tác phẩm" fullWidth />}
            />
            {copyrightWorkTypes.length > 0 && (
              <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
                {copyrightWorkTypes.slice(0, 10).map((item) => (
                  <Chip key={getReferenceLabel(item)} label={getReferenceLabel(item)} size="small" variant="outlined" />
                ))}
              </Box>
            )}
          </Box>
        );
      default:
        return (
          <Box sx={{ color: 'text.secondary', py: 4 }}>
            <Typography variant="body1" fontWeight={600} gutterBottom>
              Thông tin phân loại
            </Typography>
            <Typography variant="body2">
              Loại tài sản này không có danh mục phân loại riêng cần gửi thêm trong payload hiện tại.
            </Typography>
          </Box>
        );
    }
  };

  return (
    <Box>
      <Alert severity="info" sx={{ mb: 3, borderRadius: 3 }}>
        Form hiện đã ghép luôn dữ liệu chi tiết và phân loại cho các loại tài sản đang hỗ trợ.
      </Alert>

      <Box
        sx={{
          position: 'sticky',
          top: { xs: 8, md: 16 },
          zIndex: 10,
          mb: 3,
          p: { xs: 1.5, sm: 2 },
          borderRadius: 3,
          border: '1px solid',
          borderColor: 'divider',
          backgroundColor: 'background.paper',
          boxShadow: '0 10px 24px rgba(15, 23, 42, 0.08)',
          display: 'flex',
          alignItems: { xs: 'stretch', sm: 'center' },
          justifyContent: 'space-between',
          flexDirection: { xs: 'column', sm: 'row' },
          gap: 1.5,
        }}
      >
        <Box>
          <Typography variant="subtitle1" fontWeight={700}>
            {initial ? 'Cập nhật hồ sơ tài sản' : 'Lưu hồ sơ tài sản mới'}
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Bạn có thể lưu nháp trước hoặc xuất bản ngay sau khi hoàn tất thông tin.
          </Typography>
        </Box>

        <Box sx={{ display: 'flex', gap: 1.5, flexWrap: 'wrap', justifyContent: 'flex-end' }}>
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

      <Tabs value={tab} onChange={(_, value) => setTab(value)} sx={{ mb: 3 }}>
        <Tab label="Thông tin chung" />
        <Tab label={`Chi tiết ${ASSET_TYPE_LABEL[assetType] ?? ''}`} />
        <Tab label="Phân loại" />
        <Tab label="Tệp đính kèm" />
      </Tabs>

      {tab === 0 && (
        <Box component="form" sx={{ display: 'flex', flexDirection: 'column', gap: 2 }} noValidate>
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
                  {(Object.entries(ASSET_TYPE_LABEL) as [string, string][]).map(([value, label]) => (
                    <MenuItem key={value} value={value}>
                      {label}
                    </MenuItem>
                  ))}
                </Select>
                <FormHelperText>{errors.asset_type?.message}</FormHelperText>
              </FormControl>
            )}
          />

          <Controller
            name="status"
            control={control}
            render={({ field }) => (
              <FormControl fullWidth required error={!!errors.status}>
                <InputLabel>Trạng thái</InputLabel>
                <Select {...field} label="Trạng thái">
                  {STATUS_OPTIONS.map((status) => (
                    <MenuItem key={status} value={status}>
                      {ASSET_STATUS_LABEL[status]}
                    </MenuItem>
                  ))}
                </Select>
                <FormHelperText>{errors.status?.message}</FormHelperText>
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
            render={({ field }) => <TextField {...field} label="Số công bố" fullWidth />}
          />

          <Controller
            name="publication_date"
            control={control}
            render={({ field }) => (
              <TextField {...field} label="Ngày công bố" type="date" InputLabelProps={{ shrink: true }} fullWidth />
            )}
          />

          <Controller
            name="grant_number"
            control={control}
            render={({ field }) => <TextField {...field} label="Số bằng / GCN" fullWidth />}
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
            render={({ field }) => <TextField {...field} label="Tên người nộp đơn" fullWidth />}
          />

          <Controller
            name="province_code"
            control={control}
            render={({ field }) => <TextField {...field} label="Mã tỉnh/thành" fullWidth />}
          />

          <Controller
            name="district_code"
            control={control}
            render={({ field }) => <TextField {...field} label="Mã quận/huyện" fullWidth />}
          />

          <Controller
            name="internal_notes"
            control={control}
            render={({ field }) => <TextField {...field} label="Ghi chú nội bộ" fullWidth multiline minRows={3} />}
          />

        </Box>
      )}

      {tab === 1 && renderDetailTab()}
      {tab === 2 && renderClassificationTab()}
      {tab === 3 && (
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
          <Alert severity="info" sx={{ borderRadius: 3 }}>
            Ảnh và tài liệu sẽ được tải lên ngay sau khi tạo hoặc cập nhật tài sản thành công.
          </Alert>

          <Box>
            <Typography variant="subtitle2" fontWeight={700} gutterBottom>
              Ảnh đính kèm
            </Typography>
            <Button variant="outlined" component="label">
              Chọn ảnh
              <input
                hidden
                type="file"
                accept="image/*"
                multiple
                onChange={(event) => {
                  const files = Array.from(event.target.files ?? []);
                  setImageFiles(files);
                }}
              />
            </Button>
            {imageFiles.length > 0 && (
              <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1, mt: 1.5 }}>
                {imageFiles.map((file) => (
                  <Chip key={file.name} label={file.name} size="small" />
                ))}
              </Box>
            )}
          </Box>

          <Box>
            <Typography variant="subtitle2" fontWeight={700} gutterBottom>
              Tài liệu đính kèm
            </Typography>
            <Button variant="outlined" component="label">
              Chọn tài liệu
              <input
                hidden
                type="file"
                multiple
                onChange={(event) => {
                  const files = Array.from(event.target.files ?? []);
                  setDocumentFiles(files);
                }}
              />
            </Button>
            {documentFiles.length > 0 && (
              <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1, mt: 1.5 }}>
                {documentFiles.map((file) => (
                  <Chip key={file.name} label={file.name} size="small" />
                ))}
              </Box>
            )}
          </Box>
        </Box>
      )}
    </Box>
  );
}
