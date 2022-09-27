import { Link } from 'react-router-dom';
import { useEffect, useState } from 'react';
import io from 'socket.io-client';
import { Base64Image, S3UserImage } from '../../helper';
import { useAppSelector } from '../../hooks';
import format from 'date-fns/format';
import * as Images from '../../assets/images';
import { ChatUser, SendMessage } from '../../utils/types';
import { DEFAULT_DATE_FORMAT, DEFAULT_TIME_FORMAT } from '../../utils/constant';
import InputEmoji from 'react-input-emoji';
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
  const [showUploadContainer, setShowUploadContainer] = useState(false);
  const [sendAttachments, setSendAttachments] = useState<object[]>([]);
  const dates = new Set();
  const socketUrl = process.env.SOCKET_URL;

  useEffect(() => {
    const socketConnection = io(`${socketUrl}`, {
      transports: ['websocket'],
      query: { token: token },
    });

    setSocket(socketConnection);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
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
            setChatRoomDetails(response.data);
          });
    } else {
      setChatRoomDetails([]);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [socket]);
  //}, [chatRoomList, socket, sendMessageData, chatRoomUser.chatRoomId]);

  const handleChatClick = (userObj: ChatUser) => {
    setShowChatBox(true);
    setShowUploadContainer(false);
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

  const handleSendMessage = () => {
    if (
      sendMessageData.message &&
      sendMessageData.message.trim().length > 0 &&
      sendMessageData.recieverId > 0
    ) {
      console.log(sendMessageData);
      socket
        .emit('sendMessageToChatRoom', sendMessageData)
        .once('sendMessageToChatRoomSuccess', async (response: any) => {
          console.log(response);
          if (!response.error) {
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
    setSendMessageData({
      ...sendMessageData,
      ['message']: text,
    });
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
    setShowUploadContainer(true);
    const chatRoomFiles = [...event.currentTarget.files].map((file) => ({
      file,
      name: file.name,
      type: file.type,
      size: file.size,
    }));
    setSendAttachments(chatRoomFiles);
    // setSendMessageData({
    //   ...sendMessageData,
    //   ['message']: '',
    //   ['chatRoomFiles']: chatRoomFiles,
    //   ['chatRoomId']: chatRoomUser.chatRoomId,
    // });
    // console.log(sendMessageData);

    // socket &&
    //   socket
    //     .emit('upload', sendMessageData)
    //     .once('sendFilesInChatRoomSuccess', async (response: any) => {
    //       console.log(response);
    //       if (!response.error) {
    //         console.log(response);
    //       }
    //     });
  };
  console.log(showUploadContainer);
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
                      <li>
                        <div className="status-badge">
                          <img
                            className="img-circle"
                            src="img/profile-big.jpg"
                            alt=""
                          />
                        </div>
                        <div className="status-content">
                          <div className="user-chat-content">
                            <div className="element-wrap">
                              <div className="file-first-col">
                                <div className="fileIcon">
                                  <img src="img/files-icon.png" alt="" />
                                </div>
                                <div className="fileName">
                                  <span>admin_v1.0.zip</span>
                                  <strong>12.5 MB</strong>
                                </div>
                              </div>
                              <div className="fileDownload">
                                <img src="img/downlaod-icon.png" alt="" />
                              </div>
                            </div>
                          </div>
                          <span className="time_date-full">
                            {' '}
                            4:16 PM | August 10
                          </span>
                        </div>
                      </li>
                      <li>
                        <div className="status-badge">
                          <img
                            className="img-circle"
                            src="img/profile-big.jpg"
                            alt=""
                          />
                        </div>
                        <div className="status-content">
                          <div className="user-chat-content imageUplaodSec-New">
                            <div className="element-wrap">
                              <div className="file-first-col">
                                <ul className="imagefiles">
                                  <li>
                                    <div className="pictureFile">
                                      <img src="img/ava2.png" alt="" />
                                    </div>
                                    <div className="imgDownload">
                                      <img src="img/downlaod-icon.png" alt="" />
                                    </div>
                                  </li>
                                  <li>
                                    <div className="pictureFile">
                                      <img src="img/ava2.png" alt="" />
                                    </div>
                                    <div className="imgDownload">
                                      <img src="img/downlaod-icon.png" alt="" />
                                    </div>
                                  </li>
                                  <li>
                                    <div className="pictureFile">
                                      <img src="img/ava2.png" alt="" />
                                    </div>
                                    <div className="imgDownload">
                                      <img src="img/downlaod-icon.png" alt="" />
                                    </div>
                                  </li>
                                  <li>
                                    <div className="pictureFile">
                                      <img src="img/ava2.png" alt="" />
                                    </div>
                                    <div className="imgDownload">
                                      <img src="img/downlaod-icon.png" alt="" />
                                    </div>
                                  </li>
                                  <li>
                                    <div className="pictureFile">
                                      <img src="img/ava2.png" alt="" />
                                    </div>
                                    <div className="imgDownload">
                                      <img src="img/downlaod-icon.png" alt="" />
                                    </div>
                                  </li>
                                  <li>
                                    <div className="pictureFile">
                                      <img src="img/ava2.png" alt="" />
                                    </div>
                                    <div className="imgDownload">
                                      <img src="img/downlaod-icon.png" alt="" />
                                    </div>
                                  </li>
                                  <li>
                                    <div className="pictureFile">
                                      <img src="img/ava2.png" alt="" />
                                    </div>
                                    <div className="imgDownload">
                                      <img src="img/downlaod-icon.png" alt="" />
                                    </div>
                                  </li>
                                </ul>
                              </div>
                            </div>
                            <div className="allDownload">
                              <span>Download All</span>
                              <img src="img/downlaod-icon.png" alt="" />
                            </div>
                          </div>
                          <span className="time_date-full">
                            {' '}
                            4:16 PM | August 10
                          </span>
                        </div>
                      </li>
                    </>
                  );
                })}
            </ul>
          </div>
          {showUploadContainer && (
            <div className="uploadContainer">
              <div className="fullLeft-view">
                <div className="sliderFull-View">
                  <Link to="javascript:void(0);" className="slideClose">
                    <img src={Images.CloseChat} alt={''} />
                  </Link>
                  <div className="sliderMiddle">
                    <div className="scrollImageSection">
                      {sendAttachments &&
                        sendAttachments.map((file: any, KEY) => {
                          return (
                            <Base64Image
                              key={KEY}
                              className="fullImg"
                              src={file.file}
                            />
                          );
                        })}
                    </div>
                  </div>
                  <ul className="galleryAction">
                    {sendAttachments &&
                      sendAttachments.map((file: any, KEY) => {
                        console.log(file.name);
                        return (
                          <li key={KEY}>
                            <Base64Image className="fullImg" src={file.file} />
                            <span className="closeDiv">
                              <img
                                className="imgFirst"
                                src={Images.CloseChat}
                                alt={''}
                              />{' '}
                            </span>
                          </li>
                        );
                      })}
                    <li>
                      <img className="addMore" alt={''} src={Images.PlusAct} />
                    </li>
                  </ul>
                  {/* <InputEmoji cleanOnEnter placeholder="Type a message" /> */}
                  <TinyMCEEditor
                    value={sendMessageData.message || ''}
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
                </div>
              </div>
            </div>
          )}
          <div className="type_msg">
            <TinyMCEEditor
              value={sendMessageData.message || ''}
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
