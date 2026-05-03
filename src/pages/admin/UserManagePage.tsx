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
  FormControl,
  FormControlLabel,
  InputLabel,
  MenuItem,
  Stack,
  Select,
  Switch,
  TextField,
  Typography,
} from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import SearchIcon from '@mui/icons-material/Search';
import InputAdornment from '@mui/material/InputAdornment';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useAppDispatch, useAppSelector } from '@/hooks/useStore';
import {
  fetchUsers,
  createUser,
  updateUser,
  deleteUser,
  resetUserPassword,
  toggleUserActive,
} from '@/store/userSlice';
import { showSnackbar } from '@/store/uiSlice';
import { UserTable } from '@/components/admin/UserTable';
import { PageTitle } from '@/components/common/PageTitle';
import type { User } from '@/types/user.types';
import { useDebounce } from '@/hooks/useDebounce';

const createSchema = z.object({
  username: z.string().min(3, 'Tối thiểu 3 ký tự'),
  full_name: z.string().min(1, 'Họ tên không được để trống'),
  email: z.string().email('Email không hợp lệ').optional().or(z.literal('')),
  password: z.string().min(8, 'Mật khẩu tối thiểu 8 ký tự'),
  role: z.enum(['admin', 'staff']),
});

const editSchema = z.object({
  full_name: z.string().min(1, 'Họ tên không được để trống'),
  email: z.string().email('Email không hợp lệ'),
  role: z.enum(['admin', 'staff']),
  is_active: z.boolean(),
});

type CreateFormData = z.infer<typeof createSchema>;
type EditFormData = z.infer<typeof editSchema>;
const resetPasswordSchema = z.object({
  new_password: z.string().min(8, 'Mật khẩu tối thiểu 8 ký tự'),
});
type ResetPasswordFormData = z.infer<typeof resetPasswordSchema>;

export function UserManagePage() {
  const dispatch = useAppDispatch();
  const { list, meta, loading, submitting, error } = useAppSelector((s) => s.user);
  const [page, setPage] = useState(1);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [resetDialogOpen, setResetDialogOpen] = useState(false);
  const [editTarget, setEditTarget] = useState<User | null>(null);
  const [resetTarget, setResetTarget] = useState<User | null>(null);
  const [keyword, setKeyword] = useState('');
  const debouncedKeyword = useDebounce(keyword);
  const isEdit = !!editTarget;

  const loadUsers = useCallback(() => {
    dispatch(fetchUsers({ page, limit: 10, q: debouncedKeyword || undefined }));
  }, [debouncedKeyword, dispatch, page]);

  useEffect(() => {
    loadUsers();
  }, [loadUsers]);

  const createForm = useForm<CreateFormData>({
    resolver: zodResolver(createSchema),
    defaultValues: { role: 'staff', email: '' },
  });

  const editForm = useForm<EditFormData>({
    resolver: zodResolver(editSchema),
  });
  const resetPasswordForm = useForm<ResetPasswordFormData>({
    resolver: zodResolver(resetPasswordSchema),
    defaultValues: { new_password: '' },
  });

  const handleOpenCreate = () => {
    setEditTarget(null);
    createForm.reset({
      role: 'staff',
      username: '',
      full_name: '',
      email: '',
      password: '',
    });
    setDialogOpen(true);
  };

  const handleOpenEdit = (user: User) => {
    setEditTarget(user);
    editForm.reset({
      full_name: user.full_name ?? '',
      email: user.email,
      role: user.role,
      is_active: user.is_active,
    });
    setDialogOpen(true);
  };

  const handleSubmitCreate = async (data: CreateFormData) => {
    const payload = {
      username: data.username,
      full_name: data.full_name,
      email: data.email || undefined,
      password: data.password,
      role: data.role,
    };

    const result = await dispatch(createUser(payload));
    if (createUser.fulfilled.match(result)) {
      dispatch(showSnackbar({ message: 'Đã tạo tài khoản', severity: 'success' }));
      setDialogOpen(false);
    } else {
      dispatch(showSnackbar({ message: String(result.payload ?? 'Tạo tài khoản thất bại'), severity: 'error' }));
    }
  };

  const handleSubmitEdit = async (data: EditFormData) => {
    if (!editTarget) return;
    const result = await dispatch(updateUser({ id: editTarget.id, payload: data }));
    if (updateUser.fulfilled.match(result)) {
      dispatch(showSnackbar({ message: 'Đã cập nhật', severity: 'success' }));
      setDialogOpen(false);
    } else {
      dispatch(showSnackbar({ message: 'Cập nhật thất bại', severity: 'error' }));
    }
  };

  const handleDelete = async (id: string) => {
    const result = await dispatch(deleteUser(id));
    if (deleteUser.fulfilled.match(result)) {
      dispatch(showSnackbar({ message: 'Đã xóa tài khoản', severity: 'success' }));
    }
  };

  const handleToggleActive = async (id: string) => {
    const result = await dispatch(toggleUserActive(id));
    if (toggleUserActive.fulfilled.match(result)) {
      dispatch(showSnackbar({ message: 'Đã cập nhật trạng thái tài khoản', severity: 'success' }));
    } else {
      dispatch(showSnackbar({ message: 'Cập nhật trạng thái thất bại', severity: 'error' }));
    }
  };

  const handleOpenResetPassword = (user: User) => {
    setResetTarget(user);
    resetPasswordForm.reset({ new_password: '' });
    setResetDialogOpen(true);
  };

  const handleSubmitResetPassword = async (data: ResetPasswordFormData) => {
    if (!resetTarget) return;
    const result = await dispatch(resetUserPassword({ id: resetTarget.id, payload: data }));
    if (resetUserPassword.fulfilled.match(result)) {
      dispatch(showSnackbar({ message: 'Đã đặt lại mật khẩu', severity: 'success' }));
      setResetDialogOpen(false);
    } else {
      dispatch(showSnackbar({ message: 'Đặt lại mật khẩu thất bại', severity: 'error' }));
    }
  };

  return (
    <Container maxWidth="lg">
      <PageTitle
        title="Quản lý Tài khoản"
        subtitle="Quản lý tài khoản nội bộ, phân quyền và trạng thái hoạt động"
        actions={
          <Button variant="contained" startIcon={<AddIcon />} onClick={handleOpenCreate}>
            Thêm tài khoản
          </Button>
        }
      />

      <Box
        sx={{
          p: { xs: 2, md: 2.5 },
          mb: 3,
          borderRadius: 4,
          border: '1px solid',
          borderColor: 'divider',
          background: 'linear-gradient(180deg, #FFFFFF 0%, #FBFCFE 100%)',
        }}
      >
        <Stack direction={{ xs: 'column', md: 'row' }} spacing={1.5} justifyContent="space-between">
          <Box>
            <Typography variant="h6" fontWeight={700}>
              Tài khoản cán bộ và quản trị viên
            </Typography>
            <Typography variant="body2" color="text.secondary">
              Bạn có thể tạo mới, chỉnh sửa email, vai trò và trạng thái hoạt động của từng tài khoản.
            </Typography>
          </Box>
          <Typography variant="body2" color="text.secondary">
            Tổng số: <strong>{meta?.total?.toLocaleString('vi-VN') ?? list.length}</strong>
          </Typography>
        </Stack>
      </Box>

      {error && (
        <Alert severity="error" sx={{ mb: 2 }}>
          {error}
        </Alert>
      )}

      <Box sx={{ mb: 2 }}>
        <TextField
          size="small"
          placeholder="Tìm theo tên đăng nhập, email, họ tên..."
          value={keyword}
          onChange={(event) => {
            setKeyword(event.target.value);
            setPage(1);
          }}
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

      <UserTable
        rows={list}
        meta={meta}
        loading={loading}
        onEdit={handleOpenEdit}
        onDelete={handleDelete}
        onToggleActive={handleToggleActive}
        onResetPassword={handleOpenResetPassword}
        onPageChange={setPage}
      />

      <Dialog open={dialogOpen} onClose={() => setDialogOpen(false)} maxWidth="xs" fullWidth>
        <DialogTitle>{isEdit ? 'Sửa tài khoản' : 'Thêm tài khoản'}</DialogTitle>
        <DialogContent>
          {isEdit ? (
            <Box
              component="form"
              sx={{ display: 'flex', flexDirection: 'column', gap: 2, pt: 1 }}
              onSubmit={editForm.handleSubmit(handleSubmitEdit)}
            >
              <Controller
                name="full_name"
                control={editForm.control}
                render={({ field }) => (
                  <TextField
                    {...field}
                    label="Họ và tên"
                    error={!!editForm.formState.errors.full_name}
                    helperText={editForm.formState.errors.full_name?.message}
                    fullWidth
                  />
                )}
              />
              <Controller
                name="email"
                control={editForm.control}
                render={({ field }) => (
                  <TextField
                    {...field}
                    label="Email"
                    error={!!editForm.formState.errors.email}
                    helperText={editForm.formState.errors.email?.message}
                    fullWidth
                  />
                )}
              />
              <Controller
                name="role"
                control={editForm.control}
                render={({ field }) => (
                  <FormControl fullWidth>
                    <InputLabel>Vai trò</InputLabel>
                    <Select {...field} label="Vai trò">
                      <MenuItem value="staff">Cán bộ</MenuItem>
                      <MenuItem value="admin">Quản trị viên</MenuItem>
                    </Select>
                  </FormControl>
                )}
              />
              <Controller
                name="is_active"
                control={editForm.control}
                render={({ field }) => (
                  <FormControlLabel
                    control={<Switch checked={field.value} onChange={field.onChange} />}
                    label="Hoạt động"
                  />
                )}
              />
            </Box>
          ) : (
            <Box
              component="form"
              sx={{ display: 'flex', flexDirection: 'column', gap: 2, pt: 1 }}
              onSubmit={createForm.handleSubmit(handleSubmitCreate)}
            >
              <Controller
                name="username"
                control={createForm.control}
                render={({ field }) => (
                  <TextField
                    {...field}
                    label="Tên đăng nhập"
                    error={!!createForm.formState.errors.username}
                    helperText={createForm.formState.errors.username?.message}
                    fullWidth
                  />
                )}
              />
              <Controller
                name="full_name"
                control={createForm.control}
                render={({ field }) => (
                  <TextField
                    {...field}
                    label="Họ và tên"
                    error={!!createForm.formState.errors.full_name}
                    helperText={createForm.formState.errors.full_name?.message}
                    fullWidth
                  />
                )}
              />
              <Controller
                name="email"
                control={createForm.control}
                render={({ field }) => (
                  <TextField
                    {...field}
                    label="Email"
                    error={!!createForm.formState.errors.email}
                    helperText={createForm.formState.errors.email?.message}
                    fullWidth
                  />
                )}
              />
              <Controller
                name="password"
                control={createForm.control}
                render={({ field }) => (
                  <TextField
                    {...field}
                    label="Mật khẩu"
                    type="password"
                    error={!!createForm.formState.errors.password}
                    helperText={createForm.formState.errors.password?.message}
                    fullWidth
                  />
                )}
              />
              <Controller
                name="role"
                control={createForm.control}
                render={({ field }) => (
                  <FormControl fullWidth>
                    <InputLabel>Vai trò</InputLabel>
                    <Select {...field} label="Vai trò">
                      <MenuItem value="staff">Cán bộ</MenuItem>
                      <MenuItem value="admin">Quản trị viên</MenuItem>
                    </Select>
                  </FormControl>
                )}
              />
            </Box>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDialogOpen(false)}>Hủy</Button>
          <Button
            variant="contained"
            disabled={submitting}
            startIcon={submitting ? <CircularProgress size={16} /> : null}
            onClick={
              isEdit
                ? editForm.handleSubmit(handleSubmitEdit)
                : createForm.handleSubmit(handleSubmitCreate)
            }
          >
            Lưu
          </Button>
        </DialogActions>
      </Dialog>

      <Dialog
        open={resetDialogOpen}
        onClose={() => setResetDialogOpen(false)}
        maxWidth="xs"
        fullWidth
      >
        <DialogTitle>Đặt lại mật khẩu</DialogTitle>
        <DialogContent>
          <Box
            component="form"
            sx={{ display: 'flex', flexDirection: 'column', gap: 2, pt: 1 }}
            onSubmit={resetPasswordForm.handleSubmit(handleSubmitResetPassword)}
          >
            <Typography variant="body2" color="text.secondary">
              Tài khoản: <strong>{resetTarget?.username}</strong>
            </Typography>
            <Controller
              name="new_password"
              control={resetPasswordForm.control}
              render={({ field }) => (
                <TextField
                  {...field}
                  label="Mật khẩu mới"
                  type="password"
                  error={!!resetPasswordForm.formState.errors.new_password}
                  helperText={resetPasswordForm.formState.errors.new_password?.message}
                  fullWidth
                />
              )}
            />
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setResetDialogOpen(false)}>Hủy</Button>
          <Button
            variant="contained"
            disabled={submitting}
            onClick={resetPasswordForm.handleSubmit(handleSubmitResetPassword)}
          >
            Xác nhận
          </Button>
        </DialogActions>
      </Dialog>
    </Container>
  );
}
