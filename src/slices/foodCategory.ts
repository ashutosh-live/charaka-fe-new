import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import type { AppDispatch } from '../store';
import { pushAlertMessage } from '.';
import * as ProductService from '../services/products';

export interface FoodCategoryInterface {
  id: number;
  name: string;
  status: number;
  created_at: string | null;
  created_by: string | null;
  updated_at: string | null;
  updated_by: string | null;
}

interface FoodCategoryState {
  data: FoodCategoryInterface[];
}

// Define the initial state using that type
const initialState: FoodCategoryState = {
  data: [],
};

export const foodCategorySlice = createSlice({
  name: 'foodCategory',
  initialState,
  reducers: {
    saveFoodCategoryData: (
      state,
      action: PayloadAction<FoodCategoryInterface[]>
    ) => {
      state.data = action.payload;
    },
  },
});

const { saveFoodCategoryData } = foodCategorySlice.actions;

export const getFoodCategories = () => async (dispatch: AppDispatch) => {
  const response = await ProductService.getFoodCategories();
  if (!response.status) {
    dispatch(pushAlertMessage({ type: 'error', message: response.message }));
  } else {
    dispatch(saveFoodCategoryData(response.data));
  }
};

export default foodCategorySlice.reducer;
