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
           console.log("action-payload",action.payload)
           state.data = action.payload || []
          }
    },
});

export const {
    addSupport,
} = supportSlice.actions;

export const addTicket =(data:any) =>
{
    console.log("data",data)
  async (dispatch: AppDispatch) => {
    const response: any = await supportService(
        data
    );
    console.log("response is here :-",response)
    if (!response.status) {
      dispatch(pushAlertMessage({ type: 'error', message: response.message }));
    } else {
      dispatch(addSupport(response.data));
    }}
};

export default supportSlice.reducer;