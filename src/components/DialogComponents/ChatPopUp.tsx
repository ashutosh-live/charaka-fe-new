import { Link } from 'react-router-dom';
import { useEffect, useRef, useState } from 'react';
import io from 'socket.io-client';
import { Base64Image, S3UserImage } from '../../helper';
import { useAppSelector } from '../../hooks';
import format from 'date-fns/format';
import * as Images from '../../assets/images';
import { ChatUser, SendMessage } from '../../utils/types';
import { DEFAULT_DATE_FORMAT, DEFAULT_TIME_FORMAT } from '../../utils/constant';
import 'react-perfect-scrollbar/dist/css/styles.css';
import PerfectScrollbar from 'react-perfect-scrollbar';
import {
  isFriday,
  isThursday,
  isToday,
  isTuesday,
  isWednesday,
  isYesterday,
  isMonday,
} from 'date-fns';
import TinyMCEEditor from '../Editor';

const ChatPopUp = () => {
  const token = useAppSelector((state) => state.auth.userDetails?.token);
  const authUser = useAppSelector((state) => state.auth.userDetails);

  const [socket, setSocket] = useState<any>(null);
  const [showChatBox, setShowChatBox] = useState(false);
  const [chatRoomUser, setChatRoomUser] = useState<ChatUser>({});
  const [chatRoomDetails, setChatRoomDetails] = useState([]);
  const [sendMessageData, setSendMessageData] = useState<SendMessage>({});
  const [searchVal, setSearchVal] = useState('');
  const [chatRoomList, setChatRoomList] = useState<ChatUser[]>([]);
  const [onlineUsers, setOnlineUsers] = useState<number[]>([]);
  const [activeTabPropId, setActiveTabPropId] = useState(0);
  const dates = new Set();
  const socketUrl = process.env.SOCKET_URL;
  const chatScroll = useRef<HTMLDivElement>(null);
  const [chatMessage, setChatMessage] = useState('');

  useEffect(() => {
    const socketConnection = io(`${socketUrl}`, {
      transports: ['websocket'],
      query: { token: token },
    });

    setSocket(socketConnection);
    socketConnection &&
      socketConnection
        .emit('getChatRoomList')
        .once('getChatRoomList', (response: any) => {
          setChatRoomList(response.data);
          setOnlineUsers(response.onlineUsers);
        });

    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    console.log('test');

    socket &&
      socket
        .emit('getChatRoomList')
        .once('getChatRoomList', (response: any) => {
          setChatRoomList(response.data);
          setOnlineUsers(response.onlineUsers);
        });
    if (chatRoomUser.chatRoomId) {
      socket &&
        socket
          .emit('getMessageByChatRoomId', {
            chatRoomId: chatRoomUser.chatRoomId,
          })
          .once('getMessageByChatRoomIdSuccess', (response: any) => {
            if (chatRoomDetails.length === response.data.length) {
              console.log('hi');
              //JSON.stringify(chatRoomDetails) !== JSON.stringify(response.data)
              setChatRoomDetails(response.data);
              scrollToBottomWithSmoothScroll();
            }
          });
    } else {
      setChatRoomDetails([]);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
    //}, [socket]);
  }, [chatRoomList, socket, sendMessageData, chatRoomUser.chatRoomId]);

  const handleChatClick = (userObj: ChatUser) => {
    setShowChatBox(true);
    setChatRoomUser(userObj);
    setActiveTabPropId(userObj.userId);
    setSendMessageData({
      ...sendMessageData,
      ['chatRoomId']: userObj.chatRoomId,
      ['recieverId']: userObj.userId,
    });

    if (userObj.chatRoomId && userObj.chatRoomId > 0) {
      socket.emit('joinRoom', { chatRoomId: userObj.chatRoomId });
    }
  };

  // const scrollToBottom = () => {
  //   if (chatScroll.current !== null) {
  //     chatScroll?.current?.scrollTop = chatScroll?.current.scrollHeight;
  //   }
  // };

  //with smooth-scroll
  const scrollToBottomWithSmoothScroll = () => {
    chatScroll.current && chatScroll.current.scrollIntoView({});
  };

  const handleSendMessage = () => {
    if (
      chatMessage &&
      chatMessage.trim().length > 0 &&
      sendMessageData.recieverId > 0
    ) {
      setSendMessageData({
        ...sendMessageData,
        ['message']: chatMessage,
      });
      socket
        .emit('sendMessageToChatRoom', sendMessageData)
        .once('sendMessageToChatRoomSuccess', async (response: any) => {
          if (!response.error) {
            if (!chatRoomUser.chatRoomId) {
              setSendMessageData({
                ...sendMessageData,
                ['message']: '',
                ['chatRoomId']: response.data.chatRoomId,
              });
              setChatRoomUser({
                ...chatRoomUser,
                ['chatRoomId']: response.data.chatRoomId,
              });
            }
          }
        });
    }
  };

  // const handleInputChange = (event: React.ChangeEvent<HTMLTextAreaElement>) => {
  //   setSendMessageData({
  //     ...sendMessageData,
  //     [event.currentTarget.name]: event.currentTarget.value,
  //   });
  // };
  const handleInputChange = (text: string) => {
    setChatMessage(text);
  };

  const handleSearchUser = (
    event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    setSearchVal(event.currentTarget.value);
  };
  const renderDate = (chat: any, dateNum: any) => {
    const timestampDate = format(chat.createdAt, 'EEEE, dd/MM/yyyy');
    // Add to Set so it does not render again
    dates.add(dateNum);
    return (
      <li>
        <div className="chat-day-title">
          <span className="title">
            {isToday(chat.createdAt)
              ? 'Today'
              : isYesterday(chat.createdAt)
              ? 'Yesterday'
              : isMonday(chat.createdAt)
              ? 'Monday'
              : isTuesday(chat.createdAt)
              ? 'Tuesday'
              : isWednesday(chat.createdAt)
              ? 'Wednesday'
              : isThursday(chat.createdAt)
              ? 'Thursday'
              : isFriday(chat.createdAt)
              ? 'Firday'
              : timestampDate}{' '}
          </span>
        </div>
      </li>
    );
  };

  //Function to upload files
  const uploadFiles = (event: React.ChangeEvent<HTMLInputElement>) => {
    const chatRoomFiles = [...event.currentTarget.files].map((file) => ({
      file,
      name: file.name,
      type: file.type,
      size: file.size,
    }));

    setSendMessageData({
      ...sendMessageData,
      ['message']: '',
      ['chatRoomFiles']: chatRoomFiles,
      ['chatRoomId']: chatRoomUser.chatRoomId,
    });
    console.log(sendMessageData);

    socket &&
      socket
        .emit('upload', sendMessageData)
        .once('sendFilesInChatRoomSuccess', async (response: any) => {
          console.log(response);
          if (!response.error) {
            console.log(response);
          }
        });
  };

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
            {/*<ul className="chatRight">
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
            </ul>*/}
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
            <PerfectScrollbar>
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
                      return (
                        <li
                          className={
                            activeTabPropId === obj.userId ? 'active' : ''
                          }
                          key={key}
                          onClick={() => handleChatClick(obj)}
                          aria-hidden="true"
                        >
                          <div className="chatUser-info">
                            <div
                              className={
                                onlineUsers.includes(obj.userId)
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
                              <p
                                dangerouslySetInnerHTML={{
                                  __html: obj.latestMessage,
                                }}
                              ></p>
                              <i>{obj.lastUsedDate && obj.lastUsedDate}</i>
                            </div>
                            {+obj.unreadCount > 0 && (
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
            </PerfectScrollbar>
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
            </div>
          </div>
        </div>
      )}
      {showChatBox && (
        <div className="chat-detail-container">
          <div className="chating-header">
            <h3
              className={
                onlineUsers.includes(chatRoomUser.userId)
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
            <PerfectScrollbar>
              <ul className="converstion-listing">
                {chatRoomDetails &&
                  chatRoomDetails.map((obj: any, key) => {
                    const dateNum = format(+obj.createdAt, DEFAULT_DATE_FORMAT);
                    return (
                      <>
                        {dates.has(dateNum) ? null : renderDate(obj, dateNum)}
                        <li
                          key={key}
                          className={
                            obj.userId == authUser?.id ? 'rightMeassage' : ''
                          }
                        >
                          <div className="status-badge rightSet">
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
                                  src={
                                    obj.userId == authUser?.id
                                      ? authUser?.profileImage
                                      : obj.profileImage
                                  }
                                />
                              </>
                            )}
                          </div>
                          <div className="status-content">
                            <div
                              className="received_withd_msg"
                              dangerouslySetInnerHTML={{ __html: obj.message }}
                            ></div>
                            <div>
                              <span className="time_date">
                                {' '}
                                {format(+obj.createdAt, DEFAULT_TIME_FORMAT)}
                              </span>
                            </div>
                          </div>
                        </li>
                      </>
                    );
                  })}
                <li ref={chatScroll}>dummy</li>
              </ul>
            </PerfectScrollbar>
          </div>
          <div className="type_msg">
            <TinyMCEEditor
              value={chatMessage || ''}
              init={{
                height: 150,
                menubar: false,
                branding: false,
                plugins: ['emoticons'],
                toolbar:
                  'formatselect | ' +
                  'bold italic  | ' +
                  'removeformat | emoticons ',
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
                      element.style.borderColor = '#707070';
                    }
                  });
                },
              }}
              onEditorChange={handleInputChange}
              textareaName="content"
            />
            {/* <InputEmoji
              onChange={handleInputChange}
              value={sendMessageData.message || ''}
              onEnter={handleSendMessage}
              cleanOnEnter
              placeholder="Type a message"
            /> */}
            {/* <textarea
              name="message"
              className="write_msg"
              placeholder="Type a message"
              onChange={(e) => handleInputChange(e)}
              value={sendMessageData.message || ''}
              onKeyPress={(e) => {
                if (e.key === 'Enter') {
                  handleSendMessage();
                }
              }}
            ></textarea> */}
            <div className="input_msg_write">
              <ul className="action-Icon">
                {/* <li>
                  <img
                    src={Images.SmileIcon}
                    alt=""
                    className=""
                    // onClick={showEmojis}
                    aria-hidden="true"
                  />
                </li> */}
                <li>
                  <label htmlFor="formFile">
                    <img src={Images.AttachIcon} alt="" className="" />
                    <input
                      type="file"
                      multiple={true}
                      id="formFile"
                      style={{ display: 'none' }}
                      onChange={uploadFiles}
                      accept="/*"
                    />
                  </label>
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
