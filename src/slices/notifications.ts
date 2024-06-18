import { createSlice, PayloadAction } from '@reduxjs/toolkit';

import type { AppDispatch } from '../store';

import * as NotificationServices from '../services/notifications';

import { pushAlertMessage } from './alerts';

export interface INotificationListInterface {
    created_at : string;
    created_by: number;
    id: number;
    notification_text: string;
    status: number;
    updated_at: string;
    updated_by: number;
    user_id: number;
    comment: string;
}

export interface IntitalStateInterface {
    notificationList: INotificationListInterface[];
    unreadListData: INotificationListInterface[];
    readListData: INotificationListInterface[];
}


// Define the initial state using that type
const initialState: IntitalStateInterface = {
    notificationList: [] as INotificationListInterface[],
    unreadListData: [] as INotificationListInterface[],
    readListData: [] as INotificationListInterface[]
};


export const notificationSlice = createSlice({
    name: 'notification',
    // `createSlice` will infer the state type from the `initialState` argument
    initialState,
    reducers: {
        setNotificationList: (
            state,
            action: PayloadAction<INotificationListInterface[]>
        ) => {
            if (action.payload && action.payload.length > 0) {
                state.notificationList = action.payload
                state.unreadListData = action.payload.filter(({status}) => status === 1);
                state.readListData = action.payload.filter(({status}) => status === 0);
            }
            else {
                state.notificationList = [];
                state.unreadListData = [];
                state.readListData = [];
            }
        }
    },
});

export const {
    setNotificationList
} = notificationSlice.actions;

export const getNotificationList = () => async (dispatch: AppDispatch) => {
    const response = await NotificationServices.GetNotificationListById();
    if (!response.status) {
        dispatch(pushAlertMessage({ type: 'error', message: response.message }));
    } else {
        dispatch(setNotificationList(response.data))
    }

};

export const addNotification = (notificationText:any,notificationComment:string, teamMemebersIds:number[]) => async (dispatch: AppDispatch) => {
    const response = await NotificationServices.addNotification(notificationText,notificationComment,teamMemebersIds);
    if (!response.status) {
        dispatch(pushAlertMessage({ type: 'error', message: response.message }));
    } else {

        dispatch(setNotificationList(response.data))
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