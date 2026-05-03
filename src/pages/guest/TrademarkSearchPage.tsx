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
import { TimelineLineChart } from '@/components/charts/TimelineLineChart';
import { useSearchParams } from '@/hooks/useSearchParams';
import type { QueryIpAssetParams } from '@/types/ipAsset.types';

function hasSearchFilters(f: QueryIpAssetParams) {
  return Object.entries(f).some(([key, value]) => {
    if (key === 'page' || key === 'limit' || key === 'asset_type') return false;
    return value !== undefined && value !== null && value !== '';
  });
}

export function TrademarkSearchPage() {
  const dispatch = useAppDispatch();
  const { getFilters, setFilters: setUrlFilters } = useSearchParams();
  const { results, meta, hasSearched, loading, filters, error } = useAppSelector((s) => s.search);
  const { detail, detailLoading, detailImages, detailDocuments, detailCraftVillages } = useAppSelector(
    (s) => s.ipAsset
  );
  const { data: stats, loading: statsLoading } = useAppSelector((s) => s.stats);
  const [modalOpen, setModalOpen] = useState(false);

  const initialUrl = useMemo(() => getFilters(), []); // eslint-disable-line react-hooks/exhaustive-deps
  const [form, setForm] = useState<Partial<QueryIpAssetParams>>(initialUrl);

  useEffect(() => {
    if (!stats) void dispatch(fetchStats());
  }, [dispatch, stats]);

  useEffect(() => {
    if (hasSearchFilters(initialUrl)) {
      const merged: QueryIpAssetParams = { ...initialUrl, asset_type: 'trademark', page: 1, limit: 10 };
      dispatch(setFilters(merged));
      dispatch(searchAssets(merged));
    }
    return () => { dispatch(resetSearch()); };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const handleFormChange = useCallback((update: Partial<QueryIpAssetParams>) => {
    setForm((prev) => ({ ...prev, ...update }));
  }, []);

  const handleSearch = useCallback(() => {
    const newFilters: QueryIpAssetParams = { ...form, asset_type: 'trademark', page: 1, limit: 10 };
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
      <Paper elevation={0} variant="outlined" sx={{ borderRadius: 3, overflow: 'hidden', mb: 3 }}>
        <SearchCategoryTabs />

        <Box
          sx={{
            px: { xs: 2.5, md: 3.5 },
            py: 2,
            background: 'linear-gradient(135deg, rgba(230,81,0,0.07) 0%, rgba(230,81,0,0.02) 100%)',
            borderBottom: '1px solid',
            borderColor: 'divider',
          }}
        >
          <Typography variant="h6" fontWeight={700} sx={{ color: '#E65100' }}>
            Tra cứu Nhãn hiệu
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Tìm theo tên nhãn hiệu, nhóm Nice và tình trạng bảo hộ để rà soát nhanh khả năng trùng lặp.
          </Typography>
        </Box>

        <Box sx={{ p: { xs: 2, md: 3 } }}>
          <InlineSearchForm
            form={form}
            assetType="trademark"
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
                  Lời khuyên khi tra cứu
                </Typography>
                <Box sx={{ mt: 1 }}>
                  {statsLoading ? (
                    <Skeleton variant="text" width={100} height={60} />
                  ) : (
                    <Typography variant="h3" sx={{ color: '#E65100', fontWeight: 800 }}>
                      {stats?.granted_count?.toLocaleString('vi-VN') ?? '—'}
                    </Typography>
                  )}
                  <Typography variant="body2" color="text.secondary">
                    Hồ sơ đã được cấp bằng trong toàn hệ thống
                  </Typography>
                </Box>
                <Box sx={{ mt: 2 }}>
                  <Typography variant="body2" color="text.secondary">
                    Thử nhiều biến thể tên thương hiệu và lọc theo nhóm Nice để phát hiện hồ sơ gần giống.
                  </Typography>
                </Box>
              </CardContent>
            </Card>
          </Grid>
          <Grid item xs={12} md={7}>
            <Card elevation={0} variant="outlined" sx={{ borderRadius: 3 }}>
              <CardContent>
                <Typography variant="h6" gutterBottom fontWeight={600}>
                  Xu hướng cấp nhãn hiệu theo tháng
                </Typography>
                <TimelineLineChart data={stats?.monthly_grants ?? []} loading={statsLoading} />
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
