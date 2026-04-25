import React from 'react';
import ReactDOM from 'react-dom/client';
import { Provider } from 'react-redux';
import { BrowserRouter } from 'react-router-dom';
import { ThemeProvider, CssBaseline } from '@mui/material';
import { store } from '@/store';
import { theme } from '@/theme/muiTheme';
import { AppRouter } from '@/router/AppRouter';
import { GlobalSnackbar } from '@/components/common/GlobalSnackbar';
import { LoadingOverlay } from '@/components/common/LoadingOverlay';
import { ErrorBoundary } from '@/components/common/ErrorBoundary';
import { AuthBootstrap } from '@/components/common/AuthBootstrap';

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <Provider store={store}>
      <BrowserRouter>
        <ThemeProvider theme={theme}>
          <CssBaseline />
          <ErrorBoundary>
            <AuthBootstrap>
              <AppRouter />
              <GlobalSnackbar />
              <LoadingOverlay />
            </AuthBootstrap>
          </ErrorBoundary>
        </ThemeProvider>
      </BrowserRouter>
    </Provider>
  </React.StrictMode>
);
