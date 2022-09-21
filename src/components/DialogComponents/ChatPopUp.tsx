import { Link } from 'react-router-dom';
import { useCallback, useEffect, useState } from 'react';
import io from 'socket.io-client';
import { Base64Image, S3UserImage } from '../../helper';
import { useAppDispatch, useAppSelector } from '../../hooks';
import * as Images from '../../assets/images';
import Picker from 'emoji-picker-react';
import AsyncSelect from 'react-select/async';

import { connectSocket, getChatRoomList } from '../../slices/chat';
import { ChatUser, SendMessage } from '../../utils/types';
import TinyMCEEditor from '../Editor';
import auth from '../../slices/auth';
import { debounce } from 'lodash';

const ChatPopUp = () => {
  const { chatRoomList } = useAppSelector((state) => state.chat);
  const token = useAppSelector((state) => state.auth.userDetails?.token);
  const authUser = useAppSelector((state) => state.auth.userDetails);
  const dispatch = useAppDispatch();

  const [socket, setSocket] = useState<any>(null);
  const [showChatBox, setShowChatBox] = useState(false);
  const [chatRoomUser, setChatRoomUser] = useState<ChatUser>({});
  const [chatRoomDetails, setChatRoomDetails] = useState([]);
  const [sendMessageData, setSendMessageData] = useState<SendMessage>({});
  const [searchVal, setSearchVal] = useState('');

  useEffect(() => {
    const socketUrl = process.env.SOCKET_URL;
    const socketConnection = io(`${socketUrl}`, {
      transports: ['websocket'],
      query: { token: token },
    });
    setSocket(socketConnection);

    dispatch(connectSocket(socketConnection));

    socket &&
      socket.on('getChatRoomList', (response: any) => {
        if (!response.error) {
          dispatch(getChatRoomList(response.data));
        }
      });

    // socket &&
    //   socket.on('chat-list-response', (response: any) => {
    //     console.log(response);
    //   });

    // return () => {
    //   window.removeEventListener('beforeunload', handleSocketClose);
    // };
    // return () => {
    //   console.log('test');
    //   socket && socket.on('disconnect');
    //   socketConnection.close();
    //   setSocket(socketConnection);
    // };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [setSocket, chatRoomDetails]);

  useEffect(() => {
    socket &&
      socket.on('getChatRoomList', (response: any) => {
        if (!response.error) {
          dispatch(getChatRoomList(response.data));
        }
      });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  });

  // const showEmojis = () => {
  //   console.log('test');
  //   return <Picker onEmojiClick={onEmojiClick} />;
  // };
  // const onEmojiClick = (event: any, emojiObject: any) => {
  //   setChosenEmoji(emojiObject);
  // };
  const handleChatClick = (userObj: ChatUser) => {
    setShowChatBox(true);
    setChatRoomUser(userObj);
    setChatRoomDetails([]);

    setSendMessageData({
      ...sendMessageData,
      ['chatRoomId']: userObj.chatRoomId,
      ['recieverId']: userObj.userId,
    });

    if (userObj.chatRoomId > 0) {
      socket
        .emit('getMessageByChatRoomId', { chatRoomId: userObj.chatRoomId })
        .once('getMessageByChatRoomIdSuccess', (response: any) => {
          setChatRoomDetails(response.data);
        });
    }
  };

  const handleSendMessage = () => {
    socket
      .emit('sendMessageToChatRoom', sendMessageData)
      .once('sendMessageToChatRoomSuccess', async (response: any) => {
        if (!response.error) {
          setSendMessageData({ ...sendMessageData, ['message']: '' });
          // chatRoomDetails.splice(0, 0, response.data);
          // setChatRoomDetails(chatRoomDetails);
          // setChatRoomUser({
          //   ...chatRoomUser,
          //   ['latestMessage']: response.data.message,
          //   ['lastUsedDate']: response.data.createdAt,
          // });

          //setTimeout(function () {
          socket
            .emit('getMessageByChatRoomId', {
              chatRoomId: chatRoomUser.chatRoomId,
            })
            .once('getMessageByChatRoomIdSuccess', (response: any) => {
              setChatRoomDetails(response.data);
            });
          // }, 1000);
        }
      });
  };

  const handleInputChange = (event: React.ChangeEvent<HTMLTextAreaElement>) => {
    setSendMessageData({
      ...sendMessageData,
      [event.currentTarget.name]: event.currentTarget.value,
    });
  };

  const handleSearchUser = (
    event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    setSearchVal(event.currentTarget.value);
  };
  // const loadOptions = useCallback(
  //   debounce((inputValue: string, callback: any) => {
  //     socket
  //       .emit('searchUserToChat', { search: inputValue })
  //       .once('searchUserToChat', (options: any) => callback(options.data));
  //   }, 500),
  //   []
  // );

  return (
    <div className="modal-body">
      <div className="chat-Listing-block">
        <div className="modal-header">
          <div className="chat-header">
            <h3>
              <Link to="Javascript:void(0);" title="">
                <img src={Images.LogoSvg} alt="logo" className="charaka-logo" />
              </Link>
            </h3>
            <ul className="chatRight">
              <li>
                <Link to="javascript:void(0);">
                  <img src={Images.AddIcon} alt="" className="" />
                </Link>
              </li>
              <li>
                <Link to="javascript:void(0);">
                  <img src={Images.DotIcon} alt="" className="" />
                </Link>
              </li>
            </ul>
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
          <ul className="nav nav-tabs" id="myTab" role="tablist">
            {/* <li className="nav-item" role="presentation">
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
            </li> */}
          </ul>
          <div className="tab-content" id="myTabContent">
            <div
              className="tab-pane fade show active"
              id="home"
              role="tabpanel"
              aria-labelledby="home-tab"
            >
              <ul className="chat-listing-section">
                {searchVal}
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
                    return (
                      <li
                        className=""
                        key={key}
                        onClick={() => handleChatClick(obj)}
                        aria-hidden="true"
                      >
                        <div className="chatUser-info">
                          <div
                            className={
                              obj.isUserOnline && obj.isUserOnline == 1
                                ? 'status-badge active'
                                : 'status-badge'
                            }
                          >
                            <img
                              src={
                                obj.profilePic
                                  ? Images.UserImage
                                  : Images.UserImage
                              }
                              alt=""
                              className=""
                            />
                          </div>
                          <div className="status-content">
                            <span>
                              {obj.firstName && obj.firstName}{' '}
                              {obj.lastName && obj.lastName}
                            </span>
                            <p>{obj.latestMessage && obj.latestMessage}</p>
                            <i>{obj.lastUsedDate && obj.lastUsedDate}</i>
                          </div>
                          {obj.unreadCount && obj.unreadCount > 0 && (
                            <div className="notification-count">
                              {obj.unreadCount}
                            </div>
                          )}
                        </div>
                      </li>
                    );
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
      {!showChatBox && (
        <div className="chat-front-view">
          <div className="frontUser-Screen">
            <div className="chatUser-info">
              <div className="status-badge active">
                {typeof authUser?.profileImage === 'string' ? (
                  <>
                    <S3UserImage user={authUser} className="img-fluid" />
                  </>
                ) : (
                  <>
                    <Base64Image
                      className="img-fluid"
                      src={authUser?.profileImage}
                    />
                  </>
                )}
              </div>
              <div className="status-content">
                <span>Welcome !</span>
                <h3>
                  {authUser?.firstName} {authUser?.lastName}
                </h3>
              </div>
              <div className="showProfile">
                <Link to="/editProfile">Show Profile</Link>
              </div>
            </div>
            {/* <div className="main-Logo-view">
              <Link to="Javascript:void(0);" title="">
                <img
                  src={Images.CharakaGreenLogo}
                  alt="logo"
                  className="charaka-logo"
                />
              </Link>
            </div> */}
          </div>
        </div>
      )}
      {showChatBox && (
        <div className="chat-detail-container">
          <div className="chating-header">
            <h3
              className={
                chatRoomUser.isUserOnline && chatRoomUser.isUserOnline == 1
                  ? 'active'
                  : 'inActive'
              }
            >
              {chatRoomUser.firstName && chatRoomUser.firstName}{' '}
              {chatRoomUser.lastName && chatRoomUser.lastName}
            </h3>
            <ul className="chatRight">
              <li>
                <Link to="javascript:void(0);">
                  <span>
                    <img src={Images.CallIcon} alt="" className="imgFirst" />
                    <img
                      src={Images.CallIconHover}
                      alt=""
                      className="imgHover"
                    />
                  </span>
                </Link>
              </li>
              <li>
                <Link to="javascript:void(0);">
                  <span>
                    <img src={Images.VideoIcon} alt="" className="imgFirst" />
                    <img
                      src={Images.VideoIconHover}
                      alt=""
                      className="imgHover"
                    />
                  </span>
                </Link>
              </li>
            </ul>
          </div>
          <div className="converstion-container">
            <ul className="converstion-listing">
              {chatRoomDetails &&
                chatRoomDetails.map((obj: any, key) => {
                  return (
                    <>
                      {/* <li>
                        <div className="chat-day-title">
                          <span className="title">Today</span>
                        </div>
                      </li> */}
                      <li
                        key={key}
                        className={
                          obj.userId == authUser?.id ? 'rightMeassage' : ''
                        }
                      >
                        <div className="status-badge rightSet">
                          {/* <img src={Images.UserImage} alt="" className="" /> */}
                          {typeof authUser?.profileImage === 'string' ? (
                            <>
                              <S3UserImage
                                user={authUser}
                                className="img-fluid"
                              />
                            </>
                          ) : (
                            <>
                              <Base64Image
                                className="img-fluid"
                                src={authUser?.profileImage}
                              />
                            </>
                          )}
                        </div>
                        <div className="status-content">
                          <div className="received_withd_msg">
                            <p>{obj.message}</p>
                            <span className="time_date"> {obj.createdBy}</span>
                          </div>
                        </div>
                      </li>
                    </>
                  );
                })}
            </ul>
          </div>
          <div className="type_msg">
            {/* <TinyMCEEditor
              value={sendMessageData.message || ''}
              init={{
                height: 250,
                menubar: false,
                branding: false,
                setup: (editor: any) => {
                  editor.on('focus', function (e: any) {
                    const element = editor.getContainer();
                    if (element) {
                      element.style.borderColor = '#eee';
                    }
                  });
                  editor.on('blur', function (e: any) {
                    const element = editor.getContainer();
                    if (element) {
                      element.style.borderColor = 'red';
                    }
                  });
                },
              }}
            /> */}
            <textarea
              name="message"
              className="write_msg"
              placeholder="Type a message"
              onChange={(e) => handleInputChange(e)}
              value={sendMessageData.message || ''}
              onKeyPress={(e) => {
                if (e.key === 'Enter') {
                  handleSendMessage;
                }
              }}
            ></textarea>
            <div className="input_msg_write">
              <ul className="action-Icon">
                <li>
                  <img
                    src={Images.SmileIcon}
                    alt=""
                    className=""
                    // onClick={showEmojis}
                    aria-hidden="true"
                  />
                </li>
                <li>
                  <img src={Images.AttachIcon} alt="" className="" />
                </li>
                <li>
                  <img
                    src={Images.SendIcon}
                    alt=""
                    className=""
                    onClick={handleSendMessage}
                    aria-hidden="true"
                  />
                </li>
              </ul>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
export default ChatPopUp;
