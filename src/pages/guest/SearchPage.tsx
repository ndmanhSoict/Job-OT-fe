import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Box,
  Card,
  CardActionArea,
  CardContent,
  Container,
  Grid,
  Skeleton,
  Stack,
  Chip,
  Typography,
} from '@mui/material';
import GavelIcon from '@mui/icons-material/Gavel';
import BrandingWatermarkIcon from '@mui/icons-material/BrandingWatermark';
import DesignServicesIcon from '@mui/icons-material/DesignServices';
import { ROUTES } from '@/router/routes';
import { useAppDispatch, useAppSelector } from '@/hooks/useStore';
import { fetchStats } from '@/store/statsSlice';

const categories = [
  {
    label: 'Sáng chế',
    description: 'Tra cứu các sáng chế, giải pháp hữu ích đã đăng ký tại Bắc Ninh',
    icon: <GavelIcon sx={{ fontSize: 48, color: '#1565C0' }} />,
    path: ROUTES.PATENT_SEARCH,
  },
  {
    label: 'Nhãn hiệu',
    description: 'Tra cứu nhãn hiệu hàng hóa, nhãn hiệu dịch vụ',
    icon: <BrandingWatermarkIcon sx={{ fontSize: 48, color: '#E65100' }} />,
    path: ROUTES.TRADEMARK_SEARCH,
  },
  {
    label: 'Kiểu dáng công nghiệp',
    description: 'Tra cứu kiểu dáng công nghiệp đã được đăng ký bảo hộ',
    icon: <DesignServicesIcon sx={{ fontSize: 48, color: '#6A1B9A' }} />,
    path: ROUTES.DESIGN_SEARCH,
  },
];

export function SearchPage() {
  const navigate = useNavigate();
  const dispatch = useAppDispatch();
  const { data: stats, loading } = useAppSelector((state) => state.stats);

  useEffect(() => {
    if (!stats) {
      dispatch(fetchStats());
    }
  }, [dispatch, stats]);

  return (
    <Box sx={{ py: { xs: 4, md: 8 } }}>
      <Container maxWidth="lg">
        <Box
          sx={{
            p: { xs: 3, md: 5 },
            borderRadius: 5,
            mb: 5,
            color: 'white',
            background:
              'linear-gradient(135deg, #0D3B73 0%, #1565C0 55%, #E65100 100%)',
            boxShadow: '0 28px 60px rgba(13,59,115,0.22)',
          }}
        >
          <Chip
            label="Tra cứu công khai"
            sx={{ bgcolor: 'rgba(255,255,255,0.14)', color: 'white', mb: 2 }}
          />
          <Typography variant="h3" sx={{ fontSize: { xs: '1.9rem', md: '3rem' }, fontWeight: 800, mb: 1.5 }}>
            Chọn nhóm tài sản cần tra cứu
          </Typography>
          <Typography sx={{ maxWidth: 720, opacity: 0.92 }}>
            Tìm kiếm theo từng chuyên ngành để xem hồ sơ sáng chế, kiểu dáng công nghiệp và
            nhãn hiệu đã được cập nhật trong hệ thống SHTT Bắc Ninh.
          </Typography>
          <Stack direction={{ xs: 'column', md: 'row' }} spacing={1.5} sx={{ mt: 2.5 }}>
            <Chip label="Gợi ý tự động theo từ khóa" sx={{ bgcolor: 'rgba(255,255,255,0.14)', color: 'white' }} />
            <Chip label="Lọc theo địa bàn và thời gian" sx={{ bgcolor: 'rgba(255,255,255,0.14)', color: 'white' }} />
            <Chip label="Mở chi tiết ngay trên trang" sx={{ bgcolor: 'rgba(255,255,255,0.14)', color: 'white' }} />
          </Stack>
          <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2} sx={{ mt: 3 }}>
            {loading ? (
              Array.from({ length: 3 }).map((_, index) => (
                <Skeleton
                  key={index}
                  variant="rounded"
                  width={160}
                  height={86}
                  sx={{ bgcolor: 'rgba(255,255,255,0.16)' }}
                />
              ))
            ) : (
              [
                { label: 'Tổng hồ sơ', value: stats?.total ?? 0 },
                { label: 'Đang xử lý', value: stats?.pending_count ?? 0 },
                { label: 'Đã cấp bằng', value: stats?.granted_count ?? 0 },
              ].map((item) => (
                <Box
                  key={item.label}
                  sx={{
                    minWidth: 150,
                    p: 2,
                    borderRadius: 3,
                    bgcolor: 'rgba(255,255,255,0.12)',
                    border: '1px solid rgba(255,255,255,0.12)',
                  }}
                >
                  <Typography variant="h5" fontWeight={800}>
                    {item.value.toLocaleString('vi-VN')}
                  </Typography>
                  <Typography variant="body2" sx={{ opacity: 0.86 }}>
                    {item.label}
                  </Typography>
                </Box>
              ))
            )}
          </Stack>
        </Box>

        <Grid container spacing={3}>
          {categories.map((cat) => (
            <Grid item xs={12} sm={4} key={cat.label}>
              <Card
                elevation={0}
                variant="outlined"
                sx={{
                  height: '100%',
                  borderRadius: 4,
                  overflow: 'hidden',
                  transition: 'transform 0.2s ease, box-shadow 0.2s ease',
                  background: 'linear-gradient(180deg, #FFFFFF 0%, #F9FBFE 100%)',
                  '&:hover': {
                    transform: 'translateY(-4px)',
                    boxShadow: '0 18px 40px rgba(17,82,150,0.12)',
                  },
                }}
              >
                <CardActionArea onClick={() => navigate(cat.path)} sx={{ height: '100%' }}>
                  <CardContent sx={{ textAlign: 'left', py: 4, px: 3 }}>
                    <Box
                      sx={{
                        width: 72,
                        height: 72,
                        display: 'grid',
                        placeItems: 'center',
                        borderRadius: 3,
                        mb: 2.5,
                        bgcolor: 'rgba(21,101,192,0.08)',
                      }}
                    >
                      {cat.icon}
                    </Box>
                    <Typography variant="h6" gutterBottom fontWeight={700}>
                      {cat.label}
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      {cat.description}
                    </Typography>
                    <Typography variant="body2" color="primary.main" sx={{ mt: 2, fontWeight: 700 }}>
                      Bắt đầu tra cứu
                    </Typography>
                  </CardContent>
                </CardActionArea>
              </Card>
            </Grid>
          ))}
        </Grid>
      </Container>
    </Box>
  );
}
