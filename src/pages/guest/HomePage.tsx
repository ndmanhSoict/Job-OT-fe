import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  Container,
  Grid,
  Skeleton,
  Stack,
  Typography,
} from '@mui/material';
import SearchIcon from '@mui/icons-material/Search';
import { useAppDispatch, useAppSelector } from '@/hooks/useStore';
import { fetchStats } from '@/store/statsSlice';
import { AssetTypeDonut } from '@/components/charts/AssetTypeDonut';
import { StatusBarChart } from '@/components/charts/StatusBarChart';
import { TimelineLineChart } from '@/components/charts/TimelineLineChart';
import { ROUTES } from '@/router/routes';

export function HomePage() {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const { data: stats, loading } = useAppSelector((state) => state.stats);

  useEffect(() => {
    if (!stats) dispatch(fetchStats());
  }, [dispatch, stats]);

  return (
    <Box>
      {/* Hero */}
      <Box
        sx={{
          background:
            'radial-gradient(circle at top left, rgba(255,255,255,0.14), transparent 26%), linear-gradient(135deg, #0A3A71 0%, #1565C0 58%, #E65100 100%)',
          color: 'white',
          py: { xs: 6, md: 10 },
          px: 2,
          textAlign: 'center',
          overflow: 'hidden',
        }}
      >
        <Container maxWidth="md">
          <Chip
            label="Cổng dữ liệu công khai"
            sx={{ mb: 2.5, color: 'white', bgcolor: 'rgba(255,255,255,0.15)' }}
          />
          <Typography variant="h3" sx={{ fontWeight: 800, mb: 2, fontSize: { xs: '1.9rem', md: '3.2rem' } }}>
            Hệ thống tra cứu Sở hữu Trí tuệ
          </Typography>
          <Typography variant="h6" sx={{ mb: 4, opacity: 0.9, fontWeight: 400 }}>
            Tỉnh Bắc Ninh – Tra cứu sáng chế, nhãn hiệu, kiểu dáng công nghiệp
          </Typography>
          <Box sx={{ display: 'flex', gap: 2, justifyContent: 'center', flexWrap: 'wrap' }}>
            <Button
              variant="contained"
              size="large"
              color="secondary"
              startIcon={<SearchIcon />}
              onClick={() => navigate(ROUTES.PATENT_SEARCH)}
            >
              Tra cứu Sáng chế
            </Button>
            <Button
              variant="outlined"
              size="large"
              sx={{ color: 'white', borderColor: 'white' }}
              onClick={() => navigate(ROUTES.TRADEMARK_SEARCH)}
            >
              Tra cứu Nhãn hiệu
            </Button>
            <Button
              variant="outlined"
              size="large"
              sx={{ color: 'white', borderColor: 'white' }}
              onClick={() => navigate(ROUTES.DESIGN_SEARCH)}
            >
              Tra cứu Kiểu dáng
            </Button>
          </Box>
        </Container>
      </Box>

      {/* Stats overview */}
      <Container maxWidth="lg" sx={{ py: { xs: 4, md: 6 } }}>
        <Stack
          direction={{ xs: 'column', md: 'row' }}
          spacing={2}
          justifyContent="space-between"
          alignItems={{ xs: 'flex-start', md: 'center' }}
          sx={{ mb: 3 }}
        >
          <Box>
            <Typography variant="h4" sx={{ fontSize: { xs: '1.5rem', md: '2rem' }, fontWeight: 700 }}>
              Toàn cảnh hệ sinh thái SHTT Bắc Ninh
            </Typography>
            <Typography color="text.secondary">
              Dữ liệu cập nhật theo thời gian thực từ hệ thống quản lý trung tâm.
            </Typography>
          </Box>
          <Button variant="outlined" onClick={() => navigate(ROUTES.SEARCH)}>
            Xem trung tâm tra cứu
          </Button>
        </Stack>

        {/* Quick numbers */}
        <Grid container spacing={{ xs: 2, md: 3 }} sx={{ mb: 4 }}>
          {[
            { label: 'Tổng tài sản', value: stats?.total },
            { label: 'Đã cấp bằng', value: stats?.granted_count },
            { label: 'Đang xử lý', value: stats?.pending_count },
            { label: 'Mới trong tháng', value: stats?.new_this_month },
          ].map((item) => (
            <Grid item xs={6} sm={3} key={item.label}>
              <Card elevation={0} variant="outlined">
                <CardContent sx={{ textAlign: 'center' }}>
                  {loading ? (
                    <Skeleton variant="text" width="60%" sx={{ mx: 'auto' }} />
                  ) : (
                    <Typography variant="h4" color="primary" fontWeight={700}>
                      {item.value?.toLocaleString('vi-VN') ?? '—'}
                    </Typography>
                  )}
                  <Typography variant="body2" color="text.secondary">
                    {item.label}
                  </Typography>
                </CardContent>
              </Card>
            </Grid>
          ))}
        </Grid>

        {/* Charts */}
        <Grid container spacing={{ xs: 2, md: 3 }}>
          <Grid item xs={12} md={5}>
            <Card elevation={0} variant="outlined">
              <CardContent>
                <Typography variant="h6" gutterBottom fontWeight={600}>
                  Phân bổ theo loại tài sản
                </Typography>
                <AssetTypeDonut data={stats?.by_type ?? []} loading={loading} />
              </CardContent>
            </Card>
          </Grid>
          <Grid item xs={12} md={7}>
            <Card elevation={0} variant="outlined">
              <CardContent>
                <Typography variant="h6" gutterBottom fontWeight={600}>
                  Số lượng đăng ký theo năm
                </Typography>
                <StatusBarChart data={stats?.yearly_registrations ?? []} loading={loading} />
              </CardContent>
            </Card>
          </Grid>
          <Grid item xs={12}>
            <Card elevation={0} variant="outlined">
              <CardContent>
                <Typography variant="h6" gutterBottom fontWeight={600}>
                  Xu hướng cấp bằng theo tháng (năm nay)
                </Typography>
                <TimelineLineChart data={stats?.monthly_grants ?? []} loading={loading} />
              </CardContent>
            </Card>
          </Grid>
        </Grid>
      </Container>
    </Box>
  );
}
