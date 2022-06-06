import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import type { AppDispatch } from '../store';
import * as ProductService from '../services/products';
import { pushAlertMessage } from '.';
import { UserDetailsInterface } from './auth';

export interface UserProductPhotosInterface {
  id: number;
  user_product_id: number;
  photo_path: string;
  created_at: string;
  updated_at: string | null;
  deleted_at: string | null;
  default_image: boolean;
}

export interface ProductInterface {
  id: number;
  product_name: string;
  product_category_id: number;
  user_id: number;
  description: string;
  status: number;
  created_at: string;
  label_image_path: null | string;
  product_photos: UserProductPhotosInterface[];
  product_users?: UserDetailsInterface;
}

export interface SharedProductInterface {
  id: number;
  user_product_id: number;
  shared_with: number;
  sharedBy?: string;
  user_product: ProductInterface;
  status: number;
  created_at: string;
  updated_at: string;
}

const productData = {
  product_name: "Ice Cream",
  product_category_id: 2,
  description: "123",
  status: 1,
  user_id: 16,
  created_at: "",
  product_photos: [],
  label_image_path: null
}

const UserProductPhotosData: UserProductPhotosInterface[] = [
  {
    id: 1,
    user_product_id: 1,
    photo_path: "https://swiperjs.com/demos/images/nature-1.jpg",
    created_at: "2022-05-25T12:30:46.000Z",
    updated_at: null,
    deleted_at: null,
    default_image: true,
  },
  {
    id: 2,
    user_product_id: 1,
    photo_path: "https://swiperjs.com/demos/images/nature-2.jpg",
    created_at: "2022-05-25T12:30:46.000Z",
    updated_at: null,
    deleted_at: null,
    default_image: true,
  },
  {
    id: 3,
    user_product_id: 1,
    photo_path: "https://swiperjs.com/demos/images/nature-3.jpg",
    created_at: "2022-05-25T12:30:46.000Z",
    updated_at: null,
    deleted_at: null,
    default_image: true,
  },
  {
    id: 4,
    user_product_id: 1,
    photo_path: "https://swiperjs.com/demos/images/nature-4.jpg",
    created_at: "2022-05-25T12:30:46.000Z",
    updated_at: null,
    deleted_at: null,
    default_image: true,
  },
  {
    id: 5,
    user_product_id: 1,
    photo_path: "https://swiperjs.com/demos/images/nature-5.jpg",
    created_at: "2022-05-25T12:30:46.000Z",
    updated_at: null,
    deleted_at: null,
    default_image: true,
  },
  {
    id: 6,
    user_product_id: 1,
    photo_path: "https://swiperjs.com/demos/images/nature-6.jpg",
    created_at: "2022-05-25T12:30:46.000Z",
    updated_at: null,
    deleted_at: null,
    default_image: true,
  },
  {
    id: 7,
    user_product_id: 1,
    photo_path: "https://swiperjs.com/demos/images/nature-7.jpg",
    created_at: "2022-05-25T12:30:46.000Z",
    updated_at: null,
    deleted_at: null,
    default_image: true,
  },
  {
    id: 8,
    user_product_id: 1,
    photo_path: "https://swiperjs.com/demos/images/nature-8.jpg",
    created_at: "2022-05-25T12:30:46.000Z",
    updated_at: null,
    deleted_at: null,
    default_image: true,
  },
  {
    id: 9,
    user_product_id: 1,
    photo_path: "https://swiperjs.com/demos/images/nature-9.jpg",
    created_at: "2022-05-25T12:30:46.000Z",
    updated_at: null,
    deleted_at: null,
    default_image: true,
  }
]

export const products: ProductInterface[] = [
  {id: 1, ...productData, product_photos: [UserProductPhotosData[0]]},
  {id: 2, ...productData, product_photos: [UserProductPhotosData[1]]},
  {id: 3, ...productData, product_photos: [UserProductPhotosData[2]]},
  {id: 4, ...productData, product_photos: [UserProductPhotosData[3]]},
  {id: 5, ...productData, product_photos: [UserProductPhotosData[4]]},
  {id: 6, ...productData, product_photos: [UserProductPhotosData[5]]},
  {id: 7, ...productData, product_photos: [UserProductPhotosData[6]]},
  {id: 8, ...productData, product_photos: [UserProductPhotosData[7]]},
  {id: 9, ...productData, product_photos: [UserProductPhotosData[8]]}
]

interface ProductState {
    products: ProductInterface[];
  sharedProducts: SharedProductInterface[];
    popularReplacement: ProductInterface[];
    additives: ProductInterface[];
    plants: ProductInterface[];
    trendingReplacement: ProductInterface[];

}

// Define the initial state using that type
const initialState: ProductState = {
  products: [] as ProductInterface[],
  sharedProducts: [] as SharedProductInterface[],
  popularReplacement: products,
  additives: products,
  plants: products,
  trendingReplacement: products
}

interface SaveSharedProductPayload {
  sharedProducts: SharedProductInterface[];
}

interface SaveProductPayload {
    products: ProductInterface[];
}

export const dashboardSlice = createSlice({
  name: 'dashboard',
  initialState,
  reducers: {
    saveDashboardSharedProductData: (state, action: PayloadAction<SaveSharedProductPayload>) => {
      state.sharedProducts = action.payload.sharedProducts || [];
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
  const response = await ProductService.getSharedProducts();
  if (!response.status) {
    dispatch(pushAlertMessage({ type: 'error', message: response.message }));
  } else {
    dispatch(saveDashboardSharedProductData({ sharedProducts: response.data }));
  }
}
  
export default dashboardSlice.reducer;
