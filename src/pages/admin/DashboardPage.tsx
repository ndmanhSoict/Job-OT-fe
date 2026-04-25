import { useEffect } from 'react';
import { Alert, Box, Card, CardContent, Container, Grid, Skeleton, Stack, Typography } from '@mui/material';
import { useAppDispatch, useAppSelector } from '@/hooks/useStore';
import { fetchDashboardOverview } from '@/store/dashboardSlice';
import { AssetTypeDonut } from '@/components/charts/AssetTypeDonut';
import { StatusBarChart } from '@/components/charts/StatusBarChart';
import { TimelineLineChart } from '@/components/charts/TimelineLineChart';
import { PageTitle } from '@/components/common/PageTitle';

export function DashboardPage() {
  const dispatch = useAppDispatch();
  const { stats, expiring, topApplicants, topGroups, timeline, loading, error } = useAppSelector(
    (state) => state.dashboard
  );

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
            <Typography variant="h4" sx={{ fontWeight: 800, fontSize: { xs: '1.7rem', md: '2.35rem' } }}>
              Theo dõi toàn bộ hồ sơ SHTT trên một màn hình
            </Typography>
            <Typography sx={{ maxWidth: 760, opacity: 0.88 }}>
              Khu vực này tổng hợp nhanh số liệu công bố, cấp bằng và nhịp tăng trưởng hồ sơ để
              cán bộ dễ dàng theo dõi trước khi đi sâu vào từng danh sách xử lý.
            </Typography>
          </Stack>
        </CardContent>
      </Card>

      <Grid container spacing={3}>
        {[
          { label: 'Tổng tài sản', value: stats?.total },
          { label: 'Đã cấp bằng', value: stats?.granted_count },
          { label: 'Đang chờ xử lý', value: stats?.pending_count },
          { label: 'Mới trong tháng', value: stats?.new_this_month },
        ].map((item) => (
          <Grid item xs={6} sm={3} key={item.label}>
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
          </Grid>
        ))}

        <Grid item xs={12} md={5}>
          <Card elevation={0} variant="outlined">
            <CardContent>
              <Typography variant="h6" fontWeight={600} gutterBottom>
                Phân bổ theo loại
              </Typography>
              <AssetTypeDonut data={stats?.by_type ?? []} loading={loading} />
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} md={7}>
          <Card elevation={0} variant="outlined">
            <CardContent>
              <Typography variant="h6" fontWeight={600} gutterBottom>
                Đăng ký theo năm
              </Typography>
              <StatusBarChart data={stats?.yearly_registrations ?? []} loading={loading} />
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12}>
          <Card elevation={0} variant="outlined">
            <CardContent>
              <Typography variant="h6" fontWeight={600} gutterBottom>
                Xu hướng cấp bằng theo tháng
              </Typography>
              <TimelineLineChart
                data={(timeline.length > 0
                  ? timeline.map((item, index) => ({ month: index + 1, count: item.grants ?? item.applications ?? 0 }))
                  : stats?.monthly_grants) ?? []}
                loading={loading}
              />
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} md={6}>
          <Card elevation={0} variant="outlined" sx={{ height: '100%' }}>
            <CardContent>
              <Typography variant="h6" fontWeight={600} gutterBottom>
                Hồ sơ sắp hết hạn
              </Typography>
              <Stack spacing={1.25}>
                {expiring.length > 0 ? (
                  expiring.slice(0, 4).map((item) => (
                    <Box key={item.id}>
                      <Typography variant="body2" fontWeight={600}>
                        {item.title}
                      </Typography>
                      <Typography variant="caption" color="text.secondary">
                        Hết hạn: {item.grant_date ?? item.application_date ?? 'Đang cập nhật'}
                      </Typography>
                    </Box>
                  ))
                ) : (
                  <Typography variant="body2" color="text.secondary">
                    Chưa có dữ liệu hồ sơ sắp hết hạn.
                  </Typography>
                )}
              </Stack>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} md={6}>
          <Card elevation={0} variant="outlined" sx={{ height: '100%' }}>
            <CardContent>
              <Typography variant="h6" fontWeight={600} gutterBottom>
                Top chủ đơn và địa phương
              </Typography>
              <Stack spacing={1.25}>
                {topApplicants.slice(0, 3).map((item) => (
                  <Typography key={item.name} variant="body2" color="text.secondary">
                    Chủ đơn: <strong>{item.name}</strong> ({item.count})
                  </Typography>
                ))}
                {topGroups.slice(0, 3).map((item) => (
                  <Typography key={item.name} variant="body2" color="text.secondary">
                    Địa phương: <strong>{item.name}</strong> ({item.count})
                  </Typography>
                ))}
                {topApplicants.length === 0 && topGroups.length === 0 && (
                  <Typography variant="body2" color="text.secondary">
                    Chưa có dữ liệu thống kê chi tiết.
                  </Typography>
                )}
              </Stack>
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </Container>
  );
}
