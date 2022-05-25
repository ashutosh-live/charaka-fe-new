import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import type { AppDispatch } from '../store';
import { pushAlertMessage, ProductInterface } from ".";
import * as ProductService from '../services/products';

interface ProductState {
  products: ProductInterface[];
  product: ProductInterface | null;
  count: number;
  currentPage: number;
}

export interface NewProductInterface {
  product_name: string;
  product_category_id: number;
  product_description: string;
  image1: File;
}

export interface UpdateProductInterface {
  id: number;
  product_name: string;
  product_category_id: number;
  product_description: string;
}

// Define the initial state using that type
const initialState: ProductState = {
  products: [] as ProductInterface[],
  product: null,
  count: 0,
  currentPage: 0
}

interface ListProductsPayload {
  products: ProductInterface[];
  count?: number;
  currentPage?: number;
  hasSearched?: boolean;
}


export interface DeleteProductPayload {
  id: number;
}

export interface GetProductPayload {
  id: number;
}

interface NewProductPayload {
  product: ProductInterface | null;
}

interface GetProductsPayload {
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
        state.products = action.payload.products || [];
      } else {
        state.products = !(action.payload.products.length < state.count) ? action.payload.products : [...state.products, ...action.payload.products];
      }
      state.currentPage = action.payload.currentPage ? action.payload.currentPage : 0;
    },
    removeProduct: (state, action: PayloadAction<DeleteProductPayload>) => {
      state.products = state.products.filter(obj => (action.payload.id !== obj.id));
      state.count = state.count - 1;
    },
    setProductData: (state, action: PayloadAction<NewProductPayload>) => {
      state.product = action.payload.product;
    }
  },
});

const {
  ListProductsData,
  removeProduct,
  setProductData
} = productSlice.actions;

export const createProduct = (params: NewProductInterface, callBack: VoidFunction) => async (dispatch: AppDispatch) => {
  const response = await ProductService.createProduct(params);
  if(!response.status){
    dispatch(pushAlertMessage({type: 'error', message: response.message}));
  } else {
    dispatch(setProductData({ product: response.data }));
    callBack();
    return(response.data);
  }
}

export const updateProduct = (params: UpdateProductInterface) => async (dispatch: AppDispatch) => {
  const response = await ProductService.updateProduct(params);
  if(!response.status){
    dispatch(pushAlertMessage({type: 'error', message: response.message}));
  } else {
    dispatch(setProductData({ product: response.data }));
    return(response.data);
  }
}

export const getProduct = (params: GetProductPayload) => async (dispatch: AppDispatch) => {
  const response = await ProductService.getProduct(params);
  if(!response.status){
    dispatch(pushAlertMessage({type: 'error', message: response.message}));
  } else {
    dispatch(setProductData({ product: response.data }));
    return(response.data);
  }
}

export const getProducts = (query: GetProductsPayload) => async (dispatch: AppDispatch) => {
  const response = await ProductService.getProducts(query);
  if(!response.status){
    dispatch(pushAlertMessage({type: 'error', message: response.message}));
  } else {
    dispatch(ListProductsData({ products: response.data.rows, count: response.data.count, currentPage: query.page, hasSearched: query.hasSearched }));
  }
}

export const deleteProduct = (payload: DeleteProductPayload) => async (dispatch: AppDispatch) => {
  const response: any = await ProductService.deleteProduct(payload);
  if (!response.status) {
    dispatch(pushAlertMessage({ type: 'error', message: response.errorMsg }));
  } else {
    dispatch(removeProduct(payload));
    dispatch(pushAlertMessage({ message: "product.deleted", type: "success" }));
  }
}

export default productSlice.reducer;
