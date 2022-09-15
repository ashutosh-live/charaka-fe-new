// FE MAPPING
export enum SERVICE_STATUS {
  IDLE,
  SUCCESS,
  FAILED,
  INPROGRESS,
}

export type ChatUserList = {
  userId: number;
  firstName: string;
  lastName: string;
  isUserOnline: number;
  profilePic: string;
  chatRoomId: number;
  latestMessage: string;
  lastUsedDate: string;
  unreadCount: number;
};
