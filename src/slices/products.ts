import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import type { AppDispatch } from '../store';
import { pushAlertMessage, ProductInterface, IngredientInterface, SaveProductIngredientData, SharedProductInterface } from ".";
import * as ProductService from '../services/products';
import _ from 'lodash';
import { UserDetailsInterface } from './auth';


export interface ProductWithAdditivesState extends ProductInterface {
 product_additives: IngredientInterface[] | null;
}

export interface ProductAlreadySharedWithEmails {
  created_at: string;
  id: number;
  shared_with: number;
  status: number;
  updated_at: string;
  user: UserDetailsInterface;
  user_product_id: number;
}

interface ProductState {
  products: ProductInterface[];
  product: ProductWithAdditivesState | null;
  count: number;
  currentPage: number;
  emailsProductSharedWith: string[];
  emailsProductAlreadySharedWith: ProductAlreadySharedWithEmails[];
}

export interface NewProductInterface {
  product_name: string;
  product_category_id: number;
  product_description: string;
  image1: File;
}

export interface UpdateProductInterface {
  product_name: string;
  product_category_id: number | string | undefined;
  product_description: string;
}

// Define the initial state using that type
const initialState: ProductState = {
  products: [] as ProductInterface[],
  product: null,
  count: 0,
  currentPage: 0,
  emailsProductSharedWith: [] as string[],
  emailsProductAlreadySharedWith: [] as ProductAlreadySharedWithEmails[]
}

interface ListProductsPayload {
  products: ProductInterface[];
  count?: number;
  currentPage?: number;
  hasSearched?: boolean;
}

export interface ProductIdPayload {
  id: number | string | undefined;
}

export interface DeleteProductImagesPayload {
  product_id: number | string | undefined;
  image_ids: number[];
}

export interface AddProductImagePayload extends ProductIdPayload  {
  imageParams: FormData
}

export interface ProductDefaultImagePayload  {
  image_id: number | undefined | string;
}

interface NewProductPayload {
  product: ProductWithAdditivesState | null;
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
    removeProduct: (state, action: PayloadAction<ProductIdPayload>) => {
      state.products = state.products.filter(obj => (action.payload.id !== obj.id));
      state.count = state.count - 1;
    },
    setProductData: (state, action: PayloadAction<NewProductPayload>) => {
      const { product } = action.payload;
      state.product = product;

    },
    addSharedProducts: (state, action: PayloadAction<any>) => {
      state.emailsProductSharedWith = [...state.emailsProductSharedWith, ...action.payload];
    },
    productAlreadySharedWithEmails: (state, action: PayloadAction<any>) => {
      state.emailsProductAlreadySharedWith = [...action.payload];
      state.emailsProductSharedWith = [...state.emailsProductSharedWith, ...action.payload.map((obj: any) => obj.user.email)];
    },
    revokeEmailProductAlreadyShared: (state, action: PayloadAction<any>) => {
      state.emailsProductAlreadySharedWith = state.emailsProductAlreadySharedWith.filter(obj => (action.payload !== obj.user.id));
    }
  },
});

const {
  ListProductsData,
  removeProduct,
  setProductData,
  addSharedProducts,
  productAlreadySharedWithEmails,
  revokeEmailProductAlreadyShared } = productSlice.actions;

export const createProduct = (params: FormData, callBack: (id: number) => void) => async (dispatch: AppDispatch) => {
  const response = await ProductService.createProduct(params);
  if(!response.status){
    dispatch(pushAlertMessage({type: 'error', message: response.message}));
  } else {
    dispatch(setProductData({ product: response.data }));
    dispatch(pushAlertMessage({ message: "product.created", type: "success" }));
    callBack(response.data.id);
    return(response.data);
  }
}

export const updateProduct = (id: number | string | undefined, params: UpdateProductInterface, callBack: VoidFunction) => async (dispatch: AppDispatch) => {
  const response = await ProductService.updateProduct(id, params);
  if(!response.status){
    dispatch(pushAlertMessage({type: 'error', message: response.message}));
  } else {
    dispatch(setProductData({ product: response.data }));
    dispatch(pushAlertMessage({ message: "product.updated", type: "success" }));
    callBack();
    return(response.data);
  }
}

export const getProduct = (id: number | string | undefined, callBack?: VoidFunction) => async (dispatch: AppDispatch) => {
  const response = await ProductService.getProduct(id);
  if(!response.status){
    dispatch(pushAlertMessage({type: 'error', message: response.message}));
    if(callBack){
      callBack();
    }
  } else {
    dispatch(setProductData({ product: response.data }));
    dispatch(SaveProductIngredientData(response.data?.product_additives))
  }
  return(response.data);
}

export const getProducts = (query: GetProductsPayload) => async (dispatch: AppDispatch) => {
  const response = await ProductService.getProducts(query);
  if(!response.status){
    dispatch(pushAlertMessage({type: 'error', message: response.message}));
  } else {
    dispatch(ListProductsData({ products: response.data.rows, count: response.data.count, currentPage: query.page, hasSearched: query.hasSearched }));
  }
}

export const deleteProduct = (payload: ProductIdPayload, callback?: VoidFunction) => async (dispatch: AppDispatch) => {
  const response: any = await ProductService.deleteProduct(payload);
  if (!response.status) {
    dispatch(pushAlertMessage({ type: 'error', message: response.errorMsg }));
  } else {
    dispatch(removeProduct(payload));
    if(callback){
      callback();
    }
    dispatch(pushAlertMessage({ message: "product.deleted", type: "success" }));
  }
}

export const deleteProductImage = (payload: DeleteProductImagesPayload, successMessage?: boolean, callback?: (response: any) => void) => async (dispatch: AppDispatch) => {
  const response: any = await ProductService.deleteProductImage(payload);
  if (!response.status) {
    dispatch(pushAlertMessage({ type: 'error', message: response.errorMsg }));
  } else if(successMessage){
    dispatch(pushAlertMessage({ type: 'success', message: response.successMsg }));
  }
  callback && callback(response);
}

export const addProductImages = (payload: AddProductImagePayload, successMessage?: boolean, callback?: (response: any) => void) => async (dispatch: AppDispatch) => {
  const response: any = await ProductService.addProductImages(payload);
  if (!response.status) {
    dispatch(pushAlertMessage({ type: 'error', message: response.errorMsg }));
  } else if(successMessage){
    dispatch(pushAlertMessage({ type: 'success', message: response.successMsg }));
  }
  callback && callback(response);
}

export const SetProductDefaultImage = (productId: number | string, params: ProductDefaultImagePayload, successMessage?: boolean, callback?: (response: any) => void) => async (dispatch: AppDispatch) => {
  const response: any = await ProductService.setProductDefaultImage(productId, params);
  if (!response.status) {
    dispatch(pushAlertMessage({ type: 'error', message: response.errorMsg }));
  } else if(successMessage){
    dispatch(pushAlertMessage({ type: 'success', message: response.successMsg }));
  }
  callback && callback(response);
}

export const createSharedProducts = (productId: number | string | undefined, emailsArray: string[], callback?: (response: any) => void) => async (dispatch: AppDispatch) => {
  const response: any = await ProductService.addSharedProduct(productId, emailsArray);
  if (!response.status) {
    dispatch(pushAlertMessage({ type: 'error', message: response.errorMsg }));
  } else {
    if (response.data.EmailSharedWith.length > 0) {
      dispatch(addSharedProducts(response.data.EmailSharedWith));
      if (response.status)
        dispatch(pushAlertMessage({ type: 'success', message: response.message }));
    }
  }
  callback && callback(response);
}

export const getEmailsListProductAlreadyShared = (productId: number | string | undefined, callback?: (response: any) => void) => async (dispatch: AppDispatch) => {
  const response: any = await ProductService.getListEmailsProductAlreadySharedWith(productId);
  if (!response.status) {
    dispatch(pushAlertMessage({ type: 'error', message: response.errorMsg }));
  } else {
    dispatch(productAlreadySharedWithEmails(response.data));
  }
  callback && callback(response);
}

export const revokeUserEmailProductAccess = (productId: number | string | undefined, userId: number, callback?: (response: any) => void) => async (dispatch: AppDispatch) => {
  const response: any = await ProductService.RevokeEmailProductAlreadySharedWith(productId, userId);
  if (!response.status) {
    dispatch(pushAlertMessage({ type: 'error', message: response.errorMsg }));
  } else {
    dispatch(revokeEmailProductAlreadyShared(userId));
    dispatch(pushAlertMessage({ type: 'success', message: response.successMsg }));
  }
  callback && callback(response);
}

export default productSlice.reducer;
