import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import type { AppDispatch } from '../store';
import { pushAlertMessage, ProductInterface, products } from ".";
import * as ProductService from '../services/products';

interface ProductState {
  products: ProductInterface[];
  count: number;
}

// Define the initial state using that type
const initialState: ProductState = {
  products: [],
  count: 0
}

interface SaveProductPayload {
  products: ProductInterface[];
  count?: number;
}


interface ProductPayload {
  id: number;
}

interface GetProductPayload {
  page?: number;
  keyword?: string;
}

export const productSlice = createSlice({
  name: 'product',
  initialState,
  reducers: {
    savePaginatedProducts: (state, action: PayloadAction<SaveProductPayload>) => {
      state.products = state.products.concat(action.payload.products);
      state.count = action.payload.count || state.count;
    },
    saveProductData: (state, action: PayloadAction<SaveProductPayload>) => {
      state.products = action.payload.products || [];
      state.count = action.payload.count || state.count;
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
} = productSlice.actions;


export const getPaginatedProducts = (payload: GetProductPayload) => async (dispatch: AppDispatch) => {
  const response = await ProductService.getProducts(payload);
  if(!response.status){
    dispatch(pushAlertMessage({type: 'error', message: response.message}));
  } else {
    dispatch(savePaginatedProducts({products: response.data, count: response?.count}));
  }
}

export const getProducts = () => async (dispatch: AppDispatch) => {
  const response = await ProductService.getProducts();
  if(!response.status){
    dispatch(pushAlertMessage({type: 'error', message: response.message}));
  } else {
    dispatch(saveProductData({products: response.data, count: response.data.length}));
  }
}

export const deleteProduct = (payload: ProductPayload) => async (dispatch: AppDispatch) => {
  // const response = await ProductService.deleteProduct(payload);
  dispatch(removeProduct(payload));
  dispatch(pushAlertMessage({message: "product.deleted", type: "success"}));
}

export default productSlice.reducer;
