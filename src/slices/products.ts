import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import type { RootState, AppDispatch } from '../store';
import { pushAlertMessage } from "./alerts";
import * as ProductService from '../services/products';

// Define a type for the slice state
export interface ProductInterface {
  id: number;
  image_url: string;
  name: string;
  type: string;
}

// default products
const products: ProductInterface[] = [
  {
    id: 1,
    image_url: 'https://swiperjs.com/demos/images/nature-1.jpg',
    name: "Ice Cream",
    type: "Dessert"
  },
  {
    id: 2,
    image_url: 'https://swiperjs.com/demos/images/nature-2.jpg',
    name: "Ice Cream",
    type: "Dessert"
  },
  {
    id: 3,
    image_url: 'https://swiperjs.com/demos/images/nature-3.jpg',
    name: "Ice Cream",
    type: "Dessert"
  },
  {
    id: 4,
    image_url: 'https://swiperjs.com/demos/images/nature-4.jpg',
    name: "Ice Cream",
    type: "Dessert"
  },
  {
    id: 5,
    image_url: 'https://swiperjs.com/demos/images/nature-5.jpg',
    name: "Ice Cream",
    type: "Dessert"
  },
  {
    id: 6,
    image_url: 'https://swiperjs.com/demos/images/nature-6.jpg',
    name: "Ice Cream",
    type: "Dessert"
  },
  {
    id: 7,
    image_url: 'https://swiperjs.com/demos/images/nature-7.jpg',
    name: "Ice Cream",
    type: "Dessert"
  },
  {
    id: 8,
    image_url: 'https://swiperjs.com/demos/images/nature-8.jpg',
    name: "Ice Cream",
    type: "Dessert"
  },
  {
    id: 9,
    image_url: 'https://swiperjs.com/demos/images/nature-9.jpg',
    name: "Ice Cream",
    type: "Dessert"
  }
]

interface ProductState {
  products: ProductInterface[];
  count: number;
}

// Define the initial state using that type
const initialState: ProductState = {
  products: products,
  count: 99
}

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

export const productsSlice = createSlice({
  name: 'products',
  initialState,
  reducers: {
    savePaginatedProducts: (state, action: PayloadAction<SaveProductPayload>) => {
      state.products = state.products.concat(action.payload.products);
      state.count = action.payload.count || state.count
    },
    saveProductData: (state, action: PayloadAction<SaveProductPayload>) => {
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
} = productsSlice.actions;


export const getPaginatedProducts = (payload: GetProductPayload) => async (dispatch: AppDispatch) => {
  // const response = await ProductService.getProducts(payload);
  dispatch(savePaginatedProducts({products: products}));
}

export const getProducts = () => async (dispatch: AppDispatch) => {
  // const response = await ProductService.getProducts();
  dispatch(saveProductData({products: products}));
}

export const deleteProduct = (payload: ProductPayload) => async (dispatch: AppDispatch) => {
  // const response = await ProductService.deleteProduct(payload);
  dispatch(removeProduct(payload));
  dispatch(pushAlertMessage({message: "product.deleted", type: "success"}));
}

export default productsSlice.reducer;
