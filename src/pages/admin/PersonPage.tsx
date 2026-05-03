import { useCallback, useEffect, useState } from 'react';
import {
  Alert,
  Box,
  Button,
  CircularProgress,
  Container,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  IconButton,
  InputAdornment,
  Paper,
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
  fetchPersons,
  fetchPersonById,
  createPerson,
  updatePerson,
  deletePerson,
  clearDetail,
} from '@/store/personSlice';
import { showSnackbar, showConfirmDialog } from '@/store/uiSlice';
import { PageTitle } from '@/components/common/PageTitle';
import { ConfirmDialog } from '@/components/common/ConfirmDialog';
import type { Person } from '@/types/entity.types';
import { useDebounce } from '@/hooks/useDebounce';
import { useAuth } from '@/hooks/useAuth';

const personSchema = z.object({
  full_name: z.string().min(1, 'Họ tên không được để trống'),
  full_name_en: z.string().optional(),
  id_number: z.string().optional(),
  nationality: z.string().optional(),
  address: z.string().optional(),
  district_code: z.string().optional(),
  province_code: z.string().optional(),
  phone: z.string().optional(),
  email: z.string().email('Email không hợp lệ').optional().or(z.literal('')),
});

type PersonFormData = z.infer<typeof personSchema>;

export function PersonPage() {
  const dispatch = useAppDispatch();
  const { user } = useAuth();
  const { list, meta, loading, detailLoading, submitting, error } = useAppSelector((s) => s.person);
  const [page, setPage] = useState(0);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editTarget, setEditTarget] = useState<Person | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Person | null>(null);
  const [keyword, setKeyword] = useState('');
  const debouncedKeyword = useDebounce(keyword);
  const isEdit = !!editTarget;

  const load = useCallback(() => {
    dispatch(fetchPersons({ page: page + 1, limit: 10, q: debouncedKeyword || undefined }));
  }, [dispatch, page, debouncedKeyword]);

  useEffect(() => {
    load();
  }, [load]);

  const form = useForm<PersonFormData>({
    resolver: zodResolver(personSchema),
    defaultValues: { full_name: '' },
  });

  const handleOpenCreate = () => {
    setEditTarget(null);
    dispatch(clearDetail());
    form.reset({
      full_name: '',
      full_name_en: '',
      id_number: '',
      nationality: '',
      address: '',
      district_code: '',
      province_code: '',
      phone: '',
      email: '',
    });
    setDialogOpen(true);
  };

  const handleOpenEdit = async (person: Person) => {
    const result = await dispatch(fetchPersonById(person.id));
    if (fetchPersonById.fulfilled.match(result)) {
      const detail = result.payload;
      setEditTarget(detail);
      form.reset({
        full_name: detail.full_name,
        full_name_en: detail.full_name_en ?? '',
        id_number: detail.id_number ?? '',
        nationality: detail.nationality ?? '',
        address: detail.address ?? '',
        district_code: detail.district_code ?? '',
        province_code: detail.province_code ?? '',
        phone: detail.phone ?? '',
        email: detail.email ?? '',
      });
      setDialogOpen(true);
      return;
    }

    dispatch(
      showSnackbar({
        message: String(result.payload ?? 'Không thể tải chi tiết cá nhân'),
        severity: 'error',
      })
    );
  };

  const handleSubmit = async (data: PersonFormData) => {
    const payload = {
      ...data,
      full_name_en: data.full_name_en || undefined,
      id_number: data.id_number || undefined,
      nationality: data.nationality || undefined,
      address: data.address || undefined,
      district_code: data.district_code || undefined,
      province_code: data.province_code || undefined,
      phone: data.phone || undefined,
      email: data.email || undefined,
    };
    if (isEdit && editTarget) {
      const result = await dispatch(updatePerson({ id: editTarget.id, payload }));
      if (updatePerson.fulfilled.match(result)) {
        dispatch(showSnackbar({ message: 'Đã cập nhật cá nhân', severity: 'success' }));
        setDialogOpen(false);
      } else {
        dispatch(showSnackbar({ message: String(result.payload ?? 'Cập nhật thất bại'), severity: 'error' }));
      }
    } else {
      const result = await dispatch(createPerson(payload));
      if (createPerson.fulfilled.match(result)) {
        dispatch(showSnackbar({ message: 'Đã tạo cá nhân', severity: 'success' }));
        setDialogOpen(false);
      } else {
        dispatch(showSnackbar({ message: String(result.payload ?? 'Tạo thất bại'), severity: 'error' }));
      }
    }
  };

  const handleDeleteConfirm = async () => {
    if (!deleteTarget) return;
    const result = await dispatch(deletePerson(deleteTarget.id));
    if (deletePerson.fulfilled.match(result)) {
      dispatch(showSnackbar({ message: 'Đã xóa', severity: 'success' }));
    } else {
      dispatch(showSnackbar({ message: String(result.payload ?? 'Xóa thất bại'), severity: 'error' }));
    }
  };

  const handleOpenDelete = (person: Person) => {
    setDeleteTarget(person);
    dispatch(showConfirmDialog({ title: 'Xóa cá nhân', message: `Xác nhận xóa "${person.full_name}"?` }));
  };

  return (
    <Container maxWidth="lg">
      <PageTitle
        title="Quản lý Cá nhân"
        subtitle="Danh sách cá nhân đăng ký sở hữu trí tuệ"
        actions={
          <Button variant="contained" startIcon={<AddIcon />} onClick={handleOpenCreate}>
            Thêm cá nhân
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
          placeholder="Tìm theo họ tên, CMND/CCCD..."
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
              <TableCell sx={{ fontWeight: 700 }}>Họ tên</TableCell>
              <TableCell sx={{ fontWeight: 700 }}>CMND / CCCD</TableCell>
              <TableCell sx={{ fontWeight: 700 }}>Quốc tịch</TableCell>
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
                  Chưa có cá nhân nào
                </TableCell>
              </TableRow>
            ) : (
              list.map((person) => (
                <TableRow key={person.id} hover>
                  <TableCell>
                    <Typography variant="body2" fontWeight={500}>{person.full_name}</Typography>
                    {person.full_name_en && (
                      <Typography variant="caption" color="text.secondary">{person.full_name_en}</Typography>
                    )}
                  </TableCell>
                  <TableCell>{person.id_number ?? '—'}</TableCell>
                  <TableCell>{person.nationality ?? '—'}</TableCell>
                  <TableCell>{person.phone ?? '—'}</TableCell>
                  <TableCell>{person.email ?? '—'}</TableCell>
                  <TableCell align="right">
                    <Stack direction="row" spacing={0.5} justifyContent="flex-end">
                      <Tooltip title="Sửa">
                        <IconButton size="small" onClick={() => handleOpenEdit(person)}>
                          <EditIcon fontSize="small" />
                        </IconButton>
                      </Tooltip>
                      {user?.role === 'admin' && (
                        <Tooltip title="Xóa">
                          <IconButton size="small" color="error" onClick={() => handleOpenDelete(person)}>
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
        <DialogTitle>{isEdit ? 'Sửa cá nhân' : 'Thêm cá nhân'}</DialogTitle>
        <DialogContent>
          <Stack spacing={2} sx={{ pt: 1 }}>
            {detailLoading && isEdit && (
              <Box sx={{ display: 'flex', justifyContent: 'center', py: 2 }}>
                <CircularProgress size={24} />
              </Box>
            )}
            <Controller
              name="full_name"
              control={form.control}
              render={({ field }) => (
                <TextField
                  {...field}
                  label="Họ và tên *"
                  error={!!form.formState.errors.full_name}
                  helperText={form.formState.errors.full_name?.message}
                  fullWidth
                />
              )}
            />
            <Controller
              name="full_name_en"
              control={form.control}
              render={({ field }) => (
                <TextField {...field} label="Họ tên (tiếng Anh)" fullWidth />
              )}
            />
            <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
              <Controller
                name="id_number"
                control={form.control}
                render={({ field }) => (
                  <TextField {...field} label="CMND / CCCD" fullWidth />
                )}
              />
              <Controller
                name="nationality"
                control={form.control}
                render={({ field }) => (
                  <TextField {...field} label="Quốc tịch" fullWidth />
                )}
              />
            </Stack>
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
