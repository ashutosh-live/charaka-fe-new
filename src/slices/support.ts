import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import { AppDispatch } from '../store';
import supportService from '../services/support'
import { pushAlertMessage } from './alerts';

interface supportStateInterface {
    data: any;
  }

const initialState: supportStateInterface = {
   data:[],
  };

export const supportSlice = createSlice({
    name: 'support',
    initialState,
    reducers: {
        addSupport: (
            state,
            action: PayloadAction<supportStateInterface>
          ) => {
           state.data = action.payload || []
          }
    },
});

export const {
    addSupport,
} = supportSlice.actions;

export const addTicket =(data:any) =>
{
    console.log("data is here",data)
  async (dispatch: AppDispatch) => {
    const { status, ...response} : any = await supportService(
        data
    );
    if (!response.status) {
      dispatch(pushAlertMessage({ type: 'error', message: response.message }));
    } else {
       dispatch(addSupport(response.data));
    }}
};

export default supportSlice.reducer;