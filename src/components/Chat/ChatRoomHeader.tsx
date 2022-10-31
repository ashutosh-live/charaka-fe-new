import { S3ChatRoomIcon, S3UserImage } from '../../helper';
import * as Images from '../../assets/images';
import { Link } from 'react-router-dom';
import { ChatUser } from '../../utils/types';

interface ChatRoomHeaderProp {
  chatRoomUser: ChatUser;
  onlineUsers: number[];
  handleAddPeople: VoidFunction;
  setShowGrpDetails: VoidFunction;
}

const ChatRoomHeader = ({
  chatRoomUser,
  onlineUsers,
  handleAddPeople,
  setShowGrpDetails,
}: ChatRoomHeaderProp) => {
  return (
    <div className="chating-header">
      <div className="chatHead-Top">
        <div className="status-badge">
          {chatRoomUser.chatRoomType != 1 &&
            chatRoomUser.profilePic != '' &&
            chatRoomUser.profilePic != null && (
              <S3UserImage
                user={{
                  id: chatRoomUser.userId,
                  profileImage: chatRoomUser.profilePic,
                }}
                className="img-fluid"
              />
            )}
          {chatRoomUser.chatRoomType != 1 &&
            (chatRoomUser.profilePic == '' ||
              chatRoomUser.profilePic == null) && (
              <img src={Images.UserImage} alt="" className="" />
            )}

          {chatRoomUser.chatRoomType === 1 &&
            (chatRoomUser.chatRoomPic == '' ||
              chatRoomUser.chatRoomPic == null) && (
              <img src={Images.GroupChatIcon} alt="" className="" />
            )}
          {chatRoomUser.chatRoomType === 1 &&
            chatRoomUser.chatRoomPic != '' &&
            chatRoomUser.chatRoomPic != null && (
              <S3ChatRoomIcon
                chat={{
                  chatRoomId: chatRoomUser.chatRoomId,
                  chatRoomPic: chatRoomUser.chatRoomPic,
                }}
                className="img-fluid"
              />
            )}
        </div>
        <div
          className={
            onlineUsers.includes(+chatRoomUser.userId)
              ? 'chatName1 active'
              : 'chatName1 inActive'
          }
        >
          <label>
            {(chatRoomUser.chatRoomType == 1 && chatRoomUser.chatRoomName) ||
              chatRoomUser.firstName}
          </label>

          {chatRoomUser.chatGroupUser &&
          chatRoomUser.chatGroupUser.length > 1 ? (
            <span onClick={setShowGrpDetails} aria-hidden={true}>
              {chatRoomUser.chatGroupUser.length} participants
            </span>
          ) : (
            <span>
              {onlineUsers.includes(+chatRoomUser.userId) && (
                <span>Active Now</span>
              )}
            </span>
          )}
        </div>
      </div>
      <ul className="chatRight">
        <li>
          <Link to="#">
            <span onClick={handleAddPeople} aria-hidden={true}>
              <img src={Images.UserAddInChatIcon} alt="" className="imgFirst" />
              <img
                src={Images.UserAddInChatIconHover}
                alt=""
                className="imgHover"
              />
            </span>
          </Link>
        </li>

        {/* <li>
          <Link to="#">
            <span>
              <img src={Images.CallIcon} alt="" className="imgFirst" />
              <img src={Images.CallIconHover} alt="" className="imgHover" />
            </span>
          </Link>
        </li> */}
      </ul>
    </div>
  );
};
export default ChatRoomHeader;
