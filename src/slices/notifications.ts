import { createSlice, PayloadAction } from '@reduxjs/toolkit';

import type { AppDispatch } from '../store';

import * as NotificationServices from '../services/notifications';

import { pushAlertMessage } from './alerts';


// Define the initial state using that type
const initialState = {
    notificationList: []
};


export const notificationSlice = createSlice({
    name: 'notification',
    // `createSlice` will infer the state type from the `initialState` argument
    initialState,
    reducers: {
        setNotificationList: (
            state,
            action: PayloadAction<any>
        ) => {
            if (action.payload && action.payload.length > 0) {
                state.notificationList = action.payload
            }
            else {
                state.notificationList = []
            }
        },
        setAddNotificationList:(state,action:PayloadAction<any>)=>{
            state.notificationList = action.payload
        }
    },
});

export const {
    setNotificationList,
    setAddNotificationList
} = notificationSlice.actions;

export const getNotificationList = () => async (dispatch: AppDispatch) => {
    const response = await NotificationServices.GetNotificationListById();
    if (!response.status) {
        dispatch(pushAlertMessage({ type: 'error', message: response.message }));
    } else {
        dispatch(setNotificationList(response.data))
    }

};

export const addNotification = (notificationText:any,teamMemebersIds:number[]) => async (dispatch: AppDispatch) => {
    const response = await NotificationServices.addNotification(notificationText,teamMemebersIds);
    if (!response.status) {
        dispatch(pushAlertMessage({ type: 'error', message: response.message }));
    } else {

        dispatch(setAddNotificationList(response.data))
    }

};

export const updateNotification = (notification_ids:number[],status:number) => async (dispatch: AppDispatch) => {
    const response = await NotificationServices.NotificationUpdate(notification_ids,status);
    if (!response.status) {
        dispatch(pushAlertMessage({ type: 'error', message: response.message }));
    } else {
        // dispatch(setNotificationList(response.data))
    }

};


export default notificationSlice.reducer;