import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import type { AppDispatch } from '../store';
import { pushAlertMessage } from './alerts';
import * as AdditiveService from '../services/additives';

export interface AdditiveInterface {
  id: number;
  name: string;
  enumber: null | string;
  max_level: null | string;
  status: number;
  created_at: null | string;
  created_by: null | string;
  updated_at: null | string;
  updated_by: null | string;
  comments: string | null;
  food_category_id: number;
  functionality_id: number;
  prior_research_ids: any;
  product_category_id: number;
  public_id: string;
  remarks: any;
  food_category: FoodCategoryInterface;
  foodCategory: FoodCategoryInterface | null;
  is_ultraprocessed: boolean;
  is_animal_based: boolean;
  utraprocessed_reason:string | null;
}

interface FoodCategoryInterface {
  description: null | string;
  id: number;
  name: string;
  status: number;
}
interface AdditiveDataInterface {
  rows: AdditiveInterface[];
  count: number;
  currentPage: number;
}

interface AdditiveState {
  data: AdditiveDataInterface;
}

const AdditiveDataDefaultState: AdditiveDataInterface = {
  rows: [],
  count: 0,
  currentPage: 0,
};

interface ListAdditivesPayload {
  rows: AdditiveInterface[];
  count?: number;
  currentPage?: number;
  hasSearched?: boolean;
}

interface AdditivesPayload {
  limit?: number;
  page?: number;
  keyword?: string;
  hasSearched?: boolean;
}

// Define the initial state using that type
const initialState: AdditiveState = {
  data: AdditiveDataDefaultState,
};

export const additiveSlice = createSlice({
  name: 'animation',
  // `createSlice` will infer the state type from the `initialState` argument
  initialState,
  reducers: {
    setAdditiveListData: (
      state,
      action: PayloadAction<ListAdditivesPayload>
    ) => {
      state.data = AddNewListData(state.data, action.payload);
    },
  },
});
const AddNewListData = (data: any, payload: any) => {
  let newData = data.rows,
    count = payload.count ?? 0,
    currentPage = payload.currentPage ?? 0;
  if (payload.hasSearched) {
    newData = payload.rows || [];
  } else {
    newData = !(payload.rows.length < count)
      ? payload.rows
      : [...newData, ...payload.rows];
  }
  return {
    ...data,
    count: count ?? 0,
    rows: newData,
    currentPage: currentPage,
  };
};

const { setAdditiveListData } = additiveSlice.actions;

export const getAdditives =
  (query: AdditivesPayload) => async (dispatch: AppDispatch) => {
    const response = await AdditiveService.getAdditiveData(query);
    if (!response.status) {
      dispatch(pushAlertMessage({ type: 'error', message: response.message }));
    } else {
      dispatch(
        setAdditiveListData({
          rows: response.data.rows,
          count: response.data.count,
          currentPage: query.page,
          hasSearched: query.hasSearched,
        })
      );
    }
  };

export default additiveSlice.reducer;
