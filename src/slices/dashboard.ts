import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import type { AppDispatch } from '../store';
import * as ProductService from '../services/products';
import * as AdditiveService from '../services/additives';
import * as PlantService from '../services/plants';
import {
  pushAlertMessage,
  ProductInterface,
  SharedProductInterface,
  AdditiveInterface,
  PlantInterface,
  setProductFormulationList,
} from './';

interface ProductState {
  products: ProductInterface[];
  sharedProducts: SharedProductInterface[];
  popularProducts: ProductInterface[];
  additives: AdditiveInterface[];
  plants: PlantInterface[];
  trendingReplacement: ProductInterface[];
}

// Define the initial state using that type
const initialState: ProductState = {
  products: [],
  sharedProducts: [],
  popularProducts: [],
  additives: [],
  plants: [],
  trendingReplacement: [],
};

interface SaveSharedProductPayload {
  sharedProducts: SharedProductInterface[];
}

interface SaveProductPayload {
  products: ProductInterface[];
}

interface SaveAdditivePayload {
  additives: AdditiveInterface[];
}

interface SavePlantPayload {
  plants: PlantInterface[];
}

export const dashboardSlice = createSlice({
  name: 'dashboard',
  initialState,
  reducers: {
    saveDashboardSharedProductData: (
      state,
      action: PayloadAction<SaveSharedProductPayload>
    ) => {
      state.sharedProducts = action.payload.sharedProducts || [];
    },
    saveDashboardProductData: (
      state,
      action: PayloadAction<SaveProductPayload>
    ) => {
      state.products = action.payload.products || [];
    },
    savePopularReplacementProductData: (
      state,
      action: PayloadAction<SaveProductPayload>
    ) => {
      state.popularProducts = action.payload.products || [];
    },
    saveAdditivesData: (state, action: PayloadAction<SaveAdditivePayload>) => {
      state.additives = action.payload.additives || [];
    },
    savePlantsData: (state, action: PayloadAction<SavePlantPayload>) => {
      state.plants = action.payload.plants || [];
    },
    saveTrendingReplacementData: (
      state,
      action: PayloadAction<SaveProductPayload>
    ) => {
      state.trendingReplacement = action.payload.products || [];
    },
  },
});

const {
  saveDashboardSharedProductData,
  saveDashboardProductData,
  savePopularReplacementProductData,
  saveAdditivesData,
  savePlantsData,
  saveTrendingReplacementData,
} = dashboardSlice.actions;

export const getProductData = (isAdmin: boolean) => async (dispatch: AppDispatch) => {
  const response = await ProductService.getProducts({ page: 1, limit: 10, ...(isAdmin ? {isTest: false}: null)});
  if (!response.status) {
    dispatch(pushAlertMessage({ type: 'error', message: response.message }));
  } else {
    dispatch(setProductFormulationList([]))
    dispatch(saveDashboardProductData({ products: response.data.rows }));
  }
};

export const getSharedProductData = () => async (dispatch: AppDispatch) => {
  const response = await ProductService.getSharedProducts({
    page: 1,
    limit: 10,
  });
  if (!response.status) {
    dispatch(pushAlertMessage({ type: 'error', message: response.message }));
  } else {
    dispatch(
      saveDashboardSharedProductData({ sharedProducts: response.data.rows })
    );
  }
};

export const getPopularProductData = () => async (dispatch: AppDispatch) => {
  const response = await ProductService.getPopularProducts({
    page: 1,
    limit: 10,
  });
  if (!response.status) {
    dispatch(pushAlertMessage({ type: 'error', message: response.message }));
  } else {
    dispatch(savePopularReplacementProductData({ products: response.data }));
  }
};

export const getAdditivesData = () => async (dispatch: AppDispatch) => {
  const response = await AdditiveService.getAdditiveData({
    page: 1,
    limit: 10,
  });
  if (!response.status) {
    dispatch(pushAlertMessage({ type: 'error', message: response.message }));
  } else {
    dispatch(saveAdditivesData({ additives: response.data.rows }));
  }
};

export const getPlantsData = () => async (dispatch: AppDispatch) => {
  const response = await PlantService.getPlantData({ page: 1, limit: 10 });
  if (!response.status) {
    dispatch(pushAlertMessage({ type: 'error', message: response.message }));
  } else {
    dispatch(savePlantsData({ plants: response.data.rows }));
  }
};

export const getTrendingReplacementData =
  () => async (dispatch: AppDispatch) => {
    dispatch(saveTrendingReplacementData({ products: [] }));
  };

export default dashboardSlice.reducer;
