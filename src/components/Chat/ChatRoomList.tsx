import { UserDetailInterface } from '../../slices/auth';
import { ChatUser, SendMessage } from '../../utils/types';
import { DEFAULT_DATE_TIME_FORMAT } from '../../utils/constant';
import format from 'date-fns/format';
import * as Images from '../../assets/images';
import { S3ChatRoomIcon, S3UserImage } from '../../helper';
import { useAppDispatch } from '../../hooks';
import { useState } from 'react';
import { clearActiveChatRoom, setActiveChatRoomUser } from '../../slices/chat';
import { Link } from 'react-router-dom';
interface ChatRoomListProp {
  socket: any;
  authUser: UserDetailInterface | null;
  chatRoomList: ChatUser[];
  activeTabPropId: string;
  onlineUsers: number[];
  chatRoomUser: ChatUser;
  sendMessageData: SendMessage;
  setShowUploadContainer: VoidFunction;
}

const ChatRoomList = ({
  socket,
  chatRoomList,
  authUser,
  activeTabPropId,
  onlineUsers,
  chatRoomUser,
  sendMessageData,
  setShowUploadContainer,
}: ChatRoomListProp) => {
  const dispatch = useAppDispatch();
  const [searchVal, setSearchVal] = useState('');
  const handleChatClick = (userObj: ChatUser) => {
    dispatch(
      setActiveChatRoomUser(socket, userObj, sendMessageData, () => {
        setShowUploadContainer;
      })
    );
  };
  const handleSearchUser = (
    event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    setSearchVal(event.currentTarget.value);
  };
  const handleLogoClick = () => {
    dispatch(clearActiveChatRoom());
  };

  return (
    <div className="chat-Listing-block">
      <div className="modal-header">
        <div className="chat-header">
          <h3>
            <Link to="#" title="" onClick={handleLogoClick}>
              <img src={Images.LogoSvg} alt="logo" className="charaka-logo" />
            </Link>
          </h3>
        </div>
      </div>
      <div className="modal-body">
        <div className="chat-search">
          <button>
            <img src={Images.SearchIcon} alt="" className="" />
          </button>
          <input
            type="text"
            placeholder="Search"
            onChange={(e) => handleSearchUser(e)}
          />
        </div>
        {/*<ul className="nav nav-tabs" id="myTab" role="tablist">
      <li className="nav-item" role="presentation">
        <button
          className="nav-link"
          id="spilt-tab"
          data-bs-toggle="tab"
          data-bs-target="#spilt-tab"
          type="button"
          role="tab"
          aria-controls="spilt-tab"
          aria-selected="false"
        >
          <img src={Images.ClockIcon} alt="" className="" />
        </button>
      </li>
    </ul> */}
        <div className="tab-content" id="myTabContent">
          <div
            className="tab-pane fade show active"
            id="home"
            role="tabpanel"
            aria-labelledby="home-tab"
          >
            <ul className="chat-listing-section">
              {chatRoomList &&
                chatRoomList.length > 0 &&
                (searchVal === ''
                  ? chatRoomList
                  : chatRoomList.filter(({ firstName, lastName }) =>
                      `${(firstName || '').trim().toLowerCase()} ${(
                        lastName || ''
                      )
                        .trim()
                        .toLowerCase()}`.includes(
                        searchVal.trim().toLowerCase()
                      )
                    )
                ).map((obj, key) => {
                  if (obj.userId != authUser?.id) {
                    return (
                      <li
                        className={
                          activeTabPropId == obj.userId ||
                          (chatRoomUser.chatRoomType == 1 &&
                            chatRoomUser.chatRoomId == obj.chatRoomId)
                            ? 'active'
                            : ''
                        }
                        key={key}
                        onClick={() => handleChatClick(obj)}
                        aria-hidden="true"
                      >
                        <div className="chatUser-info">
                          <div
                            className={
                              onlineUsers.includes(+obj.userId)
                                ? 'status-badge active'
                                : 'status-badge'
                            }
                          >
                            {obj.chatRoomType != 1 &&
                              obj.profilePic != '' &&
                              obj.profilePic != null && (
                                <S3UserImage
                                  user={{
                                    id: obj.userId,
                                    profileImage: obj.profilePic,
                                  }}
                                  className="img-fluid"
                                />
                              )}
                            {obj.chatRoomType != 1 &&
                              (obj.profilePic == '' ||
                                obj.profilePic == null) && (
                                <img
                                  src={Images.UserImage}
                                  alt=""
                                  className=""
                                />
                              )}
                            {obj.chatRoomType === 1 &&
                              (obj.chatRoomPic == '' ||
                                obj.chatRoomPic == null) && (
                                <img
                                  src={Images.GroupChatIcon}
                                  alt=""
                                  className=""
                                />
                              )}
                            {obj.chatRoomType === 1 &&
                              obj.chatRoomPic != '' &&
                              obj.chatRoomPic != null && (
                                <S3ChatRoomIcon
                                  chat={{
                                    chatRoomId: obj.chatRoomId,
                                    chatRoomPic: obj.chatRoomPic,
                                  }}
                                  className="img-fluid"
                                />
                              )}
                          </div>
                          <div className="status-content">
                            {obj.chatRoomType == 1 && obj.chatRoomName != '' ? (
                              <span>{obj.chatRoomName}</span>
                            ) : (
                              <span>{obj.firstName && obj.firstName}</span>
                            )}

                            <p
                              dangerouslySetInnerHTML={{
                                __html: obj.latestMessage,
                              }}
                            ></p>
                            <i>
                              {obj.lastUsedDate &&
                                format(
                                  +obj.lastUsedDate,
                                  DEFAULT_DATE_TIME_FORMAT
                                )}
                            </i>
                          </div>
                          {+obj.unreadCount > 0 && (
                            <div className="notification-count">
                              {obj.unreadCount}
                            </div>
                          )}
                        </div>
                      </li>
                    );
                  }
                })}

              {/* <li className="active">
            <div className="chatUser-info">
              <div className="status-badge active">
                <img src={Images.UserImage} alt="" className="" />
              </div>
              <div className="status-content">
                <span>Williams</span>
                <div className="animate-user-message text-truncate mb-0">
                  typing
                  <strong className="animate-typing">
                    <strong className="dot ms-1"></strong>
                    <strong className="dot ms-1"></strong>
                    <strong className="dot ms-1"></strong>
                  </strong>
                </div>
              </div>
            </div>
          </li> */}
            </ul>
          </div>
          <div
            className="tab-pane fade"
            id="profile"
            role="tabpanel"
            aria-labelledby="profile-tab"
          >
            ...
          </div>
          <div
            className="tab-pane fade"
            id="contact"
            role="tabpanel"
            aria-labelledby="contact-tab"
          >
            ...
          </div>
          <div
            className="tab-pane fade"
            id="contact"
            role="tabpanel"
            aria-labelledby="spilt-tab"
          >
            ...
          </div>
        </div>
      </div>
    </div>
  );
};
export default ChatRoomList;
