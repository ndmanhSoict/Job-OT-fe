import { configureStore } from '@reduxjs/toolkit';
import authReducer from './authSlice';
import ipAssetReducer from './ipAssetSlice';
import searchReducer from './searchSlice';
import userReducer from './userSlice';
import uiReducer from './uiSlice';
import statsReducer from './statsSlice';
import referenceReducer from './referenceSlice';
import dashboardReducer from './dashboardSlice';
import organizationReducer from './organizationSlice';
import personReducer from './personSlice';
import craftVillageReducer from './craftVillageSlice';

export const store = configureStore({
  reducer: {
    auth: authReducer,
    ipAsset: ipAssetReducer,
    search: searchReducer,
    user: userReducer,
    ui: uiReducer,
    stats: statsReducer,
    reference: referenceReducer,
    dashboard: dashboardReducer,
    organization: organizationReducer,
    person: personReducer,
    craftVillage: craftVillageReducer,
  },
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
