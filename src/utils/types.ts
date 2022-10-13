// FE MAPPING
export enum SERVICE_STATUS {
  IDLE,
  SUCCESS,
  FAILED,
  INPROGRESS,
}

export type ChatUser = {
  userId: number;
  firstName: string;
  lastName: string;
  isUserOnline: number;
  profilePic: string;
  chatRoomId: number;
  chatRoomType: number;
  latestMessage: string;
  lastUsedDate: string;
  unreadCount: number;
};

export type SendMessage = {
  chatRoomId: number;
  recieverId: number;
  message: string;
  profilePic: string;
  chatRoomFiles: object[];
};
