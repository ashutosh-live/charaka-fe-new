import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import type { RootState, AppDispatch } from '../store';
import {pushAlertMessage} from "./alerts";

// Define a type for the slice state
export interface ProductInterface {
  id: number;
  image_url: string;
  name: string;
  type: string;
  sharedBy: string;
}

export const sharedProducts: ProductInterface[] = [
  {
    id: 1,
    image_url: 'https://swiperjs.com/demos/images/nature-1.jpg',
    name: "Ice Cream",
    type: "Dessert",
    sharedBy: "Austin Mcbroom"
  },
  {
    id: 2,
    image_url: 'https://swiperjs.com/demos/images/nature-2.jpg',
    name: "Ice Cream",
    type: "Dessert",
    sharedBy: "Austin Mcbroom"
  },
  {
    id: 3,
    image_url: 'https://swiperjs.com/demos/images/nature-3.jpg',
    name: "Ice Cream",
    type: "Dessert",
    sharedBy: "Austin Mcbroom"
  },
  {
    id: 4,
    image_url: 'https://swiperjs.com/demos/images/nature-4.jpg',
    name: "Ice Cream",
    type: "Dessert",
    sharedBy: "Austin Mcbroom"
  },
  {
    id: 5,
    image_url: 'https://swiperjs.com/demos/images/nature-5.jpg',
    name: "Ice Cream",
    type: "Dessert",
    sharedBy: "Austin Mcbroom"
  },
  {
    id: 6,
    image_url: 'https://swiperjs.com/demos/images/nature-6.jpg',
    name: "Ice Cream",
    type: "Dessert",
    sharedBy: "Austin Mcbroom"
  },
  {
    id: 7,
    image_url: 'https://swiperjs.com/demos/images/nature-7.jpg',
    name: "Ice Cream",
    type: "Dessert",
    sharedBy: "Austin Mcbroom"
  },
  {
    id: 8,
    image_url: 'https://swiperjs.com/demos/images/nature-8.jpg',
    name: "Ice Cream",
    type: "Dessert",
    sharedBy: "Austin Mcbroom"
  },
  {
    id: 9,
    image_url: 'https://swiperjs.com/demos/images/nature-9.jpg',
    name: "Ice Cream",
    type: "Dessert",
    sharedBy: "Austin Mcbroom"
  }
]

interface SaveProductPayload {
  products: ProductInterface[];
  count?: number;
}

interface ProductPayload {
  id: number;
}

interface GetProductPayload {
  offset: number;
}

interface ProductState {
  products: ProductInterface[];
  count: number;
}

// Define the initial state using that type
const initialState: ProductState = {
  products: sharedProducts,
  count: sharedProducts.length
}

export const sharedProductsSlice = createSlice({
  name: 'sharedProducts',
  initialState,
  reducers: {
    savePaginatedProducts: (state, action: PayloadAction<SaveProductPayload | null>) => {
      state.products = state.products.concat(action.payload.products);
      state.count = action.payload.count || state.count
    },
    saveProductData: (state, action: PayloadAction<SaveProductPayload | null>) => {
      state.product = action.payload.products || []
      state.count = action.payload.count || state.count
    },
    removeProduct: (state, action: PayloadAction<ProductPayload>) => {
      const count = (state.products.filter(obj => (action.payload.id === obj.id))).length;
      state.products = state.products.filter(obj => (action.payload.id !== obj.id));
      state.count -= count;
    }
  },
});

export const {
  savePaginatedProducts,
  saveProductData,
  removeProduct
} = sharedProductsSlice.actions;

export const getSharedPaginatedProducts = (payload: GetProductPayload) => async (dispatch: AppDispatch) => {
  dispatch(savePaginatedProducts({products: sharedProducts}));
}

export const getSharedProducts = () => async (dispatch: AppDispatch) => {
  dispatch(saveProductData({products: sharedProducts}));
}

export const deleteSharedProduct = (payload: ProductPayload) => async (dispatch: AppDispatch) => {
  dispatch(removeProduct(payload));
  dispatch(pushAlertMessage({message: "product.deleted", type: "success"}));
}

export default sharedProductsSlice.reducer;
