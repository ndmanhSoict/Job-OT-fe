import { useState } from 'react';
import { NavLink, Outlet, Link as RouterLink } from 'react-router-dom';
import {
  AppBar,
  Toolbar,
  Typography,
  Box,
  Container,
  Button,
  IconButton,
  Drawer,
  List,
  ListItemButton,
  ListItemText,
  Stack,
} from '@mui/material';
import MenuIcon from '@mui/icons-material/Menu';
import { ROUTES } from '@/router/routes';

export function AppLayout() {
  const [mobileOpen, setMobileOpen] = useState(false);

  const navItems = [
    { label: 'Trang chủ', path: ROUTES.HOME },
    { label: 'Tra cứu', path: ROUTES.SEARCH },
    { label: 'Sáng chế', path: ROUTES.PATENT_SEARCH },
    { label: 'Kiểu dáng', path: ROUTES.DESIGN_SEARCH },
    { label: 'Nhãn hiệu', path: ROUTES.TRADEMARK_SEARCH },
  ];

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', minHeight: '100vh' }}>
      <AppBar
        position="sticky"
        elevation={0}
        sx={{
          borderBottom: '1px solid',
          borderColor: 'divider',
          background:
            'linear-gradient(135deg, rgba(7,44,92,0.96) 0%, rgba(21,101,192,0.94) 54%, rgba(230,81,0,0.88) 100%)',
          backdropFilter: 'blur(18px)',
        }}
      >
        <Toolbar sx={{ gap: 1 }}>
          <IconButton
            color="inherit"
            edge="start"
            sx={{ display: { md: 'none' } }}
            onClick={() => setMobileOpen(true)}
            aria-label="Mở menu điều hướng"
          >
            <MenuIcon />
          </IconButton>
          <Typography
            variant="h6"
            component={RouterLink}
            to={ROUTES.HOME}
            sx={{
              flexGrow: 1,
              textDecoration: 'none',
              color: 'inherit',
              fontWeight: 800,
              letterSpacing: '0.01em',
            }}
          >
            SHTT Bắc Ninh
          </Typography>
          <Stack direction="row" spacing={0.5} sx={{ display: { xs: 'none', md: 'flex' } }}>
            {navItems.map((item) => (
              <Button
                key={item.path}
                color="inherit"
                component={NavLink}
                to={item.path}
                sx={{
                  borderRadius: 99,
                  px: 1.75,
                  '&.active': {
                    bgcolor: 'rgba(255,255,255,0.16)',
                  },
                }}
              >
                {item.label}
              </Button>
            ))}
          </Stack>
          <Button
            color="inherit"
            component={RouterLink}
            to={ROUTES.LOGIN}
            sx={{
              ml: 1,
              borderRadius: 99,
              border: '1px solid rgba(255,255,255,0.26)',
              display: { xs: 'none', sm: 'inline-flex' },
            }}
          >
            Đăng nhập
          </Button>
        </Toolbar>
      </AppBar>

      <Drawer anchor="left" open={mobileOpen} onClose={() => setMobileOpen(false)}>
        <Box sx={{ width: 280, p: 2 }}>
          <Typography variant="h6" fontWeight={800} sx={{ mb: 2 }}>
            SHTT Bắc Ninh
          </Typography>
          <List sx={{ display: 'grid', gap: 0.5 }}>
            {navItems.map((item) => (
              <ListItemButton
                key={item.path}
                component={RouterLink}
                to={item.path}
                onClick={() => setMobileOpen(false)}
                sx={{ borderRadius: 2 }}
              >
                <ListItemText primary={item.label} />
              </ListItemButton>
            ))}
            <ListItemButton
              component={RouterLink}
              to={ROUTES.LOGIN}
              onClick={() => setMobileOpen(false)}
              sx={{ borderRadius: 2, mt: 1, bgcolor: 'primary.main', color: 'white' }}
            >
              <ListItemText primary="Đăng nhập quản trị" />
            </ListItemButton>
          </List>
        </Box>
      </Drawer>

      <Box component="main" sx={{ flexGrow: 1 }}>
        <Outlet />
      </Box>

      <Box
        component="footer"
        sx={{
          py: 4,
          px: 2,
          mt: 'auto',
          background:
            'radial-gradient(circle at top, rgba(255,255,255,0.06), transparent 35%), linear-gradient(135deg, #0A2C56 0%, #123E7A 60%, #0E1F34 100%)',
          color: 'primary.contrastText',
        }}
      >
        <Container maxWidth="lg">
          <Stack
            direction={{ xs: 'column', md: 'row' }}
            spacing={2}
            justifyContent="space-between"
            alignItems={{ xs: 'flex-start', md: 'center' }}
          >
            <Box>
              <Typography variant="h6" fontWeight={700} gutterBottom>
                Hệ thống tra cứu Sở hữu trí tuệ Bắc Ninh
              </Typography>
              <Typography variant="body2" sx={{ opacity: 0.82, maxWidth: 620 }}>
                Cổng thông tin phục vụ tra cứu tài sản sở hữu trí tuệ, theo dõi số liệu và hỗ trợ
                công tác quản lý dữ liệu SHTT trên địa bàn tỉnh.
              </Typography>
            </Box>
            <Typography variant="body2" sx={{ opacity: 0.7 }}>
              © {new Date().getFullYear()} Sở Khoa học và Công nghệ tỉnh Bắc Ninh
            </Typography>
          </Stack>
        </Container>
      </Box>
    </Box>
  );
}
