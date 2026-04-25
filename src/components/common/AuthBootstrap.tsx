import { useEffect } from 'react';
import type { ReactNode } from 'react';
import { useAppDispatch } from '@/hooks/useStore';
import { initializeAuth } from '@/store/authSlice';

interface AuthBootstrapProps {
  children: ReactNode;
}

export function AuthBootstrap({ children }: AuthBootstrapProps) {
  const dispatch = useAppDispatch();

  useEffect(() => {
    dispatch(initializeAuth());
  }, [dispatch]);

  return <>{children}</>;
}
