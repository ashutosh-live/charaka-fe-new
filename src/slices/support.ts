import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import { AppDispatch } from '../store';
import * as Support from '../services/support';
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
          },
        addComment: (
          state,
          action: PayloadAction<supportStateInterface>
          ) => {
          state.data = action.payload || []
        },
        listTickets: (
            state,
            action: PayloadAction<supportStateInterface>
            ) => {
            state.data = action.payload || []
            },  
    },
});

export const {
    addSupport,
    addComment,
} = supportSlice.actions;

export const addTicket =(data:any) =>
{
    console.log("data in slice :-",data)
  async (dispatch: AppDispatch) => {
    const { status, ...response} : any = await Support.supportService(
        data
    );
    if (!response.status) {
      dispatch(pushAlertMessage({ type: 'error', message: response.message }));
    } else {
       dispatch(addSupport(response.data));
    }}
};

export const addComments =(data:string) =>
{
    console.log("data in slice :-",data)
  async (dispatch: AppDispatch) => {
    const { status, ...response} : any = await Support.AddComments(
        data
    );
    if (!response.status) {
      dispatch(pushAlertMessage({ type: 'error', message: response.message }));
    } else {
       dispatch(addComment(response.data));
    }}
};

export const listTickets =(data:any) =>
{
  async (dispatch: AppDispatch) => {
    const { status, ...response} : any = await Support.AddComments(
        data
    );
    if (!response.status) {
      dispatch(pushAlertMessage({ type: 'error', message: response.message }));
    } else {
       dispatch(addComment(response.data));
    }}
};

export default supportSlice.reducer;