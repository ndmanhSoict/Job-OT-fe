import { Backdrop, CircularProgress } from '@mui/material';
import { useAppSelector } from '@/hooks/useStore';

export function LoadingOverlay() {
  const globalLoading = useAppSelector((state) => state.ui.globalLoading);

  return (
    <Backdrop open={globalLoading} sx={{ zIndex: (theme) => theme.zIndex.modal + 1 }}>
      <CircularProgress color="inherit" />
    </Backdrop>
  );
}
