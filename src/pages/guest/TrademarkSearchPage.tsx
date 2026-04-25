import { useCallback, useEffect, useState } from 'react';
import { Alert, Box, Card, CardContent, Chip, Container, Grid, Stack, Typography } from '@mui/material';
import { useAppDispatch, useAppSelector } from '@/hooks/useStore';
import { searchAssets, resetSearch, setFilters } from '@/store/searchSlice';
import { fetchIpAssetById, clearDetail } from '@/store/ipAssetSlice';
import { SearchBar } from '@/components/search/SearchBar';
import { FilterPanel } from '@/components/search/FilterPanel';
import { SearchResultList } from '@/components/search/SearchResultList';
import { AssetDetailModal } from '@/components/search/AssetDetailModal';
import { TimelineLineChart } from '@/components/charts/TimelineLineChart';
import { useSearchParams } from '@/hooks/useSearchParams';
import type { QueryIpAssetParams } from '@/types/ipAsset.types';
import { useAppSelector as useSelector } from '@/hooks/useStore';

export function TrademarkSearchPage() {
  const dispatch = useAppDispatch();
  const { getFilters, setFilters: setUrlFilters } = useSearchParams();
  const { results, meta, hasSearched, loading, filters, error } = useAppSelector((s) => s.search);
  const { detail, detailLoading, detailImages, detailDocuments, detailCraftVillages } = useAppSelector((s) => s.ipAsset);
  const stats = useSelector((s) => s.stats.data);
  const [modalOpen, setModalOpen] = useState(false);

  useEffect(() => {
    const urlFilters = getFilters();
    if (urlFilters.q || urlFilters.status) {
      const merged = { ...urlFilters, asset_type: 'trademark' as const };
      dispatch(setFilters(merged));
      dispatch(searchAssets(merged));
    }
    return () => { dispatch(resetSearch()); };
  }, [dispatch, getFilters]);

  const handleSearch = useCallback(
    (q: string) => {
      const newFilters: QueryIpAssetParams = { ...filters, q, asset_type: 'trademark', page: 1 };
      dispatch(setFilters(newFilters));
      setUrlFilters(newFilters);
      if (q || filters.status) dispatch(searchAssets(newFilters));
    },
    [dispatch, filters, setUrlFilters]
  );

  const handleFilterChange = useCallback(
    (partial: Partial<QueryIpAssetParams>) => {
      const newFilters = { ...filters, ...partial, asset_type: 'trademark' as const, page: 1 };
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

  return (
    <Container maxWidth="lg" sx={{ py: { xs: 2, md: 4 } }}>
      <Box
        sx={{
          mb: 3,
          p: { xs: 2.5, md: 3.5 },
          borderRadius: 4,
          background: 'linear-gradient(135deg, rgba(230,81,0,0.1) 0%, rgba(230,81,0,0.04) 100%)',
        }}
      >
        <Chip label="Danh mục chuyên sâu" sx={{ mb: 1.5, bgcolor: 'rgba(230,81,0,0.12)', color: '#E65100' }} />
        <Typography variant="h4" gutterBottom sx={{ fontSize: { xs: '1.4rem', md: '2.125rem' }, fontWeight: 700 }}>
          Tra cứu Nhãn hiệu
        </Typography>
        <Typography color="text.secondary">
          Tìm theo tên nhãn hiệu, nhóm Nice và tình trạng bảo hộ để rà soát nhanh khả năng trùng lặp.
        </Typography>
      </Box>

      <Box sx={{ display: 'flex', gap: { xs: 1, md: 3 }, alignItems: 'flex-start', mb: 3 }}>
        <Box sx={{ flexGrow: 1 }}>
          <SearchBar
            value={filters.q ?? ''}
            onSearch={handleSearch}
            placeholder="Nhập tên nhãn hiệu, số đơn, nhóm hàng hóa..."
          />
        </Box>
        <FilterPanel
          filters={filters}
          assetType="trademark"
          onChange={handleFilterChange}
          onReset={() => { dispatch(resetSearch()); setUrlFilters({}); }}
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
                  Lời khuyên khi tra cứu
                </Typography>
                <Stack spacing={2}>
                  <Typography variant="body2" color="text.secondary">
                    Hãy thử nhiều biến thể tên thương hiệu và lọc theo nhóm Nice để rà soát các hồ
                    sơ gần giống.
                  </Typography>
                  <Box>
                    <Typography variant="h4" sx={{ color: '#E65100', fontWeight: 800 }}>
                      {stats?.granted_count?.toLocaleString('vi-VN') ?? '—'}
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      Hồ sơ đã được cấp bằng trong toàn hệ thống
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
                  Xu hướng cấp nhãn hiệu theo tháng
                </Typography>
                <TimelineLineChart data={stats?.monthly_grants ?? []} loading={false} />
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
