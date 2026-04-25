import { useAppDispatch, useAppSelector } from './useStore';
import {
  login,
  logoutThunk,
  clearError,
  changePassword,
  initializeAuth,
  verifyCurrentUser,
} from '@/store/authSlice';
import type { LoginPayload } from '@/types/user.types';
import type { ChangePasswordPayload } from '@/types/user.types';

export function useAuth() {
  const dispatch = useAppDispatch();
  const { accessToken, refreshToken, user, isAuthenticated, loading, initialized, error } = useAppSelector(
    (state) => state.auth
  );

  const handleLogin = (payload: LoginPayload) => dispatch(login(payload));
  const handleLogout = () => dispatch(logoutThunk());
  const handleClearError = () => dispatch(clearError());
  const handleInitialize = () => dispatch(initializeAuth());
  const handleVerify = () => dispatch(verifyCurrentUser());
  const handleChangePassword = (payload: ChangePasswordPayload) =>
    dispatch(changePassword(payload));

  return {
    accessToken,
    refreshToken,
    user,
    isAuthenticated,
    loading,
    initialized,
    error,
    login: handleLogin,
    logout: handleLogout,
    clearError: handleClearError,
    initialize: handleInitialize,
    verifyCurrentUser: handleVerify,
    changePassword: handleChangePassword,
  };
}
