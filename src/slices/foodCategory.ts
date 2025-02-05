import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import type { AppDispatch } from '../store';
import { pushAlertMessage } from '.';
import * as ProductService from '../services/products';
import * as PlantService from '../services/plants';


export interface FoodCategoryInterface {
  id: number;
  name: string;
  status: number;
  created_at: string | null;
  created_by: string | null;
  updated_at: string | null;
  updated_by: string | null;
}

export interface FormListInterface {
  label: string; 
  value: number;

}
interface FoodCategoryState {
  data: FoodCategoryInterface[];
  formList: FormListInterface[];
}

// Define the initial state using that type
const initialState: FoodCategoryState = {
  data: [],
  formList: [],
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
    saveFormListData: (
      state,
      action: PayloadAction<FormListInterface[]>
    ) => {
      state.formList = action.payload;
    },
  },
});

const { saveFoodCategoryData,saveFormListData } = foodCategorySlice.actions;

export const getFoodCategories = () => async (dispatch: AppDispatch) => {
  const response = await ProductService.getFoodCategories();
  if (!response.status) {
    dispatch(pushAlertMessage({ type: 'error', message: response.message }));
  } else {
    dispatch(saveFoodCategoryData(response.data));
  }
};
export const getFormList = () => async (dispatch: AppDispatch) => {
  const response = await PlantService.getFormList();
  if (!response.status) {
    dispatch(pushAlertMessage({ type: 'error', message: response.message }));
  } else {
    dispatch(saveFormListData(response.data));
  }
};
export default foodCategorySlice.reducer;
