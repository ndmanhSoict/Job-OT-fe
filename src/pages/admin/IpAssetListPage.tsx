import { useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Alert, Box, Button, Card, CardContent, Chip, Container, InputAdornment, Stack, TextField, Typography } from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import SearchIcon from '@mui/icons-material/Search';
import DownloadIcon from '@mui/icons-material/Download';
import { useAppDispatch, useAppSelector } from '@/hooks/useStore';
import {
  fetchIpAssets,
  fetchIpAssetById,
  deleteIpAsset,
  hardDeleteIpAsset,
  restoreIpAsset,
  clearDetail,
} from '@/store/ipAssetSlice';
import { showSnackbar } from '@/store/uiSlice';
import { IpAssetTable } from '@/components/admin/IpAssetTable';
import { AssetDetailModal } from '@/components/search/AssetDetailModal';
import { PageTitle } from '@/components/common/PageTitle';
import { ROUTES } from '@/router/routes';
import { useDebounce } from '@/hooks/useDebounce';
import { exportIpAssetsApi } from '@/api/importExport.api';
import { downloadBlob } from '@/utils/downloadFile';

export function IpAssetListPage() {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const { list, meta, loading, detail, detailLoading, detailImages, detailDocuments, detailCraftVillages, error } = useAppSelector((s) => ({
    list: s.ipAsset.list,
    meta: s.ipAsset.meta,
    loading: s.ipAsset.loading,
    detail: s.ipAsset.detail,
    detailLoading: s.ipAsset.detailLoading,
    detailImages: s.ipAsset.detailImages,
    detailDocuments: s.ipAsset.detailDocuments,
    detailCraftVillages: s.ipAsset.detailCraftVillages,
    error: s.ipAsset.error,
  }));

  const [search, setSearch] = useState('');
  const [sortBy, setSortBy] = useState('created_at');
  const [sortOrder, setSortOrder] = useState<'ASC' | 'DESC'>('DESC');
  const [page, setPage] = useState(1);
  const [modalOpen, setModalOpen] = useState(false);
  const debouncedSearch = useDebounce(search);

  const loadAssets = useCallback(() => {
    dispatch(
      fetchIpAssets({
        q: debouncedSearch || undefined,
        page,
        limit: 10,
        sort_by: sortBy,
        sort_order: sortOrder,
      })
    );
  }, [dispatch, debouncedSearch, page, sortBy, sortOrder]);

  useEffect(() => {
    loadAssets();
  }, [loadAssets]);

  const handleSort = (field: string) => {
    if (sortBy === field) {
      setSortOrder((o) => (o === 'ASC' ? 'DESC' : 'ASC'));
    } else {
      setSortBy(field);
      setSortOrder('ASC');
    }
  };

  const handleView = (id: string) => {
    dispatch(fetchIpAssetById(id));
    setModalOpen(true);
  };

  const handleDelete = async (id: string) => {
    const result = await dispatch(deleteIpAsset(id));
    if (deleteIpAsset.fulfilled.match(result)) {
      dispatch(showSnackbar({ message: 'Đã xóa tài sản', severity: 'success' }));
      loadAssets();
    } else {
      dispatch(showSnackbar({ message: 'Xóa thất bại', severity: 'error' }));
    }
  };

  const handleRestore = async (id: string) => {
    const result = await dispatch(restoreIpAsset(id));
    if (restoreIpAsset.fulfilled.match(result)) {
      dispatch(showSnackbar({ message: 'Đã khôi phục', severity: 'success' }));
      loadAssets();
    }
  };

  const handleHardDelete = async (id: string) => {
    const result = await dispatch(hardDeleteIpAsset(id));
    if (hardDeleteIpAsset.fulfilled.match(result)) {
      dispatch(showSnackbar({ message: 'Đã xóa vĩnh viễn', severity: 'success' }));
      loadAssets();
    }
  };

  return (
    <Container maxWidth="lg">
      <PageTitle
        title="Danh sách Tài sản SHTT"
        subtitle="Theo dõi, tìm kiếm và thao tác nhanh với toàn bộ hồ sơ trong hệ thống"
        actions={
          <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.5}>
            <Button
              variant="outlined"
              startIcon={<DownloadIcon />}
              onClick={async () => {
                try {
                  const blob = await exportIpAssetsApi({
                    q: debouncedSearch || undefined,
                    sort_by: sortBy,
                    sort_order: sortOrder,
                    format: 'excel',
                  });
                  downloadBlob(blob, `ip-assets-${new Date().toISOString().slice(0, 10)}.xlsx`);
                  dispatch(showSnackbar({ message: 'Đã bắt đầu tải file export', severity: 'success' }));
                } catch {
                  dispatch(showSnackbar({ message: 'Xuất file thất bại', severity: 'error' }));
                }
              }}
            >
              Xuất Excel
            </Button>
            <Button
              variant="contained"
              startIcon={<AddIcon />}
              onClick={() => navigate(ROUTES.ADMIN_ASSETS_CREATE)}
            >
              Thêm mới
            </Button>
          </Stack>
        }
      />

      <Card elevation={0} variant="outlined" sx={{ borderRadius: 4, mb: 3 }}>
        <CardContent sx={{ p: { xs: 2, md: 2.5 } }}>
          <Stack direction={{ xs: 'column', md: 'row' }} spacing={2} justifyContent="space-between">
            <Box>
              <Typography variant="h6" fontWeight={700} gutterBottom>
                Tra cứu nhanh trong khu vực quản trị
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Tìm theo tên tài sản, số đơn hoặc sắp xếp theo ngày tạo để rà soát hồ sơ nhanh hơn.
              </Typography>
            </Box>
            <Stack direction="row" spacing={1} flexWrap="wrap">
              <Chip label={`Tổng bản ghi: ${meta?.total?.toLocaleString('vi-VN') ?? list.length}`} />
              <Chip label={`Trang ${meta?.page ?? page}`} variant="outlined" />
            </Stack>
          </Stack>
        </CardContent>
      </Card>

      <Box sx={{ mb: 2 }}>
        <TextField
          size="small"
          placeholder="Tìm kiếm tài sản..."
          value={search}
          onChange={(e) => { setSearch(e.target.value); setPage(1); }}
          InputProps={{
            startAdornment: (
              <InputAdornment position="start">
                <SearchIcon fontSize="small" />
              </InputAdornment>
            ),
          }}
          sx={{ width: { xs: '100%', sm: 320 } }}
        />
      </Box>

      {error && (
        <Alert severity="error" sx={{ mb: 2 }}>
          {error}
        </Alert>
      )}

      <IpAssetTable
        rows={list}
        meta={meta}
        loading={loading}
        sortBy={sortBy}
        sortOrder={sortOrder}
        onSort={handleSort}
        onPageChange={setPage}
        onView={handleView}
        onEdit={(id) => navigate(ROUTES.ADMIN_ASSETS_EDIT.replace(':id', id))}
        onDelete={handleDelete}
        onRestore={handleRestore}
        onHardDelete={handleHardDelete}
      />

      <AssetDetailModal
        open={modalOpen}
        asset={detail}
        images={detailImages}
        documents={detailDocuments}
        craftVillages={detailCraftVillages}
        loading={detailLoading}
        onClose={() => { setModalOpen(false); dispatch(clearDetail()); }}
      />
    </Container>
  );
}
