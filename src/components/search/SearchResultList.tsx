import { Box, Chip, Grid, Pagination, Paper, Skeleton, Stack, Typography } from '@mui/material';
import type { IpAssetSummary } from '@/types/ipAsset.types';
import type { PaginationMeta } from '@/types/api.types';
import { SearchResultCard } from './SearchResultCard';

interface SearchResultListProps {
  results: IpAssetSummary[];
  meta: PaginationMeta | null;
  loading: boolean;
  onSelect: (id: string) => void;
  onPageChange: (page: number) => void;
}

export function SearchResultList({
  results,
  meta,
  loading,
  onSelect,
  onPageChange,
}: SearchResultListProps) {
  if (loading) {
    return (
      <Stack spacing={2}>
        <Skeleton variant="rounded" height={72} />
        <Grid container spacing={2}>
          {Array.from({ length: 6 }).map((_, i) => (
            <Grid item xs={12} sm={6} md={4} key={i}>
              <Skeleton variant="rectangular" height={220} sx={{ borderRadius: 3 }} />
            </Grid>
          ))}
        </Grid>
      </Stack>
    );
  }

  if (results.length === 0) {
    return (
      <Paper
        variant="outlined"
        sx={{
          textAlign: 'center',
          py: 8,
          px: 3,
          borderRadius: 4,
          background: 'linear-gradient(180deg, #FFFFFF 0%, #F8FAFD 100%)',
        }}
      >
        <Typography variant="h6" color="text.secondary" gutterBottom>
          Không tìm thấy kết quả phù hợp
        </Typography>
        <Typography variant="body2" color="text.secondary">
          Thử từ khóa khác hoặc điều chỉnh bộ lọc
        </Typography>
      </Paper>
    );
  }

  return (
    <Box>
      {meta && (
        <Paper
          variant="outlined"
          sx={{
            mb: 2.5,
            p: 2,
            borderRadius: 3,
            background: 'linear-gradient(180deg, #FFFFFF 0%, #FBFCFE 100%)',
          }}
        >
          <Stack
            direction={{ xs: 'column', sm: 'row' }}
            spacing={1.5}
            justifyContent="space-between"
            alignItems={{ xs: 'flex-start', sm: 'center' }}
          >
            <Box>
              <Typography variant="subtitle1" fontWeight={700}>
                Kết quả tra cứu
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Tìm thấy <strong>{meta.total}</strong> hồ sơ phù hợp. Trang <strong>{meta.page}</strong> trên{' '}
                <strong>{meta.totalPages}</strong>.
              </Typography>
            </Box>
            <Chip label={`${results.length} hồ sơ đang hiển thị`} size="small" color="primary" variant="outlined" />
          </Stack>
        </Paper>
      )}
      <Grid container spacing={{ xs: 1, sm: 2 }}>
        {results.map((asset) => (
          <Grid item xs={12} sm={6} md={4} key={asset.id}>
            <SearchResultCard asset={asset} onSelect={onSelect} />
          </Grid>
        ))}
      </Grid>
      {meta && meta.totalPages > 1 && (
        <Box sx={{ display: 'flex', justifyContent: 'center', mt: 4 }}>
          <Pagination
            count={meta.totalPages}
            page={meta.page}
            onChange={(_, page) => onPageChange(page)}
            color="primary"
          />
        </Box>
      )}
    </Box>
  );
}
