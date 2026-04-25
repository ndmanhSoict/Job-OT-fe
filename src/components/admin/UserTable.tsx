import {
  Chip,
  IconButton,
  Paper,
  Skeleton,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TablePagination,
  TableRow,
  Tooltip,
  Typography,
} from '@mui/material';
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';
import LockResetIcon from '@mui/icons-material/LockReset';
import PowerSettingsNewIcon from '@mui/icons-material/PowerSettingsNew';
import type { User } from '@/types/user.types';
import type { PaginationMeta } from '@/types/api.types';
import { USER_ROLE_LABEL } from '@/utils/constants';
import { formatDateTime } from '@/utils/formatDate';
import { useAuth } from '@/hooks/useAuth';

interface UserTableProps {
  rows: User[];
  meta: PaginationMeta | null;
  loading: boolean;
  onEdit: (user: User) => void;
  onDelete: (id: string) => void;
  onToggleActive: (id: string) => void;
  onResetPassword: (user: User) => void;
  onPageChange: (page: number) => void;
}

export function UserTable({
  rows,
  meta,
  loading,
  onEdit,
  onDelete,
  onToggleActive,
  onResetPassword,
  onPageChange,
}: UserTableProps) {
  const { user: currentUser } = useAuth();

  if (loading) {
    return (
      <TableContainer component={Paper} variant="outlined">
        <Table>
          <TableHead>
            <TableRow>
              {['Tên đăng nhập', 'Email', 'Vai trò', 'Trạng thái', 'Đăng nhập lần cuối', ''].map(
                (h) => (
                  <TableCell key={h}>{h}</TableCell>
                )
              )}
            </TableRow>
          </TableHead>
          <TableBody>
            {Array.from({ length: 5 }).map((_, i) => (
              <TableRow key={i}>
                {Array.from({ length: 6 }).map((__, j) => (
                  <TableCell key={j}>
                    <Skeleton />
                  </TableCell>
                ))}
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>
    );
  }

  if (rows.length === 0) {
    return (
      <Paper
        variant="outlined"
        sx={{ textAlign: 'center', py: 7, borderRadius: 4, backgroundColor: 'background.paper' }}
      >
        <Typography variant="h6" color="text.secondary" gutterBottom>
          Chưa có tài khoản nào
        </Typography>
        <Typography color="text.secondary">
          Hãy thêm tài khoản mới để bắt đầu phân quyền cho cán bộ trong hệ thống.
        </Typography>
      </Paper>
    );
  }

  return (
    <>
      <TableContainer component={Paper} variant="outlined">
        <Table size="small">
          <TableHead>
            <TableRow>
              <TableCell>Tên đăng nhập</TableCell>
              <TableCell>Email</TableCell>
              <TableCell>Vai trò</TableCell>
              <TableCell>Trạng thái</TableCell>
              <TableCell>Đăng nhập lần cuối</TableCell>
              <TableCell>Thao tác</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {rows.map((row) => (
              <TableRow key={row.id} hover>
                <TableCell>
                  <Typography variant="body2" fontWeight={500}>
                    {row.username}
                  </Typography>
                </TableCell>
                <TableCell>{row.email}</TableCell>
                <TableCell>{USER_ROLE_LABEL[row.role]}</TableCell>
                <TableCell>
                  <Chip
                    label={row.is_active ? 'Hoạt động' : 'Vô hiệu'}
                    size="small"
                    color={row.is_active ? 'success' : 'default'}
                    variant="outlined"
                  />
                </TableCell>
                <TableCell>{formatDateTime(row.last_login_at)}</TableCell>
                <TableCell>
                  <Stack direction="row" spacing={0.5}>
                    <Tooltip title="Sửa">
                      <IconButton size="small" onClick={() => onEdit(row)} aria-label="Sửa">
                        <EditIcon fontSize="small" />
                      </IconButton>
                    </Tooltip>
                    <Tooltip title={row.is_active ? 'Khóa tài khoản' : 'Mở khóa tài khoản'}>
                      <IconButton
                        size="small"
                        color={row.is_active ? 'warning' : 'success'}
                        onClick={() => onToggleActive(row.id)}
                        disabled={currentUser?.id === row.id}
                        aria-label="Đổi trạng thái hoạt động"
                      >
                        <PowerSettingsNewIcon fontSize="small" />
                      </IconButton>
                    </Tooltip>
                    <Tooltip title="Đặt lại mật khẩu">
                      <IconButton
                        size="small"
                        onClick={() => onResetPassword(row)}
                        aria-label="Đặt lại mật khẩu"
                      >
                        <LockResetIcon fontSize="small" />
                      </IconButton>
                    </Tooltip>
                    <Tooltip title={currentUser?.id === row.id ? 'Không thể xóa tài khoản của mình' : 'Xóa'}>
                      <span>
                        <IconButton
                          size="small"
                          color="error"
                          onClick={() => onDelete(row.id)}
                          disabled={currentUser?.id === row.id}
                          aria-label="Xóa"
                        >
                          <DeleteIcon fontSize="small" />
                        </IconButton>
                      </span>
                    </Tooltip>
                  </Stack>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>
      {meta && (
        <TablePagination
          component="div"
          count={meta.total}
          page={meta.page - 1}
          rowsPerPage={meta.limit}
          rowsPerPageOptions={[10, 20]}
          onPageChange={(_, page) => onPageChange(page + 1)}
          onRowsPerPageChange={() => {}}
          labelRowsPerPage="Hàng / trang"
          labelDisplayedRows={({ from, to, count }) => `${from}–${to} trong ${count}`}
        />
      )}
    </>
  );
}
