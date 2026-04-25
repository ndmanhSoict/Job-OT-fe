import { useEffect, useState } from 'react';
import { useNavigate, Outlet } from 'react-router-dom';
import { Box, CircularProgress } from '@mui/material';
import { useAuth } from '@/hooks/useAuth';
import type { UserRole } from '@/types/user.types';
import { ROUTES } from './routes';

interface ProtectedRouteProps {
  requiredRole?: UserRole;
}

export function ProtectedRoute({ requiredRole }: ProtectedRouteProps) {
  const navigate = useNavigate();
  const { initialized, loading, isAuthenticated, user } = useAuth();
  const [canAccess, setCanAccess] = useState(false);

  useEffect(() => {
    if (!initialized || loading) return;

    if (!isAuthenticated) {
      navigate(ROUTES.LOGIN, { replace: true });
      setCanAccess(false);
      return;
    }

    if (requiredRole && user?.role !== requiredRole) {
      navigate(ROUTES.ADMIN_DASHBOARD, { replace: true });
      setCanAccess(false);
      return;
    }

    setCanAccess(true);
  }, [initialized, loading, isAuthenticated, navigate, requiredRole, user?.role]);

  if (!initialized || loading || !canAccess) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '60vh' }}>
        <CircularProgress />
      </Box>
    );
  }

  return <Outlet />;
}
