// FE MAPPING
export enum SERVICE_STATUS {
  IDLE,
  SUCCESS,
  FAILED,
  INPROGRESS,
}

export type ChatUser = {
  userId: number | string;
  firstName: string;
  lastName: string;
  isUserOnline: number;
  profilePic: string;
  chatRoomId: number;
  chatRoomName: string;
  chatRoomPic: string;
  chatRoomType: number;
  latestMessage: string;
  lastUsedDate: string;
  unreadCount: number;
  chatGroupUser: any[];
  createdBy: number;
};

export type SendMessage = {
  chatRoomId: number;
  chatRoomName: string;
  recieverId: number | string;
  message: string;
  profilePic: string;
  chatRoomFiles: object[];
};
