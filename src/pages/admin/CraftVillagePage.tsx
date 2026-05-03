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
import DeleteForeverIcon from '@mui/icons-material/DeleteForever';
import RestoreIcon from '@mui/icons-material/Restore';
import SearchIcon from '@mui/icons-material/Search';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useAppDispatch, useAppSelector } from '@/hooks/useStore';
import {
  fetchCraftVillages,
  createCraftVillage,
  updateCraftVillage,
  deleteCraftVillage,
  hardDeleteCraftVillage,
  restoreCraftVillage,
} from '@/store/craftVillageSlice';
import { showSnackbar, showConfirmDialog } from '@/store/uiSlice';
import { PageTitle } from '@/components/common/PageTitle';
import { ConfirmDialog } from '@/components/common/ConfirmDialog';
import type { CraftVillage } from '@/types/entity.types';
import { useDebounce } from '@/hooks/useDebounce';
import { useAuth } from '@/hooks/useAuth';

const villageSchema = z.object({
  village_name: z.string().min(1, 'Tên làng nghề không được để trống'),
  address: z.string().min(1, 'Địa chỉ không được để trống'),
  district_code: z.string().min(1, 'Mã huyện không được để trống'),
  products: z.string().min(1, 'Sản phẩm không được để trống'),
  recognition_number: z.string().optional(),
  recognition_date: z.string().optional(),
  description: z.string().optional(),
});

type VillageFormData = z.infer<typeof villageSchema>;

type PendingAction = 'delete' | 'hardDelete' | 'restore';

export function CraftVillagePage() {
  const dispatch = useAppDispatch();
  const { user } = useAuth();
  const isAdmin = user?.role === 'admin';
  const { list, meta, loading, submitting, error } = useAppSelector((s) => s.craftVillage);
  const [page, setPage] = useState(0);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editTarget, setEditTarget] = useState<CraftVillage | null>(null);
  const [actionTarget, setActionTarget] = useState<CraftVillage | null>(null);
  const [pendingAction, setPendingAction] = useState<PendingAction | null>(null);
  const [keyword, setKeyword] = useState('');
  const debouncedKeyword = useDebounce(keyword);
  const isEdit = !!editTarget;

  const load = useCallback(() => {
    dispatch(fetchCraftVillages({ page: page + 1, limit: 10, q: debouncedKeyword || undefined }));
  }, [dispatch, page, debouncedKeyword]);

  useEffect(() => {
    load();
  }, [load]);

  const form = useForm<VillageFormData>({
    resolver: zodResolver(villageSchema),
    defaultValues: { village_name: '', address: '', district_code: '', products: '' },
  });

  const handleOpenCreate = () => {
    setEditTarget(null);
    form.reset({ village_name: '', address: '', district_code: '', products: '', recognition_number: '', recognition_date: '', description: '' });
    setDialogOpen(true);
  };

  const handleOpenEdit = (village: CraftVillage) => {
    setEditTarget(village);
    form.reset({
      village_name: village.village_name,
      address: village.address,
      district_code: village.district_code,
      products: village.products.join(', '),
      recognition_number: village.recognition_number ?? '',
      recognition_date: village.recognition_date ?? '',
      description: village.description ?? '',
    });
    setDialogOpen(true);
  };

  const handleSubmit = async (data: VillageFormData) => {
    const payload = {
      ...data,
      products: data.products.split(',').map((p) => p.trim()).filter(Boolean),
      recognition_number: data.recognition_number || undefined,
      recognition_date: data.recognition_date || undefined,
      description: data.description || undefined,
    };
    if (isEdit && editTarget) {
      const result = await dispatch(updateCraftVillage({ id: editTarget.id, payload }));
      if (updateCraftVillage.fulfilled.match(result)) {
        dispatch(showSnackbar({ message: 'Đã cập nhật làng nghề', severity: 'success' }));
        setDialogOpen(false);
      } else {
        dispatch(showSnackbar({ message: String(result.payload ?? 'Cập nhật thất bại'), severity: 'error' }));
      }
    } else {
      const result = await dispatch(createCraftVillage(payload));
      if (createCraftVillage.fulfilled.match(result)) {
        dispatch(showSnackbar({ message: 'Đã tạo làng nghề', severity: 'success' }));
        setDialogOpen(false);
      } else {
        dispatch(showSnackbar({ message: String(result.payload ?? 'Tạo thất bại'), severity: 'error' }));
      }
    }
  };

  const openActionConfirm = (village: CraftVillage, action: PendingAction) => {
    setActionTarget(village);
    setPendingAction(action);
    const titles: Record<PendingAction, string> = {
      delete: 'Xóa làng nghề',
      hardDelete: 'Xóa vĩnh viễn',
      restore: 'Khôi phục làng nghề',
    };
    const messages: Record<PendingAction, string> = {
      delete: `Xác nhận xóa làng nghề "${village.village_name}"?`,
      hardDelete: `Xóa vĩnh viễn "${village.village_name}"? Hành động này không thể hoàn tác.`,
      restore: `Khôi phục làng nghề "${village.village_name}"?`,
    };
    dispatch(showConfirmDialog({ title: titles[action], message: messages[action] }));
  };

  const handleActionConfirm = async () => {
    if (!actionTarget || !pendingAction) return;
    const id = actionTarget.id;
    let result;
    if (pendingAction === 'delete') {
      result = await dispatch(deleteCraftVillage(id));
      if (deleteCraftVillage.fulfilled.match(result)) {
        dispatch(showSnackbar({ message: 'Đã xóa làng nghề', severity: 'success' }));
      } else {
        dispatch(showSnackbar({ message: String(result.payload ?? 'Xóa thất bại'), severity: 'error' }));
      }
    } else if (pendingAction === 'hardDelete') {
      result = await dispatch(hardDeleteCraftVillage(id));
      if (hardDeleteCraftVillage.fulfilled.match(result)) {
        dispatch(showSnackbar({ message: 'Đã xóa vĩnh viễn', severity: 'success' }));
      } else {
        dispatch(showSnackbar({ message: String(result.payload ?? 'Xóa thất bại'), severity: 'error' }));
      }
    } else {
      result = await dispatch(restoreCraftVillage(id));
      if (restoreCraftVillage.fulfilled.match(result)) {
        dispatch(showSnackbar({ message: 'Đã khôi phục làng nghề', severity: 'success' }));
      } else {
        dispatch(showSnackbar({ message: String(result.payload ?? 'Khôi phục thất bại'), severity: 'error' }));
      }
    }
    setActionTarget(null);
    setPendingAction(null);
  };

  return (
    <Container maxWidth="lg">
      <PageTitle
        title="Quản lý Làng nghề"
        subtitle="Danh sách làng nghề được công nhận tại Bắc Ninh"
        actions={
          <Button variant="contained" startIcon={<AddIcon />} onClick={handleOpenCreate}>
            Thêm làng nghề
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
          placeholder="Tìm theo tên, địa chỉ..."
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
              <TableCell sx={{ fontWeight: 700 }}>Tên làng nghề</TableCell>
              <TableCell sx={{ fontWeight: 700 }}>Sản phẩm</TableCell>
              <TableCell sx={{ fontWeight: 700 }}>Địa chỉ</TableCell>
              <TableCell sx={{ fontWeight: 700 }}>Số QĐ công nhận</TableCell>
              <TableCell sx={{ fontWeight: 700 }}>Trạng thái</TableCell>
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
                  Chưa có làng nghề nào
                </TableCell>
              </TableRow>
            ) : (
              list.map((village) => {
                const isDeleted = !!village.deleted_at;
                return (
                  <TableRow key={village.id} hover sx={{ opacity: isDeleted ? 0.6 : 1 }}>
                    <TableCell>
                      <Typography variant="body2" fontWeight={500}>{village.village_name}</Typography>
                    </TableCell>
                    <TableCell>
                      <Stack direction="row" spacing={0.5} flexWrap="wrap" useFlexGap>
                        {village.products.slice(0, 3).map((p) => (
                          <Chip key={p} label={p} size="small" />
                        ))}
                        {village.products.length > 3 && (
                          <Chip label={`+${village.products.length - 3}`} size="small" variant="outlined" />
                        )}
                      </Stack>
                    </TableCell>
                    <TableCell sx={{ maxWidth: 180 }}>
                      <Typography variant="body2" noWrap>{village.address}</Typography>
                    </TableCell>
                    <TableCell>{village.recognition_number ?? '—'}</TableCell>
                    <TableCell>
                      {isDeleted ? (
                        <Chip label="Đã xóa" size="small" color="error" variant="outlined" />
                      ) : (
                        <Chip label="Hoạt động" size="small" color="success" variant="outlined" />
                      )}
                    </TableCell>
                    <TableCell align="right">
                      <Stack direction="row" spacing={0.5} justifyContent="flex-end">
                        {!isDeleted && (
                          <Tooltip title="Sửa">
                            <IconButton size="small" onClick={() => handleOpenEdit(village)}>
                              <EditIcon fontSize="small" />
                            </IconButton>
                          </Tooltip>
                        )}
                        {!isDeleted && (
                          <Tooltip title="Xóa">
                            <IconButton size="small" color="error" onClick={() => openActionConfirm(village, 'delete')}>
                              <DeleteIcon fontSize="small" />
                            </IconButton>
                          </Tooltip>
                        )}
                        {isDeleted && (
                          <Tooltip title="Khôi phục">
                            <IconButton size="small" color="success" onClick={() => openActionConfirm(village, 'restore')}>
                              <RestoreIcon fontSize="small" />
                            </IconButton>
                          </Tooltip>
                        )}
                        {isDeleted && isAdmin && (
                          <Tooltip title="Xóa vĩnh viễn">
                            <IconButton size="small" color="error" onClick={() => openActionConfirm(village, 'hardDelete')}>
                              <DeleteForeverIcon fontSize="small" />
                            </IconButton>
                          </Tooltip>
                        )}
                      </Stack>
                    </TableCell>
                  </TableRow>
                );
              })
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
        <DialogTitle>{isEdit ? 'Sửa làng nghề' : 'Thêm làng nghề'}</DialogTitle>
        <DialogContent>
          <Stack spacing={2} sx={{ pt: 1 }}>
            <Controller
              name="village_name"
              control={form.control}
              render={({ field }) => (
                <TextField
                  {...field}
                  label="Tên làng nghề *"
                  error={!!form.formState.errors.village_name}
                  helperText={form.formState.errors.village_name?.message}
                  fullWidth
                />
              )}
            />
            <Controller
              name="products"
              control={form.control}
              render={({ field }) => (
                <TextField
                  {...field}
                  label="Sản phẩm * (phân cách bởi dấu phẩy)"
                  error={!!form.formState.errors.products}
                  helperText={form.formState.errors.products?.message ?? 'Ví dụ: Gốm sứ, Tranh dân gian'}
                  fullWidth
                />
              )}
            />
            <Controller
              name="address"
              control={form.control}
              render={({ field }) => (
                <TextField
                  {...field}
                  label="Địa chỉ *"
                  error={!!form.formState.errors.address}
                  helperText={form.formState.errors.address?.message}
                  fullWidth
                  multiline
                  rows={2}
                />
              )}
            />
            <Controller
              name="district_code"
              control={form.control}
              render={({ field }) => (
                <TextField
                  {...field}
                  label="Mã huyện *"
                  error={!!form.formState.errors.district_code}
                  helperText={form.formState.errors.district_code?.message}
                  fullWidth
                />
              )}
            />
            <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
              <Controller
                name="recognition_number"
                control={form.control}
                render={({ field }) => (
                  <TextField {...field} label="Số QĐ công nhận" fullWidth />
                )}
              />
              <Controller
                name="recognition_date"
                control={form.control}
                render={({ field }) => (
                  <TextField {...field} label="Ngày công nhận" type="date" fullWidth InputLabelProps={{ shrink: true }} />
                )}
              />
            </Stack>
            <Controller
              name="description"
              control={form.control}
              render={({ field }) => (
                <TextField {...field} label="Mô tả" fullWidth multiline rows={3} />
              )}
            />
          </Stack>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDialogOpen(false)}>Hủy</Button>
          <Button
            variant="contained"
            disabled={submitting}
            startIcon={submitting ? <CircularProgress size={16} /> : null}
            onClick={form.handleSubmit(handleSubmit)}
          >
            Lưu
          </Button>
        </DialogActions>
      </Dialog>

      <ConfirmDialog onConfirm={handleActionConfirm} />
    </Container>
  );
}
