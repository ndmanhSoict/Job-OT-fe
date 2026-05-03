import { useEffect } from 'react';
import {
  Alert,
  Box,
  Card,
  CardContent,
  Container,
  Skeleton,
  Stack,
  Typography,
} from '@mui/material';
import Grid2 from '@mui/material/Grid2';
import { useAppDispatch, useAppSelector } from '@/hooks/useStore';
import { fetchDashboardOverview } from '@/store/dashboardSlice';
import { AssetTypeDonut } from '@/components/charts/AssetTypeDonut';
import { StatusBarChart } from '@/components/charts/StatusBarChart';
import { DualTimelineChart } from '@/components/charts/DualTimelineChart';
import { TopBarChart } from '@/components/charts/TopBarChart';
import { PageTitle } from '@/components/common/PageTitle';

export function DashboardPage() {
  const dispatch = useAppDispatch();
  const { stats, expiring, timeline, topApplicants, topGroups, loading, error } =
    useAppSelector((state) => state.dashboard);

  useEffect(() => {
    dispatch(fetchDashboardOverview());
  }, [dispatch]);

  return (
    <Container maxWidth="lg">
      <PageTitle title="Dashboard" subtitle="Tổng quan hệ thống SHTT Bắc Ninh" />

      {error && (
        <Alert severity="error" sx={{ mb: 3 }}>
          {error}
        </Alert>
      )}

      {/* Hero banner */}
      <Card
        elevation={0}
        sx={{
          mb: 3,
          borderRadius: 4,
          color: 'white',
          background:
            'linear-gradient(135deg, rgba(10,44,86,1) 0%, rgba(21,101,192,0.96) 56%, rgba(230,81,0,0.9) 100%)',
        }}
      >
        <CardContent sx={{ p: { xs: 3, md: 4 } }}>
          <Stack spacing={1.5}>
            <Typography variant="overline" sx={{ opacity: 0.8 }}>
              Bảng điều hành
            </Typography>
            <Typography
              variant="h4"
              sx={{ fontWeight: 800, fontSize: { xs: '1.7rem', md: '2.35rem' } }}
            >
              Theo dõi toàn bộ hồ sơ SHTT trên một màn hình
            </Typography>
            <Typography sx={{ maxWidth: 760, opacity: 0.88 }}>
              Khu vực này tổng hợp nhanh số liệu công bố, cấp bằng và nhịp tăng trưởng hồ sơ để
              cán bộ dễ dàng theo dõi trước khi đi sâu vào từng danh sách xử lý.
            </Typography>
          </Stack>
        </CardContent>
      </Card>

      <Grid2 container spacing={3}>
        {/* KPI numbers */}
        {[
          { label: 'Tổng tài sản', value: stats?.total },
          { label: 'Đã cấp bằng', value: stats?.granted_count },
          { label: 'Đang chờ xử lý', value: stats?.pending_count },
          { label: 'Mới trong tháng', value: stats?.new_this_month },
        ].map((item) => (
          <Grid2 size={{ xs: 6, sm: 3 }} key={item.label}>
            <Card elevation={0} variant="outlined">
              <CardContent sx={{ textAlign: 'center' }}>
                {loading ? (
                  <Skeleton variant="text" height={48} />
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
          </Grid2>
        ))}

        {/* Donut – phân bổ theo loại */}
        <Grid2 size={{ xs: 12, md: 5 }}>
          <Card elevation={0} variant="outlined" sx={{ height: '100%' }}>
            <CardContent>
              <Typography variant="h6" fontWeight={600} gutterBottom>
                Phân bổ theo loại tài sản
              </Typography>
              <AssetTypeDonut data={stats?.by_type ?? []} loading={loading} />
            </CardContent>
          </Card>
        </Grid2>

        {/* Bar – đăng ký theo năm */}
        <Grid2 size={{ xs: 12, md: 7 }}>
          <Card elevation={0} variant="outlined" sx={{ height: '100%' }}>
            <CardContent>
              <Typography variant="h6" fontWeight={600} gutterBottom>
                Số đơn đăng ký theo năm
              </Typography>
              <StatusBarChart data={stats?.yearly_registrations ?? []} loading={loading} />
            </CardContent>
          </Card>
        </Grid2>

        {/* Dual line – đơn nộp vs cấp bằng theo tháng */}
        <Grid2 size={{ xs: 12 }}>
          <Card elevation={0} variant="outlined">
            <CardContent>
              <Box sx={{ mb: 1 }}>
                <Typography variant="h6" fontWeight={600}>
                  Đơn nộp mới và cấp bằng theo tháng (năm nay)
                </Typography>
                <Typography variant="caption" color="text.secondary">
                  So sánh lượng đơn nộp mới với số bằng được cấp từng tháng trong năm hiện tại
                </Typography>
              </Box>
              <DualTimelineChart data={timeline} loading={loading} />
            </CardContent>
          </Card>
        </Grid2>

        {/* Top applicants bar chart */}
        <Grid2 size={{ xs: 12, md: 6 }}>
          <Card elevation={0} variant="outlined" sx={{ height: '100%' }}>
            <CardContent>
              <Box sx={{ mb: 1 }}>
                <Typography variant="h6" fontWeight={600}>
                  Top chủ đơn nộp nhiều nhất
                </Typography>
                <Typography variant="caption" color="text.secondary">
                  Tổ chức / cá nhân có số hồ sơ cao nhất trong hệ thống
                </Typography>
              </Box>
              <TopBarChart
                data={topApplicants}
                loading={loading}
                color="#1565C0"
                label="Số hồ sơ"
              />
            </CardContent>
          </Card>
        </Grid2>

        {/* Top groups bar chart */}
        <Grid2 size={{ xs: 12, md: 6 }}>
          <Card elevation={0} variant="outlined" sx={{ height: '100%' }}>
            <CardContent>
              <Box sx={{ mb: 1 }}>
                <Typography variant="h6" fontWeight={600}>
                  Top địa phương có nhiều hồ sơ nhất
                </Typography>
                <Typography variant="caption" color="text.secondary">
                  Quận / huyện trong tỉnh Bắc Ninh theo tổng số hồ sơ
                </Typography>
              </Box>
              <TopBarChart
                data={topGroups}
                loading={loading}
                color="#E65100"
                label="Số hồ sơ"
              />
            </CardContent>
          </Card>
        </Grid2>

        {/* Expiring soon */}
        <Grid2 size={{ xs: 12 }}>
          <Card elevation={0} variant="outlined">
            <CardContent>
              <Typography variant="h6" fontWeight={600} gutterBottom>
                Hồ sơ sắp hết hạn (trong 90 ngày)
              </Typography>
              {loading ? (
                <Stack spacing={1}>
                  {Array.from({ length: 3 }).map((_, i) => (
                    <Skeleton key={i} variant="text" height={40} />
                  ))}
                </Stack>
              ) : expiring.length > 0 ? (
                <Stack spacing={1.25}>
                  {expiring.slice(0, 6).map((item) => (
                    <Box
                      key={item.id}
                      sx={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'baseline',
                        borderBottom: '1px solid',
                        borderColor: 'divider',
                        pb: 1,
                      }}
                    >
                      <Typography variant="body2" fontWeight={600} sx={{ mr: 2, flex: 1 }}>
                        {item.title}
                      </Typography>
                      <Typography variant="caption" color="warning.main" sx={{ whiteSpace: 'nowrap' }}>
                        Hết hạn:{' '}
                        {item.expiry_date ?? item.grant_date ?? item.application_date ?? '—'}
                      </Typography>
                    </Box>
                  ))}
                </Stack>
              ) : (
                <Typography variant="body2" color="text.secondary">
                  Không có hồ sơ nào sắp hết hạn trong 90 ngày tới.
                </Typography>
              )}
            </CardContent>
          </Card>
        </Grid2>
      </Grid2>
    </Container>
  );
}
