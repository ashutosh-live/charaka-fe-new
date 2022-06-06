import { combineReducers } from 'redux';
import { configureStore } from '@reduxjs/toolkit';
import sessionStorage from 'redux-persist/lib/storage/session';
import {
  persistReducer,
  FLUSH,
  REHYDRATE,
  PAUSE,
  PERSIST,
  PURGE,
  REGISTER,
} from 'redux-persist';

import type { AnyAction } from 'redux';
import authReducer from './slices/auth';
import alertReducer from './slices/alerts';
import dashboardReducer from "./slices/dashboard";
import dialogReducer from './slices/dialog';
import productReducer from './slices/products';
import productCategoryReducer from './slices/productCategory';
import ingredientsReducer from './slices/ingredients';
import animationReducer from './slices/animation';

const persistConfig = {
  key: 'root',
  storage: sessionStorage,
  whitelist: ["auth"]
};

const appReducer = combineReducers({
  auth: authReducer,
  alerts: alertReducer,
  dashboard: dashboardReducer,
  dialog: dialogReducer,
  product: productReducer,
  productCategories: productCategoryReducer,
  ingredients: ingredientsReducer,
  animation: animationReducer
})

const rootReducer = (state: any, action: AnyAction) => {
  if (action.type === 'auth/logout') {
    // for all keys defined in your persistConfig(s)
    sessionStorage.removeItem('persist:root');

    return appReducer(undefined, action);
  }
  return appReducer(state, action);
};

const persistedReducer = persistReducer(persistConfig, rootReducer);

export const store = configureStore({
  reducer: persistedReducer,
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({
      serializableCheck: false,
      // serializableCheck: {
      //   ignoredActions: [FLUSH, REHYDRATE, PAUSE, PERSIST, PURGE, REGISTER],
      // },
    }),
  devTools: process.env.NODE_ENV !== 'production',
});

// Infer the `RootState` and `AppDispatch` types from the store itself
export type RootState = ReturnType<typeof store.getState>;
// Inferred type: {posts: PostsState, comments: CommentsState, users: UsersState}
export type AppDispatch = typeof store.dispatch;
