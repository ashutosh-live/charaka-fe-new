import { createSlice, PayloadAction } from '@reduxjs/toolkit';

import type { AppDispatch } from '../store';
// eslint-disable-next-line import/no-named-as-default

import { ChatUser, SendMessage, SERVICE_STATUS } from '../utils/types';

interface Chat {
  status: SERVICE_STATUS;
  errorMsg: string;
  successMsg: string;
  socket: any;
  error: boolean;
  msg: string;
  chatRoomList: ChatUser[];
  chatRoomUser: ChatUser;
  activeTabPropId: number;
  chatRoomDetails: any[];
  showChatBox: boolean;
  sendMessageData: SendMessage;
  onlineUsers: number[];
}
const initialState: Chat = {
  status: SERVICE_STATUS.IDLE,
  errorMsg: '',
  successMsg: '',
  socket: null,
  error: false,
  msg: '',
  chatRoomList: [],
  chatRoomUser: <ChatUser>{},
  activeTabPropId: 0,
  chatRoomDetails: <any[]>[],
  showChatBox: false,
  sendMessageData: <SendMessage>{},
  onlineUsers: <number[]>[],
};
export const chatSlice = createSlice({
  name: 'chat',
  initialState,
  reducers: {
    clearState: (state) => {
      state.errorMsg = '';
      state.successMsg = '';
      state.socket = null;
      state.error = false;
      state.msg = '';
      state.chatRoomList = [];
      state.chatRoomUser = <ChatUser>{};
      state.activeTabPropId = 0;
      state.chatRoomDetails = <any[]>[];
      state.showChatBox = false;
      state.sendMessageData = <SendMessage>{};
      state.onlineUsers = <number[]>[];
    },
    inProgress: (state) => {
      state.status = SERVICE_STATUS.INPROGRESS;
    },
    socketConnectionSuccessful: (state, action) => {
      state.status = SERVICE_STATUS.SUCCESS;
      state.socket = action.payload;
    },
    getChatRoomList: (state, action: PayloadAction<ChatUser[]>) => {
      state.status = SERVICE_STATUS.SUCCESS;
      state.chatRoomList = action.payload;
    },
    getActiveTabPropId: (state, action: PayloadAction<number>) => {
      state.status = SERVICE_STATUS.SUCCESS;
      state.activeTabPropId = action.payload;
    },
    getShowChatBox: (state, action: PayloadAction<boolean>) => {
      state.status = SERVICE_STATUS.SUCCESS;
      state.showChatBox = action.payload;
    },
    getChatRoomDetails: (state, action: PayloadAction<object[]>) => {
      state.status = SERVICE_STATUS.SUCCESS;
      state.chatRoomDetails = [...state.chatRoomDetails, ...action.payload];
    },
    setChatRoomUserSuccessful: (state, action: PayloadAction<any>) => {
      state.status = SERVICE_STATUS.SUCCESS;
      state.chatRoomUser = action.payload.data;
      console.log(state.chatRoomUser);
    },
    getSendMessageData: (state, action: PayloadAction<SendMessage>) => {
      state.status = SERVICE_STATUS.SUCCESS;
      state.sendMessageData = action.payload;
      console.log(state.sendMessageData);
    },
    getOnlineUsers: (state, action: PayloadAction<number[]>) => {
      state.status = SERVICE_STATUS.SUCCESS;
      state.onlineUsers = action.payload;
      console.log(state.onlineUsers);
    },
    getLatestMessage: (state, action: PayloadAction<any>) => {
      state.status = SERVICE_STATUS.SUCCESS;
      console.log('-->', state.activeTabPropId);
      console.log('-->', state.activeTabPropId === action.payload.userId);
      if (state.activeTabPropId === action.payload.userId) {
        state.chatRoomDetails.push(action.payload);
      }
    },
  },
});
export const {
  clearState,
  inProgress,
  socketConnectionSuccessful,
  getChatRoomList,
  getChatRoomDetails,
  setChatRoomUserSuccessful,
  getActiveTabPropId,
  getShowChatBox,
  getSendMessageData,
  getOnlineUsers,
  getLatestMessage,
} = chatSlice.actions;

export const connectSocket =
  (connectSocket: any) => async (dispatch: AppDispatch) => {
    //console.log(token);
    // const socket = io(`http://localhost:4000`, {
    //   transports: ['websocket'],
    //   query: { token: token },
    // });
    //console.log(socket);
    dispatch(socketConnectionSuccessful(connectSocket));
  };

export const setChatRoomList =
  (chatRoomList: ChatUser[]) => async (dispatch: AppDispatch) => {
    console.log('getChatRoomList action');
    dispatch(getChatRoomList(chatRoomList));
  };
export const setChatRoomUser =
  (userObj: any) => async (dispatch: AppDispatch) => {
    console.log('setChatRoomUser action', userObj);
    dispatch(setChatRoomUserSuccessful({ data: userObj }));
  };
export const setActiveTabPropId =
  (activeTabPropId: number) => async (dispatch: AppDispatch) => {
    console.log('setActiveTabPropId action', activeTabPropId);
    dispatch(getActiveTabPropId(activeTabPropId));
  };
export const setChatRoomDetails =
  (chatRoomDetails: any[]) => async (dispatch: AppDispatch) => {
    console.log('setChatRoomDetails action', chatRoomDetails);
    dispatch(getChatRoomDetails(chatRoomDetails));
  };
export const setShowChatBox =
  (showChatBox: boolean) => async (dispatch: AppDispatch) => {
    console.log('setShowChatBox action', showChatBox);
    dispatch(getShowChatBox(showChatBox));
  };
export const setSendMessageData =
  (sendMessageData: SendMessage) => async (dispatch: AppDispatch) => {
    console.log('setSendMessageData action', sendMessageData);
    dispatch(getSendMessageData(sendMessageData));
  };
export const setOnlineUsers =
  (onlineUsers: number[]) => async (dispatch: AppDispatch) => {
    console.log('setOnlineUsers action', onlineUsers);
    dispatch(getOnlineUsers(onlineUsers));
  };
export const setLatestMessage =
  (latestMessage: object) => async (dispatch: AppDispatch) => {
    dispatch(getLatestMessage(latestMessage));
  };

export default chatSlice.reducer;
