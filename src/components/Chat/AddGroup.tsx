import { useState } from 'react';
import { Link } from 'react-router-dom';
import * as Images from '../../assets/images';
import { S3UserImage } from '../../helper';
import { useAppDispatch } from '../../hooks';
import { UserDetailInterface } from '../../slices';
import {
  setChatRoomGroupUsers,
  setChatRoomNameForGroup,
} from '../../slices/chat';
import { ChatUser } from '../../utils/types';
interface AddGroupProp {
  socket: any;
  authUser: UserDetailInterface | null;
  chatRoomUser: ChatUser;
  onlineUsers: number[];
  handleClose: VoidFunction;
  handleAddPeople: VoidFunction;
}

const AddGroup = ({
  socket,
  authUser,
  chatRoomUser,
  onlineUsers,
  handleClose,
  handleAddPeople,
}: AddGroupProp) => {
  const dispatch = useAppDispatch();
  const [chatRoomName, setChatRoomName] = useState(
    chatRoomUser.chatRoomName || chatRoomUser.firstName
  );
  const [editGroupName, setEditGroupName] = useState<boolean>(false);

  const removeGroupChatUser = (userId: number, chatRoomId: number) => {
    socket &&
      socket.emit('removeUserFromChatGroup', {
        userId: userId,
        chatRoomId: chatRoomId,
      });
    // .on('removeUserFromChatGroup', (response: any) => {
    //   if (response.data) {
    //     dispatch(
    //       setChatRoomGroupUsers({
    //         userId: userId,
    //         chatRoomId: chatRoomId,
    //       })
    //     );
    //     socket && socket.emit('getChatRoomList');
    //   }
    // });
  };
  const handleGroupNameChange = (
    event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    setChatRoomName(event.currentTarget.value);
  };

  const handleSaveGroupName = () => {
    setEditGroupName(!editGroupName);
    socket
      .emit('changeChatGroupName', {
        chatRoomName: chatRoomName,
        chatRoomId: chatRoomUser.chatRoomId,
      })
      .on('changeChatGroupName', (response: any) => {
        if (response.data) {
          dispatch(setChatRoomNameForGroup(chatRoomName));
        }
      });
  };
  console.log('Add Group Pop Up-->', chatRoomUser.chatRoomId);
  return (
    <div className="chatGroup-Name-Add-Delete">
      <div className="addUser-Window">
        <div className="groupHeader">
          <Link className="closeWindow" to="#" onClick={handleClose}>
            <img src={Images.CloseChat} alt="" className="" />
          </Link>
          <div className="status-badge">
            <img src={Images.GroupChatIconHover} alt="" className="" />
          </div>
          {!editGroupName && (
            <div className="groupName">
              <Link
                className="editName"
                to="#"
                onClick={() => setEditGroupName(true)}
              >
                <img src={Images.ChatEditIcon} alt="" className="" />
              </Link>
              <label htmlFor="chatRoomName">
                {chatRoomUser.chatRoomName != ''
                  ? chatRoomUser.chatRoomName
                  : chatRoomUser.firstName && chatRoomUser.firstName}
              </label>
            </div>
          )}
          {editGroupName && (
            <div className="groupName">
              <Link
                className="editName"
                to="#"
                onClick={() => handleSaveGroupName()}
              >
                <img src={Images.TickIcon} alt="" className="" />
              </Link>
              <label htmlFor="chatRoomName">
                <input
                  className="editText"
                  name="chatRoomName"
                  type="text"
                  value={chatRoomName}
                  onChange={(e) => handleGroupNameChange(e)}
                ></input>
              </label>
            </div>
          )}
        </div>

        <div className="groupMemeber-list">
          <h3>
            {chatRoomUser.chatGroupUser && chatRoomUser.chatGroupUser.length}{' '}
            Participants
          </h3>
        </div>
        <ul className="current-User-listing">
          <li className="addUser">
            <div className="chatUser-info">
              <div className="status-badge">
                <img src={Images.ChatAddUser} alt="" className="" />
              </div>
              <div
                className="status-content"
                onClick={handleAddPeople}
                aria-hidden={true}
              >
                <span>Add Participants</span>
              </div>
            </div>
          </li>
          {chatRoomUser.chatGroupUser.length > 0 &&
            chatRoomUser.chatGroupUser.map((chatGrp, KEY) => {
              return (
                <li key={KEY}>
                  <div className="chatUser-info">
                    <div
                      className={
                        onlineUsers.includes(+chatGrp.userId)
                          ? 'status-badge active'
                          : 'status-badge'
                      }
                    >
                      {chatGrp.profilePic != '' && chatGrp.profilePic != null && (
                        <S3UserImage
                          user={{
                            id: chatGrp.userId,
                            profileImage: chatGrp.profilePic,
                          }}
                          className="img-fluid"
                        />
                      )}
                      {(chatGrp.profilePic == '' ||
                        chatGrp.profilePic == null) && (
                        <img src={Images.UserImage} alt="" className="" />
                      )}
                    </div>
                    <div className="status-content">
                      <span>{chatGrp.firstName}</span>
                    </div>
                    {authUser?.id != chatGrp.userId && (
                      <div className="buttonSet">
                        <Link
                          to="#"
                          onClick={() =>
                            removeGroupChatUser(
                              chatGrp.userId,
                              chatRoomUser.chatRoomId
                            )
                          }
                          aria-hidden="true"
                        >
                          Remove
                        </Link>
                      </div>
                    )}
                  </div>
                </li>
              );
            })}
        </ul>
      </div>
    </div>
  );
};
export default AddGroup;
