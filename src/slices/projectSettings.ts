import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import type { AppDispatch } from '../store';
import {
  pushAlertMessage,
} from '.';
import * as ProjectSettingsService from '../services/projectSettings';

export interface CharakaSettingsPayload {
    id: number;
    flag_name: string;
    flag_value: number;
    app_name: string;
    comments: string;
    created_at: string;
    updated_at: string;
    created_by: string | number | null;
    updated_by: string | number | null;
}

interface InitialState {
  projectSettings: CharakaSettingsPayload[];
}

// Define the initial state using that type
const initialState: InitialState = {
  projectSettings: [],
};

export interface projectSettingsParams {
    appName: string;
}  

export const projectSettingsSlice = createSlice({
  name: 'projectSettings',
  initialState,
  reducers: {
    setProjectSettings: (state, action: PayloadAction<CharakaSettingsPayload[]>) => {
        state.projectSettings = action.payload;
    },
  },
});

const {
    setProjectSettings
} = projectSettingsSlice.actions;

export const getProjectSettings =
  (params: projectSettingsParams, callBack?: VoidFunction) =>
  async (dispatch: AppDispatch) => {
    const { status, ...response } = await ProjectSettingsService.charakaSettings(params);
    if (!status) {
      dispatch(
        pushAlertMessage({
          type: 'error',
          message: response.message,
          skip: response.errors?.length > 0,
        })
      );
      if (callBack) {
        callBack();
      }
    } else {
      dispatch(setProjectSettings(response.data));
    }
  };

export default projectSettingsSlice.reducer;
