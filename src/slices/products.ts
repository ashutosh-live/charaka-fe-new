import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import type { AppDispatch } from '../store';
import { pushAlertMessage, ProductInterface, products } from ".";
import * as ProductService from '../services/products';

interface ProductState {
  products: ProductInterface[];
  count: number;
  currentPage: number;
}

// Define the initial state using that type
const initialState: ProductState = {
  products: [] as ProductInterface[],
  count: 0,
  currentPage: 0
}

interface ListProductsPayload {
  products: ProductInterface[];
  count?: number;
  currentPage?: number;
  hasSearched?: boolean;
}


interface ProductPayload {
  id: number;
}

interface GetProductPayload {
  limit?: number;
  page?: number;
  keyword?: string;
  hasSearched?: boolean;
}

export const productSlice = createSlice({
  name: 'product',
  initialState,
  reducers: {
    ListProductsData: (state, action: PayloadAction<ListProductsPayload>) => {
      state.count = action.payload.count || 0;
      if (action.payload.hasSearched) {
        state.products = action.payload.products;
      } else {
        state.products = !(action.payload.products.length < state.count) ? action.payload.products : [...state.products, ...action.payload.products];
      }
      state.currentPage = action.payload.currentPage ? action.payload.currentPage : 0;
    },
    removeProduct: (state, action: PayloadAction<ProductPayload>) => {
      state.products = state.products.filter(obj => (action.payload.id !== obj.id));
      state.count = state.count - 1;
    }
  },
});

export const {
  ListProductsData,
  removeProduct
} = productSlice.actions;

export const getProducts = (query: GetProductPayload) => async (dispatch: AppDispatch) => {
  const response = await ProductService.getProducts(query);
  if(!response.status){
    dispatch(pushAlertMessage({type: 'error', message: response.message}));
  } else {
    dispatch(ListProductsData({ products: response.data.rows, count: response.data.count, currentPage: query.page, hasSearched: query.hasSearched }));
  }
}

export const deleteProduct = (payload: ProductPayload) => async (dispatch: AppDispatch) => {
  const response: any = await ProductService.deleteProduct(payload);
  if (!response.status) {
    dispatch(pushAlertMessage({ type: 'error', message: response.errorMsg }));
  } else {
    dispatch(removeProduct(payload));
    dispatch(pushAlertMessage({ message: "product.deleted", type: "success" }));
  }
}

export default productSlice.reducer;
