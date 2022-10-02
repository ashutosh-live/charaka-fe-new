import { Link } from 'react-router-dom';
import { useEffect, useState, useRef } from 'react';
import io from 'socket.io-client';
import { Base64Image, S3UserImage } from '../../helper';
import { useAppDispatch, useAppSelector } from '../../hooks';
import format from 'date-fns/format';
import * as Images from '../../assets/images';
import { ChatUser } from '../../utils/types';
import { DEFAULT_DATE_FORMAT, DEFAULT_TIME_FORMAT } from '../../utils/constant';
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
import { saveAs } from 'file-saver';
import {
  setChatRoomList,
  setChatRoomUser,
  setActiveTabPropId,
  setShowChatBox,
  setSendMessageData,
  setOnlineUsers,
  setChatRoomDetails,
} from '../../slices/chat';

const ChatPopUp = () => {
  const token = useAppSelector((state) => state.auth.userDetails?.token);
  const authUser = useAppSelector((state) => state.auth.userDetails);
  const {
    chatRoomUser,
    chatRoomList,
    activeTabPropId,
    sendMessageData,
    onlineUsers,
    showChatBox,
    chatRoomDetails,
  } = useAppSelector((state) => state.chat);
  const [socket, setSocket] = useState<any>(null);
  //const [showChatBox, setShowChatBox] = useState(false);
  //const [chatRoomUser, setChatRoomUser] = useState<ChatUser>({});
  //const [chatRoomDetails, setChatRoomDetails] = useState<object[]>([]);
  //const [sendMessageData, setSendMessageData] = useState<SendMessage>({});
  const [searchVal, setSearchVal] = useState('');
  //const [chatRoomList, setChatRoomList] = useState<ChatUser[]>([]);
  //const [onlineUsers, setOnlineUsers] = useState<number[]>([]);
  //const [activeTabPropId, setActiveTabPropId] = useState(0);
  const [showUploadContainer, setShowUploadContainer] = useState(false);
  const [sendAttachments, setSendAttachments] = useState<object[]>([]);
  const dates = new Set();
  const socketUrl = process.env.SOCKET_URL;
  const chatScroll = useRef<HTMLDivElement>(null);
  const dispatch = useAppDispatch();

  useEffect(() => {
    const socketConnection = io(`${socketUrl}`, {
      transports: ['websocket'],
      query: { token: token },
    });

    setSocket(socketConnection);

    console.log('1');

    socketConnection.emit('getChatRoomList');
    // .on('getChatRoomList', (response: any) => {
    //   console.log(response.data);
    //   setChatRoomList(response.data);
    // });
    socketConnection.on('onlineUsersList', (response: any) => {
      console.log(response.data);
      dispatch(setOnlineUsers(response.data));
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    socket &&
      socket
        .on('getChatRoomList', (response: any) => {
          //setChatRoomList(response.data);
          dispatch(setChatRoomList(response.data));
        })
        .on('onlineUsersList', (response: any) => {
          dispatch(setOnlineUsers(response.data));
        })
        .on('getMessageByChatRoomIdSuccess', (response: any) => {
          dispatch(setChatRoomDetails(response.data));
        })
        .on('sendMessageToChatRoom', async (response: any) => {
          console.log(response);
          if (!response.error) {
            setShowUploadContainer(false);
            console.log(activeTabPropId, '**', response.data.userId);
            if (activeTabPropId == response.data.userId) {
              console.log(chatRoomDetails, '---');
              dispatch(setChatRoomDetails([...chatRoomDetails, response.data]));
              // setChatRoomDetails((chatRoomDetails) => [
              //   ...chatRoomDetails,
              //   response.data,
              // ]);
              console.log([...chatRoomDetails, response.data], '00000');
              const updatedChatRoomList = chatRoomList.map((obj) => {
                console.log(obj.userId, '===', response.data.userId);
                // 👇️ if id equals 2, update country property
                if (obj.userId === response.data.userId) {
                  return {
                    ...obj,
                    unreadCount: 0,
                    latestMessage: response.data.message,
                    lastUsedDate: response.data.createdAt,
                  };
                }
                // 👇️ otherwise return object as is
                return obj;
              });
              //setChatRoomList(updatedChatRoomList);
              dispatch(setChatRoomList(updatedChatRoomList));
              console.log(updatedChatRoomList, '&&&&');
            } else {
              socket
                .emit('getChatRoomList')
                .on('getChatRoomList', (response: any) => {
                  //setChatRoomList(response.data);
                  dispatch(setChatRoomList(response.data));
                });
            }
            // socket.emit('getChatRoomList');
            //chatScroll.current && chatScroll.current.scrollIntoView({});
          }
          //chatScroll.current && chatScroll.current.scrollIntoView({});
        });
    // eslint-disable-next-line react-hooks/exhaustive-deps
    //}, [socket]);
  }, [socket]);

  const handleChatClick = (userObj: ChatUser) => {
    socket &&
      socket.emit('getMessageByChatRoomId', {
        chatRoomId: userObj.chatRoomId,
      });
    dispatch(setShowChatBox(true));
    dispatch(setChatRoomUser(userObj));
    dispatch(setActiveTabPropId(userObj.userId));
    dispatch(
      setSendMessageData({
        ...sendMessageData,
        ['chatRoomId']: userObj.chatRoomId,
        ['recieverId']: userObj.userId,
      })
    );

    if (userObj.chatRoomId && userObj.chatRoomId > 0) {
      socket.emit('joinRoom', { chatRoomId: userObj.chatRoomId });
    }
  };

  const handleSendMessage = () => {
    console.log(sendMessageData);
    if (
      (sendMessageData.message && sendMessageData.message.trim().length > 0) ||
      sendMessageData.chatRoomFiles.length > 0
    ) {
      setSendMessageData({
        ...sendMessageData,
        ['recieverId']: chatRoomUser.userId,
        ['chatRoomId']: chatRoomUser.chatRoomId,
      });
      console.log('I in ');
      socket
        .emit('sendMessageToChatRoom', sendMessageData)
        .once('sendMessageToSender', (response: any) => {
          console.log('*');
          if (!response.error) {
            dispatch(
              setSendMessageData({
                ...sendMessageData,
                ['message']: '',
                ['chatRoomFiles']: [],
                ['chatRoomId']: response.data.chatRoomId,
              })
            );
            dispatch(setChatRoomDetails([...chatRoomDetails, response.data]));
            // setChatRoomUser({
            //   ...chatRoomUser,
            //   ['chatRoomId']: response.data.chatRoomId,
            // });
            !chatRoomUser.chatRoomId &&
              dispatch(setChatRoomUser(response.data));
            setShowUploadContainer(false);
            socket &&
              socket
                .emit('getMessageByChatRoomId', {
                  chatRoomId: response.data.chatRoomId,
                })
                .emit('getChatRoomList');
          }
          //chatScroll.current && chatScroll.current.scrollIntoView({});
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
    dispatch(
      setSendMessageData({
        ...sendMessageData,
        ['message']: text,
      })
    );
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
  const uploadFiles1 = (event: React.ChangeEvent<HTMLInputElement>) => {
    alert('test');
    console.log('test11');
    setShowUploadContainer(true);
    const chatRoomFiles = [...event.currentTarget.files].map((file) => ({
      file,
      name: file.name,
      type: file.type,
      size: file.size,
    }));
    setSendAttachments(chatRoomFiles);
    dispatch(
      setSendMessageData({
        ...sendMessageData,
        ['chatRoomFiles']: chatRoomFiles,
      })
    );
  };
  //to add more files
  const addUploadFiles = (event: React.ChangeEvent<HTMLInputElement>) => {
    const chatRoomFiles = [...event.currentTarget.files].map((file) => ({
      file,
      name: file.name,
      type: file.type,
      size: file.size,
    }));
    const mergesFiles = [...sendAttachments, ...chatRoomFiles];
    setSendAttachments(mergesFiles);
    dispatch(
      setSendMessageData({
        ...sendMessageData,
        ['chatRoomFiles']: mergesFiles,
      })
    );
  };
  //delete file from the attachment
  const deleteFile = (index: number) => {
    sendAttachments.splice(index, 1);
    setSendAttachments([...sendAttachments]);
  };

  const downloadImage = (image: any) => {
    saveAs(
      process.env.S3_BASE_URL + '/' + image.fileName.trim(),
      image.originalName
    ); // Put your image url here.
  };

  const downloadFile = (file: any) => {
    saveAs(
      process.env.S3_BASE_URL + '/' + file.fileName.trim(),
      file.originalName
    ); // Put your image url here.
  };
  //console.log(onlineUsers);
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
                  const filesArray = obj.file && JSON.parse(obj.file);
                  return (
                    <>
                      {dates.has(dateNum) ? null : renderDate(obj, dateNum)}
                      {filesArray && filesArray.images && (
                        <li
                          className={
                            obj.userId == authUser?.id ? ' rightMeassage' : ''
                          }
                        >
                          <div className="user-chat-content imageUplaodSec-New">
                            <div className="element-wrap">
                              <div className="file-first-col">
                                <ul className="imagefiles">
                                  {filesArray.images.map(
                                    (image: any, index: number) => {
                                      return (
                                        <li key={index}>
                                          <div className="pictureFile">
                                            <img
                                              src={`${
                                                process.env.S3_BASE_URL
                                              }/${image.fileName.trim()}`}
                                              alt={image.fileName}
                                              onClick={() =>
                                                downloadImage(image)
                                              }
                                              aria-hidden={true}
                                            />
                                            {/* <div className="imgDownload">
                                              <img
                                                src={Images.ChatDownlaod}
                                                alt=""
                                                onClick={() =>
                                                  downloadImage(image)
                                                }
                                                aria-hidden={true}
                                              />
                                            </div> */}
                                          </div>
                                        </li>
                                      );
                                    }
                                  )}
                                </ul>
                              </div>
                            </div>
                          </div>
                        </li>
                      )}
                      {filesArray &&
                        filesArray.files &&
                        filesArray.files.map((file: any, index: number) => {
                          return (
                            <li
                              key={index}
                              className={
                                obj.userId == authUser?.id
                                  ? 'user-chat-content rightMeassage'
                                  : 'user-chat-content'
                              }
                            >
                              <div className="element-wrap">
                                <div className="file-first-col">
                                  <div className="fileIcon">
                                    <img
                                      src={Images.ChatFilesIcon}
                                      alt=""
                                      onClick={() => downloadFile(file)}
                                      aria-hidden={true}
                                    />
                                  </div>
                                  <div className="fileName">
                                    <span>{file.originalName}</span>
                                    {/* <strong>12.5 MB</strong> */}
                                  </div>
                                </div>
                                {/* <div className="fileDownload">
                                  <img src={Images.ChatDownlaod} alt="" />
                                </div> */}
                              </div>
                            </li>
                          );
                        })}
                      {obj.message != '' && (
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
                      )}
                    </>
                  );
                })}
              <li ref={chatScroll}></li>
            </ul>
          </div>
          {showUploadContainer && (
            <div className="uploadContainer">
              <div className="fullLeft-view">
                <div className="sliderFull-View">
                  <Link to="javascript:void(0);" className="slideClose">
                    <img
                      src={Images.CloseChat}
                      alt={''}
                      onClick={() => setShowUploadContainer(false)}
                      aria-hidden={true}
                    />
                  </Link>
                  <div className="sliderMiddle">
                    <div className="scrollImageSection">
                      {sendAttachments &&
                        sendAttachments.map((file: any, KEY) => {
                          if (file.type.includes('image')) {
                            return (
                              <Base64Image
                                key={KEY}
                                className="fullImg"
                                src={file.file}
                              />
                            );
                          } else {
                            return <img src={Images.DocImage} alt="" />;
                          }
                        })}
                    </div>
                  </div>
                  <ul className="galleryAction">
                    {sendAttachments &&
                      sendAttachments.map((file: any, index) => {
                        console.log(index);
                        return (
                          <li key={index}>
                            {file.type.includes('image') && (
                              <Base64Image
                                className="fullImg"
                                src={file.file}
                              />
                            )}
                            {!file.type.includes('image') && (
                              <img src={Images.DocSmallThumbnail} alt="" />
                            )}

                            <span className="closeDiv">
                              <img
                                className="imgFirst"
                                src={Images.CloseChat}
                                alt={'' + index}
                                onClick={() => deleteFile(index)}
                                aria-hidden={true}
                              />{' '}
                            </span>
                          </li>
                        );
                      })}
                    <li>
                      <label htmlFor="formFile">
                        <img
                          className="addMore"
                          alt={''}
                          src={Images.PlusAct}
                        />
                        <input
                          className=""
                          type="file"
                          multiple={true}
                          id="formFile"
                          style={{ display: 'none' }}
                          onChange={addUploadFiles}
                          accept="/*"
                        />
                      </label>
                    </li>
                  </ul>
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
                {!showUploadContainer && (
                  <li>
                    <label htmlFor="formFile">
                      <img src={Images.AttachIcon} alt="" className="" />
                      <input
                        type="file"
                        multiple={true}
                        id="formFile"
                        style={{ display: 'none' }}
                        onChange={uploadFiles1}
                        accept="/*"
                      />
                    </label>
                  </li>
                )}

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
