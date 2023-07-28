import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import type { AppDispatch } from '../store';
// eslint-disable-next-line import/no-named-as-default

import { ChatUser, SendMessage, SERVICE_STATUS } from '../utils/types';
import { io } from 'socket.io-client';

interface Chat {
  status: SERVICE_STATUS;
  errorMsg: string;
  successMsg: string;
  socket: any;
  error: boolean;
  msg: string;
  chatRoomList: ChatUser[];
  chatRoomUser: ChatUser;
  activeTabPropId: string;
  chatRoomDetails: any[];
  showChatBox: boolean;
  sendMessageData: SendMessage;
  onlineUsers: number[];
  lastPrimaryKey: string;
  sendAttachments: object[];
  sendMessageStatus: SERVICE_STATUS;
  notificationCount: number;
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
  activeTabPropId: '',
  chatRoomDetails: <any[]>[],
  showChatBox: false,
  sendMessageData: <SendMessage>{},
  onlineUsers: <number[]>[],
  lastPrimaryKey: '',
  sendAttachments: <object[]>[],
  sendMessageStatus: SERVICE_STATUS.IDLE,
  notificationCount: 0,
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
      state.activeTabPropId = '';
      state.chatRoomDetails = <any[]>[];
      state.showChatBox = false;
      state.sendMessageData = <SendMessage>{};
      state.onlineUsers = <number[]>[];
      state.lastPrimaryKey = '';
      state.sendAttachments = <object[]>[];
    },
    clearStateAfterClose: (state) => {
      state.errorMsg = '';
      state.successMsg = '';
      state.error = false;
      state.msg = '';
      state.chatRoomList = [];
      state.chatRoomUser = <ChatUser>{};
      state.activeTabPropId = '';
      state.chatRoomDetails = <any[]>[];
      state.showChatBox = false;
      state.sendMessageData = <SendMessage>{};
      state.onlineUsers = <number[]>[];
      state.lastPrimaryKey = '';
      state.sendAttachments = <object[]>[];
    },
    clearActiveChat: (state) => {
      state.errorMsg = '';
      state.successMsg = '';
      state.error = false;
      state.msg = '';
      state.chatRoomUser = <ChatUser>{};
      state.activeTabPropId = '';
      state.chatRoomDetails = <any[]>[];
      state.showChatBox = false;
      state.sendMessageData = <SendMessage>{};
      state.lastPrimaryKey = '';
      state.sendAttachments = <object[]>[];
    },
    inProgress: (state) => {
      state.status = SERVICE_STATUS.INPROGRESS;
    },
    sendMessageStatusInProgress: (state) => {
      state.sendMessageStatus = SERVICE_STATUS.INPROGRESS;
    },
    sendMessageStatusSuccess: (state) => {
      state.sendMessageStatus = SERVICE_STATUS.SUCCESS;
    },
    getSocketConnection: (state, action: PayloadAction<any>) => {
      state.status = SERVICE_STATUS.SUCCESS;
      state.socket = action.payload;
    },
    getChatRoomList: (state, action: PayloadAction<ChatUser[]>) => {
      state.status = SERVICE_STATUS.SUCCESS;
      state.chatRoomList = action.payload;
      let totalCount = 0;
      const updatedChatRoomList = state.chatRoomList.map((obj) => {
        // 👇️ if id equals 2, update country property
        if (obj.userId.toString() === state.activeTabPropId) {
          // state.socket.emit('updateUnreadCount', {
          //   chatRoomId: obj.chatRoomId,
          //   userId: obj.userId,
          // });
          state.notificationCount = state.notificationCount - obj.unreadCount;
          return {
            ...obj,
            unreadCount: 0,
          };
        }
        return obj;
      });
      console.log('*****', updatedChatRoomList);
      updatedChatRoomList.map((obj) => {
        totalCount = totalCount + obj.unreadCount;
      });
      state.notificationCount = totalCount;
      console.log('--> in getChatRoomList', totalCount);
      state.chatRoomList = updatedChatRoomList;
    },
    getActiveTabPropId: (state, action: PayloadAction<string>) => {
      state.status = SERVICE_STATUS.SUCCESS;
      state.activeTabPropId = action.payload;
    },
    getShowChatBox: (state, action: PayloadAction<boolean>) => {
      state.status = SERVICE_STATUS.SUCCESS;
      state.showChatBox = action.payload;
    },
    getChatRoomDetails: (state, action: PayloadAction<any>) => {
      state.status = SERVICE_STATUS.SUCCESS;
      // state.chatRoomDetails = [
      //   ...state.chatRoomDetails,
      //   ...action.payload.chatRoomDetails,
      // ];
      state.chatRoomDetails = action.payload.chatRoomDetails;
      let totalCount = 0;
      if (action.payload.messageData) {
        //commented for the mohit code
        // state.socket.emit('updateUnreadCount', {
        //   chatRoomId: action.payload.messageData.chatRoomId,
        // });
        //set latest message, unread count and latest time in chatRoomList
        const updatedChatRoomList = state.chatRoomList.map((obj) => {
          //console.log('---->', obj.userId.toString(), state.activeTabPropId);
          // 👇️ if id equals 2, update country property
          if (obj.userId.toString() == state.activeTabPropId) {
            console.log('****>', obj.userId.toString(), state.activeTabPropId);
            state.notificationCount = state.notificationCount - obj.unreadCount;
            return {
              ...obj,
              unreadCount: 0,
            };
          }
          totalCount = totalCount + obj.unreadCount;
          return obj;
        });
        state.notificationCount = totalCount;
        state.chatRoomList = updatedChatRoomList;
      }
    },
    setChatRoomUserSuccessful: (state, action: PayloadAction<any>) => {
      state.status = SERVICE_STATUS.SUCCESS;
      state.chatRoomUser = action.payload.data;
      ///console.log(state.chatRoomUser);
    },
    getChatRoomUserId: (state, action: PayloadAction<number>) => {
      state.status = SERVICE_STATUS.SUCCESS;
      state.chatRoomUser.chatRoomId = action.payload;
      //console.log(state.chatRoomUser.chatRoomId);
    },
    getSendMessageData: (state, action: PayloadAction<SendMessage>) => {
      state.status = SERVICE_STATUS.SUCCESS;
      state.sendMessageData = action.payload;
    },
    getOnlineUsers: (state, action: PayloadAction<number[]>) => {
      state.status = SERVICE_STATUS.SUCCESS;
      state.onlineUsers = action.payload;
    },
    getLatestMessage: (state, action: PayloadAction<any>) => {
      state.status = SERVICE_STATUS.SUCCESS;
      const activeGrpIds = state.activeTabPropId.split(',');
      if (
        activeGrpIds.includes(action.payload.userId.toString()) &&
        state.chatRoomUser.chatRoomId == action.payload.chatRoomId &&
        state.lastPrimaryKey != action.payload.chat_pk
      ) {
        state.chatRoomDetails.push(action.payload);
        state.lastPrimaryKey = action.payload.chat_pk;
      }
      state.socket.emit('getChatRoomList');
    },
    createChatGrp: (state, action: PayloadAction<object[]>) => {
      state.socket.emit('createNewGroup', action.payload);
    },
    getChatGroupInChatList: (state, action: PayloadAction<any>) => {
      state.chatRoomList = [action.payload, ...state.chatRoomList];
      state.activeTabPropId = action.payload.userId.toString();
      state.chatRoomUser = action.payload;
      state.sendMessageData.chatRoomId = action.payload.chatRoomId;
      state.sendMessageData.recieverId = action.payload.userId;
      state.chatRoomDetails = [];
    },
    getUserInChatGroup: (state, action: PayloadAction<any>) => {
      if (
        action.payload.data.length > 0 &&
        state.chatRoomUser.chatRoomId == action.payload.chatRoomId
      ) {
        action.payload.data.forEach((resp: any) => {
          state.chatRoomUser.userId =
            state.chatRoomUser.userId + ',' + resp.userId;
          state.chatRoomUser.chatGroupUser.push(resp);
        });
        state.activeTabPropId = state.chatRoomUser.userId.toString();
      } else {
        state.socket
          .emit('getChatRoomList')
          .on('getChatRoomList', (response: any) => {
            setChatRoomList(response.data);
          });
      }
    },
    getChatRoomGroupUsers: (state, action: PayloadAction<any>) => {
      if (state.chatRoomUser.chatRoomId == action.payload.chatRoomId) {
        state.chatRoomUser.chatGroupUser =
          state.chatRoomUser.chatGroupUser.filter(
            (a) => a.userId !== action.payload.userId
          );
        let userIds = state.chatRoomUser.userId.toString().split(',');
        userIds = userIds.filter((id) => id != action.payload.userId);
        state.chatRoomUser.userId = userIds.join(',');
        state.activeTabPropId = userIds.join(',');
        state.sendMessageData.recieverId = state.chatRoomUser.userId;
      }
    },
    getChatRoomName: (state, action: PayloadAction<any>) => {
      state.chatRoomUser.chatRoomName = action.payload.chatRoomName;
      const index = state.chatRoomList.findIndex(
        (a) => a.chatRoomId == action.payload.chatRoomId
      );
      //console.log(index);
      if (index > -1) {
        state.chatRoomList[index].chatRoomName = action.payload.chatRoomName;
      }
    },
    getNewGroupOnReciver: (state, action: PayloadAction<any>) => {
      state.chatRoomList = [action.payload, ...state.chatRoomList];
      //console.log(state.chatRoomList);
    },
    getRemoveUserFromChatRoomList: (state, action: PayloadAction<any>) => {
      state.chatRoomList = state.chatRoomList.filter(
        (a) => a.chatRoomId !== action.payload
      );
      if (state.chatRoomUser.chatRoomId == action.payload) {
        state.activeTabPropId = '';
        state.chatRoomUser = <ChatUser>{};
        state.showChatBox = false;
      }
    },
    getSendAttachments: (state, action: PayloadAction<object[]>) => {
      state.sendAttachments = action.payload;
    },
    getChatRoomIcon: (state, action: PayloadAction<any>) => {
      state.chatRoomUser.chatRoomPic = action.payload.changeGroupImage;
      const index = state.chatRoomList.findIndex(
        (a) => a.chatRoomId == action.payload.chatRoomIcon.chatRoomId
      );
      console.log(index);
      if (index > -1) {
        state.chatRoomList[index].chatRoomPic = action.payload.changeGroupImage;
      }
    },
  },
});
export const {
  clearState,
  inProgress,
  sendMessageStatusInProgress,
  sendMessageStatusSuccess,
  clearActiveChat,
  clearStateAfterClose,
  getSocketConnection,
  getChatRoomList,
  getChatRoomDetails,
  setChatRoomUserSuccessful,
  getActiveTabPropId,
  getShowChatBox,
  getSendMessageData,
  getOnlineUsers,
  getLatestMessage,
  createChatGrp,
  getChatGroupInChatList,
  getUserInChatGroup,
  getChatRoomUserId,
  getChatRoomGroupUsers,
  getChatRoomName,
  getNewGroupOnReciver,
  getRemoveUserFromChatRoomList,
  getSendAttachments,
  getChatRoomIcon,
} = chatSlice.actions;

export const connectSocket =
  (token: string) => async (dispatch: AppDispatch) => {
    const socket = io(`http://localhost:4000`, {
      transports: ['websocket'],
      query: { token: token },
    });
    dispatch(getSocketConnection(socket));
  };

export const setSocketConnection =
  (socket: any) => async (dispatch: AppDispatch) => {
    dispatch(getSocketConnection(socket));
  };
export const closeSocketConnection = () => async (dispatch: AppDispatch) => {
  dispatch(clearStateAfterClose());
};
export const clearActiveChatRoom = () => async (dispatch: AppDispatch) => {
  console.log('i am here');
  dispatch(clearActiveChat());
};
export const setChatRoomList =
  (chatRoomList: ChatUser[]) => async (dispatch: AppDispatch) => {
    dispatch(getChatRoomList(chatRoomList));
  };
export const setChatRoomUser =
  (userObj: any) => async (dispatch: AppDispatch) => {
    dispatch(setChatRoomUserSuccessful({ data: userObj }));
  };

export const setChatRoomUserId =
  (chatRoomId: number) => async (dispatch: AppDispatch) => {
    dispatch(getChatRoomUserId(chatRoomId));
  };

export const setActiveTabPropId =
  (activeTabPropId: string) => async (dispatch: AppDispatch) => {
    dispatch(getActiveTabPropId(activeTabPropId));
  };
export const setChatRoomDetails =
  (chatRoomDetails: any[], messageData: SendMessage) =>
  async (dispatch: AppDispatch) => {
    dispatch(
      getChatRoomDetails({
        chatRoomDetails: chatRoomDetails,
        messageData: messageData,
      })
    );
  };
export const setShowChatBox =
  (showChatBox: boolean) => async (dispatch: AppDispatch) => {
    dispatch(getShowChatBox(showChatBox));
  };
export const setSendMessageData =
  (sendMessageData: SendMessage) => async (dispatch: AppDispatch) => {
    console.log('setSendMessageData action', sendMessageData);
    dispatch(getSendMessageData(sendMessageData));
  };
export const setOnlineUsers =
  (onlineUsers: number[]) => async (dispatch: AppDispatch) => {
    dispatch(getOnlineUsers(onlineUsers));
  };
export const setLatestMessage =
  (latestMessage: object) => async (dispatch: AppDispatch) => {
    dispatch(getLatestMessage(latestMessage));
  };

export const createChatGroup =
  (socket: any, groupChatUsers: object[]) => async () => {
    socket.emit('createNewGroup', groupChatUsers);
  };

export const addUserInGroup =
  (socket: any, groupChatUsers: object[], chatRoomId: number) => async () => {
    socket.emit('addUserInChatGroup', {
      data: groupChatUsers,
      chatRoomId: chatRoomId,
    });
  };

export const setChatGroupInChatList =
  (groupChat: ChatUser) => async (dispatch: AppDispatch) => {
    dispatch(getChatGroupInChatList(groupChat));
  };
export const addUserInChatGroup =
  (response: any) => async (dispatch: AppDispatch) => {
    dispatch(getUserInChatGroup(response));
  };
export const setChatRoomGroupUsers =
  (chatRoomUser: any) => async (dispatch: AppDispatch) => {
    dispatch(getChatRoomGroupUsers(chatRoomUser));
  };
export const setChatRoomNameForGroup =
  (response: string) => async (dispatch: AppDispatch) => {
    dispatch(getChatRoomName(response));
  };
export const setNewGroupOnReciver =
  (response: any) => async (dispatch: AppDispatch) => {
    dispatch(getNewGroupOnReciver(response));
  };
export const setRemoveUserFromChatRoomList =
  (chatRoomId: any) => async (dispatch: AppDispatch) => {
    dispatch(getRemoveUserFromChatRoomList(chatRoomId));
  };
export const sendMessageToChatRoom =
  (
    socket: any,
    sendMessageData: SendMessage,
    chatRoomDetails: any[],
    callback: VoidFunction
  ) =>
  async (dispatch: AppDispatch) => {
    dispatch(sendMessageStatusInProgress());
    socket &&
      socket
        .emit('sendMessageToChatRoom', sendMessageData)
        .once('sendMessageToSender', (response: any) => {
          if (!response.error) {
            dispatch(sendMessageStatusSuccess());
            response.data.chatRoomId &&
              dispatch(setChatRoomUserId(response.data.chatRoomId));
            dispatch(setLatestMessage(response.data));
            dispatch(
              getChatRoomDetails({
                chatRoomDetails: [...chatRoomDetails, response.data],
                messageData: response.messageData,
              })
            );
            dispatch(
              getSendMessageData({
                ...sendMessageData,
                ['message']: '',
                ['chatRoomFiles']: [],
                ['chatRoomId']: response.data.chatRoomId,
              })
            );
          }
          callback && callback();
        })
        .emit('getChatRoomList');
  };
export const setActiveChatRoomUser =
  (
    socket: any,
    userObj: ChatUser,
    sendMessageData: SendMessage,
    callback: VoidFunction
  ) =>
  async (dispatch: AppDispatch) => {
    socket &&
      socket.emit('getMessageByChatRoomId', {
        chatRoomId: userObj.chatRoomId,
      });
    dispatch(getSendMessageData({}));
    dispatch(getShowChatBox(true));
    dispatch(setChatRoomUserSuccessful({ data: userObj }));
    dispatch(getActiveTabPropId(userObj.userId.toString()));
    dispatch(
      getSendMessageData({
        ...sendMessageData,
        ['chatRoomId']: userObj.chatRoomId,
        ['recieverId']: userObj.userId,
        ['chatRoomFiles']: [],
        ['message']: '',
      })
    );
    dispatch(getSendAttachments([]));
    if (userObj.chatRoomId && userObj.chatRoomId > 0) {
      socket.emit('joinRoom', { chatRoomId: userObj.chatRoomId });
    }
    callback && callback();
  };
export const setSendAttachments =
  (sendAttachments: object[]) => async (dispatch: AppDispatch) => {
    dispatch(getSendAttachments(sendAttachments));
  };

export const saveChatRoomIcon =
  (socket: any, chatRoomIcon: any) => async () => {
    socket && socket.emit('changeGroupImage', { chatRoomIcon });
  };
export const setChatRoomIcon =
  (chatRoomIconResponse: any) => async (dispatch: AppDispatch) => {
    dispatch(getChatRoomIcon(chatRoomIconResponse));
  };
export default chatSlice.reducer;
