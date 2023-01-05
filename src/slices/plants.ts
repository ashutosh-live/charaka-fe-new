import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import type { AppDispatch } from '../store';
import { pushAlertMessage } from './alerts';
import * as PlantService from '../services/plants';
import { PlantImageInterface } from './searchReplacement';

export interface PlantInterface {
  id: number;
  name: string;
  status: number;
  created_at: null | string;
  created_by: null | string;
  updated_at: null | string;
  updated_by: null | string;
  scientific_name: string;
  family: string;
  edible_use: string;
  edible_parts: string;
  remarks: string;
  comment: null;
  source_database: null;
  plantsImages: PlantImageInterface[];
}

interface PlantDataInterface {
  rows: PlantInterface[];
  count: number;
  currentPage: number;
}

interface PlantState {
  data: PlantDataInterface;
}

const PlantDataDefaultState: PlantDataInterface = {
  rows: [],
  count: 0,
  currentPage: 0,
};

interface ListPlantsPayload {
  rows: PlantInterface[];
  count?: number;
  currentPage?: number;
  hasSearched?: boolean;
}

interface PlantsPayload {
  limit?: number;
  page?: number;
  keyword?: string;
  hasSearched?: boolean;
}

// Define the initial state using that type
const initialState: PlantState = {
  data: PlantDataDefaultState,
};

export const plantSlice = createSlice({
  name: 'animation',
  // `createSlice` will infer the state type from the `initialState` argument
  initialState,
  reducers: {
    setPlantListData: (state, action: PayloadAction<ListPlantsPayload>) => {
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

const { setPlantListData } = plantSlice.actions;

export const getPlants =
  (query: PlantsPayload) => async (dispatch: AppDispatch) => {
    const response = await PlantService.getPlantData(query);
    if (!response.status) {
      dispatch(pushAlertMessage({ type: 'error', message: response.message }));
    } else {
      dispatch(
        setPlantListData({
          rows: response.data.rows,
          count: response.data.count,
          currentPage: query.page,
          hasSearched: query.hasSearched,
        })
      );
    }
  };

export default plantSlice.reducer;
