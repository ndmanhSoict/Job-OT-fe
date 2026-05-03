import { useLocation, useNavigate } from 'react-router-dom';
import { Box, Tab, Tabs } from '@mui/material';
import GavelIcon from '@mui/icons-material/Gavel';
import BrandingWatermarkIcon from '@mui/icons-material/BrandingWatermark';
import DesignServicesIcon from '@mui/icons-material/DesignServices';
import { ROUTES } from '@/router/routes';

const TABS = [
  { label: 'Sáng chế', path: ROUTES.PATENT_SEARCH, icon: <GavelIcon fontSize="small" /> },
  { label: 'Nhãn hiệu', path: ROUTES.TRADEMARK_SEARCH, icon: <BrandingWatermarkIcon fontSize="small" /> },
  { label: 'Kiểu dáng CN', path: ROUTES.DESIGN_SEARCH, icon: <DesignServicesIcon fontSize="small" /> },
];

export function SearchCategoryTabs() {
  const location = useLocation();
  const navigate = useNavigate();
  const activeIndex = TABS.findIndex((t) => t.path === location.pathname);

  return (
    <Box sx={{ borderBottom: 1, borderColor: 'divider', mb: 0 }}>
      <Tabs
        value={activeIndex === -1 ? false : activeIndex}
        onChange={(_, i: number) => navigate(TABS[i].path)}
        variant="scrollable"
        scrollButtons="auto"
        sx={{
          '& .MuiTab-root': { fontWeight: 600, minHeight: 48, textTransform: 'none', fontSize: '0.9375rem' },
        }}
      >
        {TABS.map((tab) => (
          <Tab key={tab.path} label={tab.label} icon={tab.icon} iconPosition="start" />
        ))}
      </Tabs>
    </Box>
  );
}
