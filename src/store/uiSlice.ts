import { createSlice, type PayloadAction } from '@reduxjs/toolkit';

type SnackbarSeverity = 'success' | 'error' | 'warning' | 'info';

interface SnackbarState {
  open: boolean;
  message: string;
  severity: SnackbarSeverity;
}

interface ConfirmDialogState {
  open: boolean;
  title: string;
  message: string;
  onConfirmAction: string | null;
}

interface UiState {
  globalLoading: boolean;
  snackbar: SnackbarState;
  confirmDialog: ConfirmDialogState;
}

const initialState: UiState = {
  globalLoading: false,
  snackbar: { open: false, message: '', severity: 'info' },
  confirmDialog: { open: false, title: '', message: '', onConfirmAction: null },
};

const uiSlice = createSlice({
  name: 'ui',
  initialState,
  reducers: {
    setGlobalLoading(state, action: PayloadAction<boolean>) {
      state.globalLoading = action.payload;
    },
    showSnackbar(state, action: PayloadAction<{ message: string; severity?: SnackbarSeverity }>) {
      state.snackbar = {
        open: true,
        message: action.payload.message,
        severity: action.payload.severity ?? 'info',
      };
    },
    hideSnackbar(state) {
      state.snackbar.open = false;
    },
    showConfirmDialog(
      state,
      action: PayloadAction<{ title: string; message: string; onConfirmAction?: string }>
    ) {
      state.confirmDialog = {
        open: true,
        title: action.payload.title,
        message: action.payload.message,
        onConfirmAction: action.payload.onConfirmAction ?? null,
      };
    },
    hideConfirmDialog(state) {
      state.confirmDialog.open = false;
    },
  },
});

export const { setGlobalLoading, showSnackbar, hideSnackbar, showConfirmDialog, hideConfirmDialog } =
  uiSlice.actions;
export default uiSlice.reducer;
