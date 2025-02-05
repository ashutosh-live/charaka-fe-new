import { combineReducers } from 'redux';
import { configureStore } from '@reduxjs/toolkit';
import { persistReducer } from 'redux-persist';
import type { AnyAction } from 'redux';
import authReducer from './slices/auth';
import alertReducer from './slices/alerts';
import dashboardReducer from './slices/dashboard';
import dialogReducer from './slices/dialog';
import productReducer from './slices/products';
import productCategoryReducer from './slices/productCategory';
import ingredientsReducer from './slices/ingredients';
import animationReducer from './slices/animation';
import searchReplacementReducer from './slices/searchReplacement';
import additivesReducer from './slices/additives';
import plantsReducer from './slices/plants';
import localStorage from 'redux-persist/es/storage';
import chatReducer from './slices/chat';
import foodCategoryReducer from './slices/foodCategory';
import projectSettingsReducer from './slices/projectSettings';
import productTeamMemberReducer from './slices/productTeamMembers';
import productKPIReducer from './slices/productKpis';
import reportReducer from './slices/reports';
import notificationReducer from './slices/notifications'
import tabMenu from './slices/tabMenu';
import comparedFormulations from './slices/comparedFormulations';
import productVersion from './slices/productVersion';


const persistConfig = {
  key: 'root',
  storage: localStorage,
  whitelist: ['auth', 'projectSettings', 'tabMenu'],
};

const appReducer = combineReducers({
  auth: authReducer,
  alerts: alertReducer,
  dashboard: dashboardReducer,
  dialog: dialogReducer,
  product: productReducer,
  productVersion: productVersion,
  productCategories: productCategoryReducer,
  foodCategories: foodCategoryReducer,
  formList: foodCategoryReducer,
  ingredients: ingredientsReducer,
  animation: animationReducer,
  searchReplacement: searchReplacementReducer,
  additives: additivesReducer,
  plants: plantsReducer,
  chat: chatReducer,
  projectSettings: projectSettingsReducer,
  productTeamMembers: productTeamMemberReducer,
  productKpis: productKPIReducer,
  reports: reportReducer,
  notifications:notificationReducer,
  tabMenu: tabMenu,
  comparedFormulations: comparedFormulations,
});

const rootReducer = (state: any, action: AnyAction) => {
  if (action.type === 'auth/logout') {
    // for all keys defined in your persistConfig(s)
    localStorage.removeItem('persist:root');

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
    }),
  devTools: process.env.NODE_ENV !== 'production',
});

// Infer the `RootState` and `AppDispatch` types from the store itself
export type RootState = ReturnType<typeof store.getState>;
// Inferred type: {posts: PostsState, comments: CommentsState, users: UsersState}
export type AppDispatch = typeof store.dispatch;
