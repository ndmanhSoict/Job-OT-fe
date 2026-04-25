import { useCallback, useEffect, useState } from 'react';
import { Alert, Box, Card, CardContent, Chip, Container, Grid, Stack, Typography } from '@mui/material';
import { useAppDispatch, useAppSelector } from '@/hooks/useStore';
import { searchAssets, resetSearch, setFilters } from '@/store/searchSlice';
import { fetchIpAssetById, clearDetail } from '@/store/ipAssetSlice';
import { SearchBar } from '@/components/search/SearchBar';
import { FilterPanel } from '@/components/search/FilterPanel';
import { SearchResultList } from '@/components/search/SearchResultList';
import { AssetDetailModal } from '@/components/search/AssetDetailModal';
import { StatusBarChart } from '@/components/charts/StatusBarChart';
import { useSearchParams } from '@/hooks/useSearchParams';
import type { QueryIpAssetParams } from '@/types/ipAsset.types';
import { useAppSelector as useSelector } from '@/hooks/useStore';

export function PatentSearchPage() {
  const dispatch = useAppDispatch();
  const { getFilters, setFilters: setUrlFilters } = useSearchParams();
  const { results, meta, hasSearched, loading, filters, error } = useAppSelector((s) => s.search);
  const { detail, detailLoading, detailImages, detailDocuments, detailCraftVillages } = useAppSelector((s) => s.ipAsset);
  const stats = useSelector((s) => s.stats.data);
  const [modalOpen, setModalOpen] = useState(false);

  useEffect(() => {
    const urlFilters = getFilters();
    if (urlFilters.q || urlFilters.status) {
      const merged = { ...urlFilters, asset_type: 'patent' as const };
      dispatch(setFilters(merged));
      dispatch(searchAssets(merged));
    }
    return () => {
      dispatch(resetSearch());
    };
  }, [dispatch, getFilters]);

  const handleSearch = useCallback(
    (q: string) => {
      const newFilters: QueryIpAssetParams = { ...filters, q, asset_type: 'patent', page: 1 };
      dispatch(setFilters(newFilters));
      setUrlFilters(newFilters);
      if (q || filters.status) dispatch(searchAssets(newFilters));
    },
    [dispatch, filters, setUrlFilters]
  );

  const handleFilterChange = useCallback(
    (partial: Partial<QueryIpAssetParams>) => {
      const newFilters = { ...filters, ...partial, asset_type: 'patent' as const, page: 1 };
      dispatch(setFilters(newFilters));
      setUrlFilters(newFilters);
      dispatch(searchAssets(newFilters));
    },
    [dispatch, filters, setUrlFilters]
  );

  const handlePageChange = useCallback(
    (page: number) => {
      const newFilters = { ...filters, page };
      dispatch(setFilters(newFilters));
      dispatch(searchAssets(newFilters));
    },
    [dispatch, filters]
  );

  const handleSelect = useCallback(
    (id: string) => {
      dispatch(fetchIpAssetById(id));
      setModalOpen(true);
    },
    [dispatch]
  );

  const handleCloseModal = () => {
    setModalOpen(false);
    dispatch(clearDetail());
  };

  return (
    <Container maxWidth="lg" sx={{ py: { xs: 2, md: 4 } }}>
      <Box
        sx={{
          mb: 3,
          p: { xs: 2.5, md: 3.5 },
          borderRadius: 4,
          background: 'linear-gradient(135deg, rgba(21,101,192,0.1) 0%, rgba(21,101,192,0.04) 100%)',
        }}
      >
        <Chip label="Danh mục chuyên sâu" color="primary" size="small" sx={{ mb: 1.5 }} />
        <Typography variant="h4" gutterBottom sx={{ fontSize: { xs: '1.4rem', md: '2.125rem' }, fontWeight: 700 }}>
          Tra cứu Sáng chế
        </Typography>
        <Typography color="text.secondary">
          Tìm theo tên sáng chế, số đơn, mã IPC và các mốc nộp đơn hoặc cấp bằng.
        </Typography>
      </Box>

      <Box sx={{ display: 'flex', gap: { xs: 1, md: 3 }, alignItems: 'flex-start', mb: 3 }}>
        <Box sx={{ flexGrow: 1 }}>
          <SearchBar
            value={filters.q ?? ''}
            onSearch={handleSearch}
            placeholder="Nhập tên sáng chế, số đơn, tóm tắt..."
          />
        </Box>
        <FilterPanel
          filters={filters}
          assetType="patent"
          onChange={handleFilterChange}
          onReset={() => {
            dispatch(resetSearch());
            setUrlFilters({});
          }}
        />
      </Box>

      {error && (
        <Alert severity="error" sx={{ mb: 3 }}>
          {error}
        </Alert>
      )}

      {!hasSearched ? (
        <Grid container spacing={3}>
          <Grid item xs={12} md={5}>
            <Card elevation={0} variant="outlined" sx={{ borderRadius: 4, height: '100%' }}>
              <CardContent>
                <Typography variant="h6" gutterBottom fontWeight={600}>
                  Điểm nổi bật
                </Typography>
                <Stack spacing={2}>
                  <Box>
                    <Typography variant="h4" color="primary.main" fontWeight={800}>
                      {stats?.total?.toLocaleString('vi-VN') ?? '—'}
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      Tổng hồ sơ SHTT đang được công bố trong hệ thống
                    </Typography>
                  </Box>
                  <Box>
                    <Typography variant="body1" fontWeight={600}>
                      Mẹo tìm kiếm
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      Hãy nhập thêm mã IPC hoặc giới hạn khoảng ngày để kết quả sát hơn.
                    </Typography>
                  </Box>
                </Stack>
              </CardContent>
            </Card>
          </Grid>
          <Grid item xs={12} md={7}>
            <Card elevation={0} variant="outlined">
              <CardContent>
                <Typography variant="h6" gutterBottom fontWeight={600}>
                  Thống kê Sáng chế theo năm
                </Typography>
                <StatusBarChart data={stats?.yearly_registrations ?? []} loading={false} />
              </CardContent>
            </Card>
          </Grid>
        </Grid>
      ) : (
        <SearchResultList
          results={results}
          meta={meta}
          loading={loading}
          onSelect={handleSelect}
          onPageChange={handlePageChange}
        />
      )}

      <AssetDetailModal
        open={modalOpen}
        asset={detail}
        images={detailImages}
        documents={detailDocuments}
        craftVillages={detailCraftVillages}
        loading={detailLoading}
        onClose={handleCloseModal}
      />
    </Container>
  );
}
