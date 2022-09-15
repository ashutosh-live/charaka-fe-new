import { createSlice, PayloadAction } from '@reduxjs/toolkit';

import type { AppDispatch } from '../store';
import { useCookies } from 'react-cookie';
// eslint-disable-next-line import/no-named-as-default
import io from 'socket.io-client';

import { ChatUserList, SERVICE_STATUS } from '../utils/types';

interface Chat {
  status: SERVICE_STATUS;
  errorMsg: string;
  successMsg: string;
  socket: any;
  error: boolean;
  msg: string;
  isOpen: boolean;
  userList: ChatUserList[];
  chatMessages: [];
  chatRoomList: ChatUserList[];
  isChatBoxOpen: boolean;
  data: any;
  chatRoomName: string;
  selectedUserId: [number];
  chatRoomDescription: string;
}
const initialState: Chat = {
  status: SERVICE_STATUS.IDLE,
  errorMsg: '',
  successMsg: '',
  socket: null,
  error: false,
  msg: '',
  isOpen: false,
  userList: [],
  chatMessages: [],
  chatRoomList: [],
  isChatBoxOpen: false,
  data: '',
  chatRoomName: '',
  selectedUserId: [0],
  chatRoomDescription: '',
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
      state.isOpen = false;
      state.userList = [];
      state.chatMessages = [];
      state.chatRoomList = [];
      state.isChatBoxOpen = false;
      state.data = '';
    },
    clearChatMessages: (state) => {
      state.chatMessages = [];
    },
    inProgress: (state) => {
      state.status = SERVICE_STATUS.INPROGRESS;
    },
    socketConnectionSuccessful: (state, action) => {
      state.status = SERVICE_STATUS.SUCCESS;
      state.socket = action.payload;
    },
    getMessageData: (state, action: PayloadAction<[]>) => {
      state.status = SERVICE_STATUS.SUCCESS;
      state.chatMessages = action.payload;
    },
    setUserList: (state, action: PayloadAction<ChatUserList[]>) => {
      state.status = SERVICE_STATUS.SUCCESS;
      state.userList = action.payload;
    },
    createChatRoomSuccessful: (state, action) => {
      state.status = SERVICE_STATUS.SUCCESS;
      state.chatRoomName = action.payload.chatRoomName;
      state.chatRoomDescription = action.payload.chatRoomDescription;
      state.selectedUserId = [action.payload.chatUserId];
      state.socket.emit('createChatRoom', {
        body: action.payload,
      });
    },
    setChatRoomList: (state, action: PayloadAction<ChatUserList[]>) => {
      state.status = SERVICE_STATUS.SUCCESS;
      state.chatRoomList = action.payload;
    },
    sendMessageSuccessful: (state, action: PayloadAction<object>) => {
      state.socket.emit('sendMessageToChatRoom', {
        body: action.payload,
      });
    },
    closeChatSuccessful: (state) => {
      state.status = SERVICE_STATUS.SUCCESS;
      state.isOpen = false;
    },
    openChatSuccessful: (state) => {
      state.status = SERVICE_STATUS.SUCCESS;
      state.isOpen = true;
    },
    closeChatRoomSuccessful: (state) => {
      state.status = SERVICE_STATUS.SUCCESS;
      state.isChatBoxOpen = false;
    },
    openChatRoomSuccessful: (state) => {
      state.status = SERVICE_STATUS.SUCCESS;
      state.isChatBoxOpen = true;
    },
    setChatRoomInfoSuccessful: (state, action: PayloadAction<any>) => {
      state.status = SERVICE_STATUS.SUCCESS;
      state.data = action.payload;
    },
    getChatRoomInfoSuccessful: (state, action: PayloadAction<any>) => {
      state.socket.emit('getChatRoomInfo', {
        chatRoomId: action.payload.chatRoomId,
      });
    },
  },
});
export const {
  clearState,
  inProgress,
  socketConnectionSuccessful,
  getMessageData,
  clearChatMessages,
  setUserList,
  createChatRoomSuccessful,
  setChatRoomList,
  sendMessageSuccessful,
  closeChatSuccessful,
  openChatSuccessful,
  closeChatRoomSuccessful,
  openChatRoomSuccessful,
  getChatRoomInfoSuccessful,
  setChatRoomInfoSuccessful,
} = chatSlice.actions;

export const connectSocket =
  (token: string) => async (dispatch: AppDispatch) => {
    //console.log(token);
    const socket = io(`http://localhost:4000`, {
      transports: ['websocket'],
      query: { token: token },
    });
    //console.log(socket);
    dispatch(socketConnectionSuccessful({ socket }));
  };

export const clearChatMsgsData = () => async (dispatch: AppDispatch) => {
  // console.log('clearChatMsgsData action called');
  dispatch(clearChatMessages());
};

export const createChatRoom =
  (
    chatRoomDescription: string,
    chatRoomName: string,
    selectedUserId: [number],
    chatRoomType: number
  ) =>
  async (dispatch: AppDispatch) => {
    dispatch(
      createChatRoomSuccessful({
        chatRoomDescription: chatRoomDescription,
        chatRoomName: chatRoomName,
        chatRoomType: chatRoomType,
        chatUserId: selectedUserId,
      })
    );
  };

export const getUserList =
  (userList: ChatUserList[]) => async (dispatch: AppDispatch) => {
    dispatch(setUserList(userList));
  };

export const getChatRoomList =
  (chatRoomList: ChatUserList[]) => async (dispatch: AppDispatch) => {
    console.log('getChatRoomList action', chatRoomList);
    dispatch(setChatRoomList(chatRoomList));
  };
export const sendMessage =
  (chatMsg: string, profilePic: string, chatRoomId: number) =>
  async (dispatch: AppDispatch) => {
    console.log(
      'sendMessage action',
      chatMsg + ' ' + profilePic + ' ' + chatRoomId
    );
    dispatch(
      sendMessageSuccessful({
        message: chatMsg,
        chatRoomId: chatRoomId,
        profilePic: profilePic,
      })
    );
  };
export const closeChat = () => async (dispatch: AppDispatch) => {
  dispatch(closeChatSuccessful());
};
export const openChat = () => async (dispatch: AppDispatch) => {
  dispatch(openChatSuccessful());
};

export const closeChatBox = () => async (dispatch: AppDispatch) => {
  dispatch(closeChatRoomSuccessful());
};
export const openChatBox = () => async (dispatch: AppDispatch) => {
  dispatch(openChatRoomSuccessful());
};

export const getChatRoomInfo =
  (response: any) => async (dispatch: AppDispatch) => {
    console.log('getChatRoomInfo action', response);
    const chatRoomId: number =
      response && response.data && response.data.chatRoomId
        ? response.data.chatRoomId
        : response;
    dispatch(getChatRoomInfoSuccessful({ chatRoomId: chatRoomId }));
  };
export const setChatRoomInfo =
  (response: any) => async (dispatch: AppDispatch) => {
    console.log('setChatRoomInfo action', response);
    dispatch(setChatRoomInfoSuccessful(response.data));
  };

// export const getMessage =
//   (chatMsg: {
//     isMultiple: boolean;
//     error: boolean;
//     data: [];
//     createdBy: number;
//     isSameUser: boolean;
//   }) =>
//   async (dispatch: AppDispatch) => {
//     if (!chatMsg.error) {
//       if (!chatMsg.isMultiple && useCookies(['token'])) {
//         const user = useCookies(['userInfo']);
//         const chatMesssage = chatMsg.data;
//         chatMsg.isSameUser = user.userId == chatMsg.createdBy ? true : false;
//         dispatch();
//       } else {
//         dispatch(getMessageData(chatMsg.data));
//       }
//     }
//   };

export default chatSlice.reducer;
