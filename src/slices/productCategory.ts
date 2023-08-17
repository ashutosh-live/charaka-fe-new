import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import type { AppDispatch } from '../store';
import { pushAlertMessage } from '.';
import * as ProductService from '../services/products';

export interface ProductCategoryInterface {
  id: number;
  name: string;
  status?: number;
  created_at?: string | null;
  created_by?: string | null;
  updated_at?: string | null;
  updated_by?: string | null;
}

interface ProductCategoryState {
  data: ProductCategoryInterface[];
}

// Define the initial state using that type
const initialState: ProductCategoryState = {
  data: [],
};

export const productCategorySlice = createSlice({
  name: 'productCategory',
  initialState,
  reducers: {
    saveProductCategoryData: (
      state,
      action: PayloadAction<ProductCategoryInterface[]>
    ) => {
      state.data = action.payload;
    },
  },
});

const { saveProductCategoryData } = productCategorySlice.actions;

export const getProductCategories = () => async (dispatch: AppDispatch) => {
  const response = await ProductService.getProductCategories();
  if (!response.status) {
    dispatch(pushAlertMessage({ type: 'error', message: response.message }));
  } else {
    dispatch(saveProductCategoryData(response.data));
  }
};

export default productCategorySlice.reducer;
