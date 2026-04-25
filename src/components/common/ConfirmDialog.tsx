import {
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogContentText,
  DialogTitle,
} from '@mui/material';
import { useAppDispatch, useAppSelector } from '@/hooks/useStore';
import { hideConfirmDialog } from '@/store/uiSlice';

interface ConfirmDialogProps {
  onConfirm: () => void;
}

export function ConfirmDialog({ onConfirm }: ConfirmDialogProps) {
  const dispatch = useAppDispatch();
  const { open, title, message } = useAppSelector((state) => state.ui.confirmDialog);

  const handleClose = () => dispatch(hideConfirmDialog());

  const handleConfirm = () => {
    onConfirm();
    handleClose();
  };

  return (
    <Dialog open={open} onClose={handleClose} maxWidth="xs" fullWidth>
      <DialogTitle>{title}</DialogTitle>
      <DialogContent>
        <DialogContentText>{message}</DialogContentText>
      </DialogContent>
      <DialogActions>
        <Button onClick={handleClose}>Hủy</Button>
        <Button onClick={handleConfirm} color="error" variant="contained">
          Xác nhận
        </Button>
      </DialogActions>
    </Dialog>
  );
}
