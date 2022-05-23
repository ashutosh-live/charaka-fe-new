import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import type { AppDispatch } from '../store';
import * as ProductService from '../services/products';
import { pushAlertMessage } from '.';

// Define a type for the slice state
export interface ProductInterface {
  id: number;
  image_url: string;
  product_name: string;
  product_category_id: number;
  user_id: number;
  description: string;
  status: number;
  created_at: string;
  sharedBy?: string;
}

const productData = {
  product_name: "Ice Cream",
  product_category_id: 2,
  description: "123",
  status: 1,
  user_id: 16,
  created_at: "",
}

export const products: ProductInterface[] = [
  {id: 1, image_url: 'https://swiperjs.com/demos/images/nature-1.jpg', ...productData},
  {id: 2, image_url: 'https://swiperjs.com/demos/images/nature-2.jpg', ...productData},
  {id: 3, image_url: 'https://swiperjs.com/demos/images/nature-3.jpg', ...productData},
  {id: 4, image_url: 'https://swiperjs.com/demos/images/nature-4.jpg', ...productData},
  {id: 5, image_url: 'https://swiperjs.com/demos/images/nature-5.jpg', ...productData},
  {id: 6, image_url: 'https://swiperjs.com/demos/images/nature-6.jpg', ...productData},
  {id: 7, image_url: 'https://swiperjs.com/demos/images/nature-7.jpg', ...productData},
  {id: 8, image_url: 'https://swiperjs.com/demos/images/nature-8.jpg', ...productData},
  {id: 9, image_url: 'https://swiperjs.com/demos/images/nature-9.jpg', ...productData}
]

interface ProductState {
    products: ProductInterface[];
    sharedProducts: ProductInterface[];
    popularReplacement: ProductInterface[];
    additives: ProductInterface[];
    plants: ProductInterface[];
    trendingReplacement: ProductInterface[];

}

// Define the initial state using that type
const initialState: ProductState = {
  products: [] as ProductInterface[],
  sharedProducts: products,
  popularReplacement: products,
  additives: products,
  plants: products,
  trendingReplacement: products
}

interface SaveSharedProductPayload {
  sharedProducts: ProductInterface[];
}

interface SaveProductPayload {
    products: ProductInterface[];
}

export const dashboardSlice = createSlice({
  name: 'dashboard',
  initialState,
  reducers: {
    saveDashboardSharedProductData: (state, action: PayloadAction<SaveProductPayload>) => {
        state.sharedProducts = action.payload.products || []
    },
    saveDashboardProductData: (state, action: PayloadAction<SaveProductPayload>) => {
      state.products = action.payload.products || []
    },
    savePopularReplacementProductData: (state, action: PayloadAction<SaveProductPayload>) => {
      state.popularReplacement = action.payload.products || []
    },
    saveAdditivesData: (state, action: PayloadAction<SaveProductPayload>) => {
      state.additives = action.payload.products || []
    },
    savePlantsData: (state, action: PayloadAction<SaveProductPayload>) => {
      state.plants = action.payload.products || []
    },
    saveTrendingReplacementData: (state, action: PayloadAction<SaveProductPayload>) => {
      state.trendingReplacement = action.payload.products || []
    }
  },
});

const {
    saveDashboardSharedProductData,
    saveDashboardProductData,
    savePopularReplacementProductData,
    saveAdditivesData,
    savePlantsData,
    saveTrendingReplacementData
} = dashboardSlice.actions;

export const getProductData = () => async (dispatch: AppDispatch) => {
  const response = await ProductService.getProducts({ page: 1, limit: 10 });
  if(!response.status){
    dispatch(pushAlertMessage({type: 'error', message: response.message}));
  } else {
    dispatch(saveDashboardProductData({ products: response.data.rows }));
  }
}

export const getPopularReplacementProductData = () => async (dispatch: AppDispatch) => {
  dispatch(savePopularReplacementProductData({products: products}));
}

export const getAdditivesData = () => async (dispatch: AppDispatch) => {
  dispatch(saveAdditivesData({products: products}));
}

export const getPlantsData = () => async (dispatch: AppDispatch) => {
  dispatch(savePlantsData({products: products}));
}

export const getTrendingReplacementData = () => async (dispatch: AppDispatch) => {
  dispatch(saveTrendingReplacementData({products: products}));
}

export const getSharedProductData = () => async (dispatch: AppDispatch) => {
    dispatch(saveDashboardSharedProductData({products: products}));
}
  
export default dashboardSlice.reducer;
