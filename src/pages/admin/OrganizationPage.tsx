import { useCallback, useEffect, useState } from 'react';
import {
  Alert,
  Box,
  Button,
  Chip,
  CircularProgress,
  Container,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  FormControl,
  IconButton,
  InputAdornment,
  InputLabel,
  MenuItem,
  Paper,
  Select,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TablePagination,
  TableRow,
  TextField,
  Tooltip,
  Typography,
} from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';
import SearchIcon from '@mui/icons-material/Search';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useAppDispatch, useAppSelector } from '@/hooks/useStore';
import {
  fetchOrganizations,
  fetchOrganizationById,
  createOrganization,
  updateOrganization,
  deleteOrganization,
  clearDetail,
} from '@/store/organizationSlice';
import { showSnackbar, showConfirmDialog } from '@/store/uiSlice';
import { PageTitle } from '@/components/common/PageTitle';
import { ConfirmDialog } from '@/components/common/ConfirmDialog';
import type { Organization, OrgType } from '@/types/entity.types';
import { useDebounce } from '@/hooks/useDebounce';
import { useAuth } from '@/hooks/useAuth';

const ORG_TYPE_LABEL: Record<OrgType, string> = {
  company: 'Doanh nghiệp',
  cooperative: 'Hợp tác xã',
  association: 'Hiệp hội',
  state_agency: 'Cơ quan nhà nước',
  other: 'Khác',
};

const orgSchema = z.object({
  org_name: z.string().min(1, 'Tên tổ chức không được để trống'),
  org_name_en: z.string().optional(),
  org_type: z.enum(['company', 'cooperative', 'association', 'state_agency', 'other']).optional(),
  tax_code: z.string().optional(),
  address: z.string().optional(),
  district_code: z.string().optional(),
  province_code: z.string().optional(),
  phone: z.string().optional(),
  email: z.string().email('Email không hợp lệ').optional().or(z.literal('')),
  website: z.string().optional(),
});

type OrgFormData = z.infer<typeof orgSchema>;

export function OrganizationPage() {
  const dispatch = useAppDispatch();
  const { user } = useAuth();
  const { list, meta, loading, detailLoading, submitting, error } = useAppSelector((s) => s.organization);
  const [page, setPage] = useState(0);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editTarget, setEditTarget] = useState<Organization | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Organization | null>(null);
  const [keyword, setKeyword] = useState('');
  const debouncedKeyword = useDebounce(keyword);
  const isEdit = !!editTarget;

  const load = useCallback(() => {
    dispatch(fetchOrganizations({ page: page + 1, limit: 10, q: debouncedKeyword || undefined }));
  }, [dispatch, page, debouncedKeyword]);

  useEffect(() => {
    load();
  }, [load]);

  const form = useForm<OrgFormData>({
    resolver: zodResolver(orgSchema),
    defaultValues: { org_name: '' },
  });

  const handleOpenCreate = () => {
    setEditTarget(null);
    dispatch(clearDetail());
    form.reset({
      org_name: '',
      org_name_en: '',
      org_type: undefined,
      tax_code: '',
      address: '',
      district_code: '',
      province_code: '',
      phone: '',
      email: '',
      website: '',
    });
    setDialogOpen(true);
  };

  const handleOpenEdit = async (org: Organization) => {
    const result = await dispatch(fetchOrganizationById(org.id));
    if (fetchOrganizationById.fulfilled.match(result)) {
      const detail = result.payload;
      setEditTarget(detail);
      form.reset({
        org_name: detail.org_name,
        org_name_en: detail.org_name_en ?? '',
        org_type: detail.org_type,
        tax_code: detail.tax_code ?? '',
        address: detail.address ?? '',
        district_code: detail.district_code ?? '',
        province_code: detail.province_code ?? '',
        phone: detail.phone ?? '',
        email: detail.email ?? '',
        website: detail.website ?? '',
      });
      setDialogOpen(true);
      return;
    }

    dispatch(
      showSnackbar({
        message: String(result.payload ?? 'Không thể tải chi tiết tổ chức'),
        severity: 'error',
      })
    );
  };

  const handleSubmit = async (data: OrgFormData) => {
    const payload = {
      ...data,
      org_name_en: data.org_name_en || undefined,
      org_type: data.org_type || undefined,
      tax_code: data.tax_code || undefined,
      address: data.address || undefined,
      district_code: data.district_code || undefined,
      province_code: data.province_code || undefined,
      phone: data.phone || undefined,
      email: data.email || undefined,
      website: data.website || undefined,
    };
    if (isEdit && editTarget) {
      const result = await dispatch(updateOrganization({ id: editTarget.id, payload }));
      if (updateOrganization.fulfilled.match(result)) {
        dispatch(showSnackbar({ message: 'Đã cập nhật tổ chức', severity: 'success' }));
        setDialogOpen(false);
      } else {
        dispatch(showSnackbar({ message: String(result.payload ?? 'Cập nhật thất bại'), severity: 'error' }));
      }
    } else {
      const result = await dispatch(createOrganization(payload));
      if (createOrganization.fulfilled.match(result)) {
        dispatch(showSnackbar({ message: 'Đã tạo tổ chức', severity: 'success' }));
        setDialogOpen(false);
      } else {
        dispatch(showSnackbar({ message: String(result.payload ?? 'Tạo thất bại'), severity: 'error' }));
      }
    }
  };

  const handleDeleteConfirm = async () => {
    if (!deleteTarget) return;
      const result = await dispatch(deleteOrganization(deleteTarget.id));
      if (deleteOrganization.fulfilled.match(result)) {
        dispatch(showSnackbar({ message: 'Đã xóa tổ chức', severity: 'success' }));
      } else {
      dispatch(showSnackbar({ message: String(result.payload ?? 'Xóa thất bại'), severity: 'error' }));
    }
  };

  const handleOpenDelete = (org: Organization) => {
    setDeleteTarget(org);
    dispatch(showConfirmDialog({ title: 'Xóa tổ chức', message: `Xác nhận xóa tổ chức "${org.org_name}"?` }));
  };

  return (
    <Container maxWidth="lg">
      <PageTitle
        title="Quản lý Tổ chức"
        subtitle="Danh sách tổ chức, doanh nghiệp đăng ký sở hữu trí tuệ"
        actions={
          <Button variant="contained" startIcon={<AddIcon />} onClick={handleOpenCreate}>
            Thêm tổ chức
          </Button>
        }
      />

      {error && (
        <Alert severity="error" sx={{ mb: 2 }}>
          {error}
        </Alert>
      )}

      <Box sx={{ mb: 2 }}>
        <TextField
          size="small"
          placeholder="Tìm theo tên, mã số thuế..."
          value={keyword}
          onChange={(e) => { setKeyword(e.target.value); setPage(0); }}
          sx={{ width: { xs: '100%', sm: 360 } }}
          InputProps={{
            startAdornment: (
              <InputAdornment position="start">
                <SearchIcon fontSize="small" />
              </InputAdornment>
            ),
          }}
        />
      </Box>

      <TableContainer component={Paper} variant="outlined" sx={{ borderRadius: 2 }}>
        <Table size="small">
          <TableHead>
            <TableRow sx={{ bgcolor: 'grey.50' }}>
              <TableCell sx={{ fontWeight: 700 }}>Tên tổ chức</TableCell>
              <TableCell sx={{ fontWeight: 700 }}>Loại hình</TableCell>
              <TableCell sx={{ fontWeight: 700 }}>Mã số thuế</TableCell>
              <TableCell sx={{ fontWeight: 700 }}>Điện thoại</TableCell>
              <TableCell sx={{ fontWeight: 700 }}>Email</TableCell>
              <TableCell align="right" sx={{ fontWeight: 700 }}>Thao tác</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {loading ? (
              <TableRow>
                <TableCell colSpan={6} align="center" sx={{ py: 4 }}>
                  <CircularProgress size={32} />
                </TableCell>
              </TableRow>
            ) : list.length === 0 ? (
              <TableRow>
                <TableCell colSpan={6} align="center" sx={{ py: 4, color: 'text.secondary' }}>
                  Chưa có tổ chức nào
                </TableCell>
              </TableRow>
            ) : (
              list.map((org) => (
                <TableRow key={org.id} hover>
                  <TableCell>
                    <Typography variant="body2" fontWeight={500}>{org.org_name}</Typography>
                    {org.org_name_en && (
                      <Typography variant="caption" color="text.secondary">{org.org_name_en}</Typography>
                    )}
                  </TableCell>
                  <TableCell>
                    {org.org_type ? (
                      <Chip label={ORG_TYPE_LABEL[org.org_type]} size="small" variant="outlined" />
                    ) : '—'}
                  </TableCell>
                  <TableCell>{org.tax_code ?? '—'}</TableCell>
                  <TableCell>{org.phone ?? '—'}</TableCell>
                  <TableCell>{org.email ?? '—'}</TableCell>
                  <TableCell align="right">
                    <Stack direction="row" spacing={0.5} justifyContent="flex-end">
                      <Tooltip title="Sửa">
                        <IconButton size="small" onClick={() => handleOpenEdit(org)}>
                          <EditIcon fontSize="small" />
                        </IconButton>
                      </Tooltip>
                      {user?.role === 'admin' && (
                        <Tooltip title="Xóa">
                          <IconButton
                            size="small"
                            color="error"
                            onClick={() => handleOpenDelete(org)}
                          >
                            <DeleteIcon fontSize="small" />
                          </IconButton>
                        </Tooltip>
                      )}
                    </Stack>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
        {meta && (
          <TablePagination
            component="div"
            count={meta.total}
            page={page}
            rowsPerPage={10}
            rowsPerPageOptions={[10]}
            onPageChange={(_, newPage) => setPage(newPage)}
            labelDisplayedRows={({ from, to, count }) => `${from}–${to} / ${count}`}
          />
        )}
      </TableContainer>

      <Dialog open={dialogOpen} onClose={() => setDialogOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle>{isEdit ? 'Sửa tổ chức' : 'Thêm tổ chức'}</DialogTitle>
        <DialogContent>
          <Stack spacing={2} sx={{ pt: 1 }}>
            {detailLoading && isEdit && (
              <Box sx={{ display: 'flex', justifyContent: 'center', py: 2 }}>
                <CircularProgress size={24} />
              </Box>
            )}
            <Controller
              name="org_name"
              control={form.control}
              render={({ field }) => (
                <TextField
                  {...field}
                  label="Tên tổ chức *"
                  error={!!form.formState.errors.org_name}
                  helperText={form.formState.errors.org_name?.message}
                  fullWidth
                />
              )}
            />
            <Controller
              name="org_name_en"
              control={form.control}
              render={({ field }) => (
                <TextField {...field} label="Tên tiếng Anh" fullWidth />
              )}
            />
            <Controller
              name="org_type"
              control={form.control}
              render={({ field }) => (
                <FormControl fullWidth>
                  <InputLabel>Loại hình</InputLabel>
                  <Select {...field} label="Loại hình" value={field.value ?? ''}>
                    <MenuItem value=""><em>Không chọn</em></MenuItem>
                    {(Object.entries(ORG_TYPE_LABEL) as [OrgType, string][]).map(([k, v]) => (
                      <MenuItem key={k} value={k}>{v}</MenuItem>
                    ))}
                  </Select>
                </FormControl>
              )}
            />
            <Controller
              name="tax_code"
              control={form.control}
              render={({ field }) => (
                <TextField {...field} label="Mã số thuế" fullWidth />
              )}
            />
            <Controller
              name="address"
              control={form.control}
              render={({ field }) => (
                <TextField {...field} label="Địa chỉ" fullWidth multiline rows={2} />
              )}
            />
            <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
              <Controller
                name="district_code"
                control={form.control}
                render={({ field }) => (
                  <TextField {...field} label="Mã quận/huyện" fullWidth />
                )}
              />
              <Controller
                name="province_code"
                control={form.control}
                render={({ field }) => (
                  <TextField {...field} label="Mã tỉnh/thành" fullWidth />
                )}
              />
            </Stack>
            <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
              <Controller
                name="phone"
                control={form.control}
                render={({ field }) => (
                  <TextField {...field} label="Điện thoại" fullWidth />
                )}
              />
              <Controller
                name="email"
                control={form.control}
                render={({ field }) => (
                  <TextField
                    {...field}
                    label="Email"
                    error={!!form.formState.errors.email}
                    helperText={form.formState.errors.email?.message}
                    fullWidth
                  />
                )}
              />
            </Stack>
            <Controller
              name="website"
              control={form.control}
              render={({ field }) => (
                <TextField {...field} label="Website" fullWidth />
              )}
            />
          </Stack>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDialogOpen(false)}>Hủy</Button>
          <Button
            variant="contained"
            disabled={submitting || detailLoading}
            startIcon={submitting ? <CircularProgress size={16} /> : null}
            onClick={form.handleSubmit(handleSubmit)}
          >
            Lưu
          </Button>
        </DialogActions>
      </Dialog>

      <ConfirmDialog onConfirm={handleDeleteConfirm} />
    </Container>
  );
}
