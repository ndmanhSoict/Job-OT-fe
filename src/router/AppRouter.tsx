import { lazy, Suspense } from 'react';
import { Routes, Route } from 'react-router-dom';
import { CircularProgress, Box } from '@mui/material';
import { AppLayout } from '@/components/common/AppLayout';
import { AdminLayout } from '@/components/common/AdminLayout';
import { ProtectedRoute } from './ProtectedRoute';
import { ROUTES } from './routes';

const HomePage = lazy(() => import('@/pages/guest/HomePage').then((m) => ({ default: m.HomePage })));
const SearchPage = lazy(() => import('@/pages/guest/SearchPage').then((m) => ({ default: m.SearchPage })));
const PatentSearchPage = lazy(() => import('@/pages/guest/PatentSearchPage').then((m) => ({ default: m.PatentSearchPage })));
const DesignSearchPage = lazy(() => import('@/pages/guest/DesignSearchPage').then((m) => ({ default: m.DesignSearchPage })));
const TrademarkSearchPage = lazy(() => import('@/pages/guest/TrademarkSearchPage').then((m) => ({ default: m.TrademarkSearchPage })));
const LoginPage = lazy(() => import('@/pages/admin/LoginPage').then((m) => ({ default: m.LoginPage })));
const DashboardPage = lazy(() => import('@/pages/admin/DashboardPage').then((m) => ({ default: m.DashboardPage })));
const IpAssetListPage = lazy(() => import('@/pages/admin/IpAssetListPage').then((m) => ({ default: m.IpAssetListPage })));
const IpAssetFormPage = lazy(() => import('@/pages/admin/IpAssetFormPage').then((m) => ({ default: m.IpAssetFormPage })));
const UserManagePage = lazy(() => import('@/pages/admin/UserManagePage').then((m) => ({ default: m.UserManagePage })));
const OrganizationPage = lazy(() => import('@/pages/admin/OrganizationPage').then((m) => ({ default: m.OrganizationPage })));
const PersonPage = lazy(() => import('@/pages/admin/PersonPage').then((m) => ({ default: m.PersonPage })));
const CraftVillagePage = lazy(() => import('@/pages/admin/CraftVillagePage').then((m) => ({ default: m.CraftVillagePage })));

function PageLoader() {
  return (
    <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '60vh' }}>
      <CircularProgress />
    </Box>
  );
}

export function AppRouter() {
  return (
    <Suspense fallback={<PageLoader />}>
      <Routes>
        <Route element={<AppLayout />}>
          <Route path={ROUTES.HOME} element={<HomePage />} />
          <Route path={ROUTES.SEARCH} element={<SearchPage />} />
          <Route path={ROUTES.PATENT_SEARCH} element={<PatentSearchPage />} />
          <Route path={ROUTES.DESIGN_SEARCH} element={<DesignSearchPage />} />
          <Route path={ROUTES.TRADEMARK_SEARCH} element={<TrademarkSearchPage />} />
        </Route>

        <Route path={ROUTES.LOGIN} element={<LoginPage />} />

        <Route element={<ProtectedRoute />}>
          <Route element={<AdminLayout />}>
            <Route path={ROUTES.ADMIN_DASHBOARD} element={<DashboardPage />} />
            <Route path={ROUTES.ADMIN_ASSETS} element={<IpAssetListPage />} />
            <Route path={ROUTES.ADMIN_ASSETS_CREATE} element={<IpAssetFormPage />} />
            <Route path={ROUTES.ADMIN_ASSETS_EDIT} element={<IpAssetFormPage />} />
            <Route path={ROUTES.ADMIN_ORGANIZATIONS} element={<OrganizationPage />} />
            <Route path={ROUTES.ADMIN_PERSONS} element={<PersonPage />} />
            <Route path={ROUTES.ADMIN_CRAFT_VILLAGES} element={<CraftVillagePage />} />
            <Route element={<ProtectedRoute requiredRole="admin" />}>
              <Route path={ROUTES.ADMIN_USERS} element={<UserManagePage />} />
            </Route>
          </Route>
        </Route>
      </Routes>
    </Suspense>
  );
}
