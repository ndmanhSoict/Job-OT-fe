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
  TableSortLabel,
  Tooltip,
  Typography,
} from '@mui/material';
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';
import VisibilityIcon from '@mui/icons-material/Visibility';
import RestoreIcon from '@mui/icons-material/Restore';
import DeleteForeverIcon from '@mui/icons-material/DeleteForever';
import type { IpAssetSummary } from '@/types/ipAsset.types';
import type { PaginationMeta } from '@/types/api.types';
import { formatAssetType } from '@/utils/formatAssetType';
import { formatStatus, getStatusColor } from '@/utils/formatStatus';
import { formatDate } from '@/utils/formatDate';
import { useAuth } from '@/hooks/useAuth';

interface IpAssetTableProps {
  rows: IpAssetSummary[];
  meta: PaginationMeta | null;
  loading: boolean;
  showDeleted?: boolean;
  sortBy?: string;
  sortOrder?: 'ASC' | 'DESC';
  onSort: (field: string) => void;
  onPageChange: (page: number) => void;
  onView: (id: string) => void;
  onEdit: (id: string) => void;
  onDelete: (id: string) => void;
  onRestore?: (id: string) => void;
  onHardDelete?: (id: string) => void;
}

export function IpAssetTable({
  rows,
  meta,
  loading,
  showDeleted,
  sortBy,
  sortOrder,
  onSort,
  onPageChange,
  onView,
  onEdit,
  onDelete,
  onRestore,
  onHardDelete,
}: IpAssetTableProps) {
  const { user } = useAuth();
  const isAdmin = user?.role === 'admin';

  const columns = [
    { id: 'title', label: 'Tên tài sản', sortable: true },
    { id: 'asset_type', label: 'Loại', sortable: true },
    { id: 'application_number', label: 'Số đơn', sortable: false },
    { id: 'status', label: 'Trạng thái', sortable: true },
    { id: 'grant_date', label: 'Ngày cấp', sortable: true },
    { id: 'actions', label: 'Thao tác', sortable: false },
  ];

  if (loading) {
    return (
      <TableContainer component={Paper} variant="outlined">
        <Table>
          <TableHead>
            <TableRow>
              {columns.map((col) => (
                <TableCell key={col.id}>{col.label}</TableCell>
              ))}
            </TableRow>
          </TableHead>
          <TableBody>
            {Array.from({ length: 5 }).map((_, i) => (
              <TableRow key={i}>
                {columns.map((col) => (
                  <TableCell key={col.id}>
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
          Chưa có dữ liệu tài sản
        </Typography>
        <Typography color="text.secondary">
          Hãy thử điều chỉnh từ khóa tìm kiếm hoặc thêm mới hồ sơ từ nút ở phía trên.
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
              {columns.map((col) => (
                <TableCell key={col.id}>
                  {col.sortable ? (
                    <TableSortLabel
                      active={sortBy === col.id}
                      direction={sortBy === col.id ? (sortOrder === 'ASC' ? 'asc' : 'desc') : 'asc'}
                      onClick={() => onSort(col.id)}
                    >
                      {col.label}
                    </TableSortLabel>
                  ) : (
                    col.label
                  )}
                </TableCell>
              ))}
            </TableRow>
          </TableHead>
          <TableBody>
            {rows.map((row) => (
              <TableRow key={row.id} hover>
                <TableCell>
                  <Typography variant="body2" fontWeight={500}>
                    {row.title}
                  </Typography>
                </TableCell>
                <TableCell>
                  <Typography variant="body2">{formatAssetType(row.asset_type)}</Typography>
                </TableCell>
                <TableCell>{row.application_number}</TableCell>
                <TableCell>
                  <Chip
                    label={formatStatus(row.status)}
                    size="small"
                    color={getStatusColor(row.status)}
                    variant="outlined"
                  />
                </TableCell>
                <TableCell>{formatDate(row.grant_date)}</TableCell>
                <TableCell>
                  <Stack direction="row" spacing={0.5}>
                    <Tooltip title="Xem chi tiết">
                      <IconButton size="small" onClick={() => onView(row.id)} aria-label="Xem chi tiết">
                        <VisibilityIcon fontSize="small" />
                      </IconButton>
                    </Tooltip>
                    {!showDeleted && (
                      <>
                        <Tooltip title="Sửa">
                          <IconButton size="small" onClick={() => onEdit(row.id)} aria-label="Sửa">
                            <EditIcon fontSize="small" />
                          </IconButton>
                        </Tooltip>
                        <Tooltip title="Xóa">
                          <IconButton
                            size="small"
                            color="error"
                            onClick={() => onDelete(row.id)}
                            aria-label="Xóa"
                          >
                            <DeleteIcon fontSize="small" />
                          </IconButton>
                        </Tooltip>
                      </>
                    )}
                    {showDeleted && isAdmin && (
                      <>
                        <Tooltip title="Khôi phục">
                          <IconButton
                            size="small"
                            color="success"
                            onClick={() => onRestore?.(row.id)}
                            aria-label="Khôi phục"
                          >
                            <RestoreIcon fontSize="small" />
                          </IconButton>
                        </Tooltip>
                        <Tooltip title="Xóa vĩnh viễn">
                          <IconButton
                            size="small"
                            color="error"
                            onClick={() => onHardDelete?.(row.id)}
                            aria-label="Xóa vĩnh viễn"
                          >
                            <DeleteForeverIcon fontSize="small" />
                          </IconButton>
                        </Tooltip>
                      </>
                    )}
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
          rowsPerPageOptions={[10, 20, 50]}
          onPageChange={(_, page) => onPageChange(page + 1)}
          onRowsPerPageChange={() => {}}
          labelRowsPerPage="Hàng / trang"
          labelDisplayedRows={({ from, to, count }) => `${from}–${to} trong ${count}`}
        />
      )}
    </>
  );
}
