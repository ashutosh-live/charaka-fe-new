import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import type { AppDispatch } from '../store';
import { pushAlertMessage } from '.';
import * as ProductService from '../services/products';

export interface ProductVersionInterface {
  id: number;
  name: string;
  status: number;
  created_at: string | null;
  created_by: string | null;
  updated_at: string | null;
  updated_by: string | null;
}

interface ProductVersionState {
  data: ProductVersionInterface[];
}

// Define the initial state using that type
const initialState:any = {
  data: [],
};

export const productVersionSlice = createSlice({
  name: 'productVersion',
  initialState,
  reducers: {
    saveProductVersionData: (
      state,
      action: any
    ) => {
      state.data = action.payload;
    },
  },
});

const { saveProductVersionData } = productVersionSlice.actions;

export const getProductVersion = () => async (dispatch: AppDispatch) => {
  const response = await ProductService.getProductVersion();
  if (!response.status) {
    dispatch(pushAlertMessage({ type: 'error', message: response.message }));
  } else {
    dispatch(saveProductVersionData(response.data));
  }
};

export default productVersionSlice.reducer;
