import { useCallback, useEffect, useMemo, useState } from 'react';
import { Alert, Box, Card, CardContent, Container, Grid, Paper, Skeleton, Typography } from '@mui/material';
import { useAppDispatch, useAppSelector } from '@/hooks/useStore';
import { searchAssets, resetSearch, setFilters } from '@/store/searchSlice';
import { fetchIpAssetById, clearDetail } from '@/store/ipAssetSlice';
import { fetchStats } from '@/store/statsSlice';
import { SearchCategoryTabs } from '@/components/search/SearchCategoryTabs';
import { InlineSearchForm } from '@/components/search/InlineSearchForm';
import { SearchResultList } from '@/components/search/SearchResultList';
import { AssetDetailModal } from '@/components/search/AssetDetailModal';
import { StatusBarChart } from '@/components/charts/StatusBarChart';
import { useSearchParams } from '@/hooks/useSearchParams';
import type { QueryIpAssetParams } from '@/types/ipAsset.types';

function hasSearchFilters(f: QueryIpAssetParams) {
  return Object.entries(f).some(([key, value]) => {
    if (key === 'page' || key === 'limit' || key === 'asset_type') return false;
    return value !== undefined && value !== null && value !== '';
  });
}

export function PatentSearchPage() {
  const dispatch = useAppDispatch();
  const { getFilters, setFilters: setUrlFilters } = useSearchParams();
  const { results, meta, hasSearched, loading, filters, error } = useAppSelector((s) => s.search);
  const { detail, detailLoading, detailImages, detailDocuments, detailCraftVillages } = useAppSelector(
    (s) => s.ipAsset
  );
  const { data: stats, loading: statsLoading } = useAppSelector((s) => s.stats);
  const [modalOpen, setModalOpen] = useState(false);

  // Local form state initialised from URL params so shared links restore the form
  const initialUrl = useMemo(() => getFilters(), []); // eslint-disable-line react-hooks/exhaustive-deps
  const [form, setForm] = useState<Partial<QueryIpAssetParams>>(initialUrl);

  useEffect(() => {
    if (!stats) void dispatch(fetchStats());
  }, [dispatch, stats]);

  // Trigger search on mount when URL already has params (shared link / back navigation)
  useEffect(() => {
    if (hasSearchFilters(initialUrl)) {
      const merged: QueryIpAssetParams = { ...initialUrl, asset_type: 'patent', page: 1, limit: 10 };
      dispatch(setFilters(merged));
      dispatch(searchAssets(merged));
    }
    return () => { dispatch(resetSearch()); };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const handleFormChange = useCallback((update: Partial<QueryIpAssetParams>) => {
    setForm((prev) => ({ ...prev, ...update }));
  }, []);

  const handleSearch = useCallback(() => {
    const newFilters: QueryIpAssetParams = { ...form, asset_type: 'patent', page: 1, limit: 10 };
    dispatch(setFilters(newFilters));
    setUrlFilters(newFilters);
    dispatch(searchAssets(newFilters));
  }, [dispatch, form, setUrlFilters]);

  const handleReset = useCallback(() => {
    setForm({});
    dispatch(resetSearch());
    setUrlFilters({});
  }, [dispatch, setUrlFilters]);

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

  return (
    <Container maxWidth="lg" sx={{ py: { xs: 2, md: 4 } }}>
      {/* Category tabs */}
      <Paper elevation={0} variant="outlined" sx={{ borderRadius: 3, overflow: 'hidden', mb: 3 }}>
        <SearchCategoryTabs />

        {/* Page header strip */}
        <Box
          sx={{
            px: { xs: 2.5, md: 3.5 },
            py: 2,
            background: 'linear-gradient(135deg, rgba(21,101,192,0.07) 0%, rgba(21,101,192,0.02) 100%)',
            borderBottom: '1px solid',
            borderColor: 'divider',
          }}
        >
          <Typography variant="h6" fontWeight={700} color="primary.main">
            Tra cứu Sáng chế / Giải pháp hữu ích
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Tìm theo tên sáng chế, số đơn, mã IPC và các mốc nộp đơn hoặc cấp bằng.
          </Typography>
        </Box>

        {/* Inline search form */}
        <Box sx={{ p: { xs: 2, md: 3 } }}>
          <InlineSearchForm
            form={form}
            assetType="patent"
            onChange={handleFormChange}
            onSearch={handleSearch}
            onReset={handleReset}
          />
        </Box>
      </Paper>

      {error && (
        <Alert severity="error" sx={{ mb: 3 }}>
          {error}
        </Alert>
      )}

      {!hasSearched ? (
        <Grid container spacing={3}>
          <Grid item xs={12} md={5}>
            <Card elevation={0} variant="outlined" sx={{ borderRadius: 3, height: '100%' }}>
              <CardContent>
                <Typography variant="h6" gutterBottom fontWeight={600}>
                  Điểm nổi bật
                </Typography>
                <Box sx={{ mt: 1 }}>
                  {statsLoading ? (
                    <Skeleton variant="text" width={120} height={60} />
                  ) : (
                    <Typography variant="h3" color="primary.main" fontWeight={800}>
                      {stats?.total?.toLocaleString('vi-VN') ?? '—'}
                    </Typography>
                  )}
                  <Typography variant="body2" color="text.secondary">
                    Tổng hồ sơ SHTT đang được công bố trong hệ thống
                  </Typography>
                </Box>
                <Box sx={{ mt: 2 }}>
                  <Typography variant="body2" color="text.secondary">
                    Nhập thêm mã IPC hoặc giới hạn khoảng ngày để thu hẹp kết quả tìm kiếm.
                  </Typography>
                </Box>
              </CardContent>
            </Card>
          </Grid>
          <Grid item xs={12} md={7}>
            <Card elevation={0} variant="outlined" sx={{ borderRadius: 3 }}>
              <CardContent>
                <Typography variant="h6" gutterBottom fontWeight={600}>
                  Thống kê Sáng chế theo năm
                </Typography>
                <StatusBarChart data={stats?.yearly_registrations ?? []} loading={statsLoading} />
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
        onClose={() => { setModalOpen(false); dispatch(clearDetail()); }}
      />
    </Container>
  );
}
