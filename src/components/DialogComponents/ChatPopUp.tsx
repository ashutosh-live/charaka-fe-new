/* eslint-disable jsx-a11y/label-has-associated-control */
import { Link } from 'react-router-dom';
import { useEffect, useState, useRef } from 'react';
import io from 'socket.io-client';
import { Base64Image, S3UserImage } from '../../helper';
import { useAppDispatch, useAppSelector } from '../../hooks';
import format from 'date-fns/format';
import * as Images from '../../assets/images';
import { ChatUser } from '../../utils/types';
import { Tooltip } from '@mui/material';
import {
  DEFAULT_DATE_FORMAT,
  DEFAULT_DATE_TIME_FORMAT,
  DEFAULT_TIME_FORMAT,
} from '../../utils/constant';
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
  setLatestMessage,
  setSocketConnection,
  createChatGroup,
  setChatGroupInChatList,
  addUserInChatGroup,
  setChatRoomUserId,
} from '../../slices/chat';
import auth from '../../slices/auth';

const ChatPopUp = () => {
  const dispatch = useAppDispatch();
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
  const [searchVal, setSearchVal] = useState('');
  const [showUploadContainer, setShowUploadContainer] = useState(false);
  const [sendAttachments, setSendAttachments] = useState<object[]>([]);
  const dates = new Set();
  const socketUrl = process.env.SOCKET_URL;
  const chatScroll = useRef<HTMLDivElement>(null);
  const [addPeople, setAddPeople] = useState<boolean>(false);
  const [groupChatUsers, setGroupChatUsers] = useState<any[]>([]);

  useEffect(() => {
    const socketConnection = io(`${socketUrl}`, {
      transports: ['websocket'],
      query: { token: token },
    });

    setSocket(socketConnection);
    dispatch(setSocketConnection(socketConnection));

    socketConnection.on('onlineUsersList', (response: any) => {
      dispatch(setOnlineUsers(response.data));
    });
    socketConnection
      .emit('getChatRoomList')
      .on('getChatRoomList', (response: any) => {
        dispatch(setChatRoomList(response.data));
      });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    socket &&
      socket.on('onlineUsersList', (response: any) => {
        dispatch(setOnlineUsers(response.data));
      });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [chatRoomDetails, chatRoomList, activeTabPropId, socket]);

  useEffect(() => {
    socket &&
      socket.on('sendMessageToChatRoom', async (response: any) => {
        console.log('---I am in sendMessageToChatRoom---');
        console.log(response);
        if (!response.error) {
          setShowUploadContainer(false);
          dispatch(setLatestMessage(response.data));
        }
      });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [socket]);

  useEffect(() => {
    socket &&
      socket.once('getChatRoomList', (response: any) => {
        dispatch(setChatRoomList(response.data));
      });
    socket &&
      socket.once('getMessageByChatRoomIdSuccess', (response: any) => {
        dispatch(setChatRoomDetails(response.data, response.messageData));
      });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [chatRoomDetails, activeTabPropId]);

  const handleChatClick = (userObj: ChatUser) => {
    socket &&
      socket.emit('getMessageByChatRoomId', {
        chatRoomId: userObj.chatRoomId,
      });
    setShowUploadContainer(false);
    setSendAttachments([]);
    dispatch(setSendMessageData({}));
    dispatch(setShowChatBox(true));
    dispatch(setChatRoomUser(userObj));
    dispatch(setActiveTabPropId(userObj.userId.toString()));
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
    if (
      (sendMessageData.message && sendMessageData.message.trim().length > 0) ||
      sendMessageData.chatRoomFiles.length > 0
    ) {
      setSendMessageData({
        ...sendMessageData,
        ['recieverId']: chatRoomUser.userId,
        ['chatRoomId']: chatRoomUser.chatRoomId,
      });
      socket
        .emit('sendMessageToChatRoom', sendMessageData)
        .once('sendMessageToSender', (response: any) => {
          if (!response.error) {
            dispatch(
              setSendMessageData({
                ...sendMessageData,
                ['message']: '',
                ['chatRoomFiles']: [],
                ['chatRoomId']: response.data.chatRoomId,
              })
            );
            dispatch(
              setChatRoomDetails(
                [...chatRoomDetails, response.data],
                response.messageData
              )
            );
            console.log(response.data.chatRoomId);
            response.data.chatRoomId &&
              dispatch(setChatRoomUserId(response.data.chatRoomId));
            setShowUploadContainer(false);
            dispatch(setLatestMessage(response.data));
          }
          //chatScroll.current && chatScroll.current.scrollIntoView({});
        })
        .emit('getChatRoomList');
    }
  };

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

  const handleAddPeople = () => {
    chatRoomUser.chatRoomType != 1 && setGroupChatUsers([chatRoomUser]);
    setAddPeople(true);
  };

  const handleCloseAddPeople = () => {
    setAddPeople(false);
    setGroupChatUsers([]);
  };

  const onChangeCheckBox = (
    event: React.ChangeEvent<HTMLInputElement>,
    userObj: any
  ) => {
    if (event.currentTarget.checked) {
      setGroupChatUsers([...groupChatUsers, userObj]);
    } else {
      removeGroupUser(userObj);
    }
  };

  const removeGroupUser = (userObj: any) => {
    setGroupChatUsers(
      groupChatUsers.filter((a) => a.userId !== userObj.userId)
    );
  };

  const handleCreateGroup = () => {
    console.log(groupChatUsers);
    chatRoomUser.chatRoomType != 1 &&
      (async () => {
        await dispatch(createChatGroup(groupChatUsers));
        await socket.once('createNewGroup', (response: any) => {
          if (response.data) {
            socket.emit('getChatRoomList');
            dispatch(setChatGroupInChatList(response.data));
          }
        });
      })();
    chatRoomUser.chatRoomType == 1 &&
      (async () => {
        const addUser = {
          data: groupChatUsers,
          chatRoomId: chatRoomUser.chatRoomId,
        };
        socket
          .emit('addUserInChatGroup', addUser)
          .once('addUserInChatGroup', (response: any) => {
            if (response.data) {
              socket.emit('getChatRoomList');
              dispatch(addUserInChatGroup(response.data));
            }
          });
      })();
    setAddPeople(false);
    setGroupChatUsers([]);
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
                            activeTabPropId == obj.userId.toString()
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
                              {obj.profilePic != '' && obj.profilePic != null && (
                                <S3UserImage
                                  user={{
                                    id: obj.userId,
                                    profileImage: obj.profilePic,
                                  }}
                                  className="img-fluid"
                                />
                              )}
                              {(obj.profilePic == '' ||
                                obj.profilePic == null ||
                                obj.chatRoomType == 1) && (
                                <img
                                  src={Images.UserImage}
                                  alt=""
                                  className=""
                                />
                              )}
                            </div>
                            <div className="status-content">
                              <Tooltip title={obj.firstName && obj.firstName}>
                                <span>{obj.firstName && obj.firstName}</span>
                              </Tooltip>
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
            <div className="chatHead-Top">
              <div className="status-badge">
                {/* <img className="img-circle" src="img/profile-big.jpg" alt="" /> */}
                {chatRoomUser.profilePic != '' &&
                  chatRoomUser.profilePic != null && (
                    <S3UserImage
                      user={{
                        id: chatRoomUser.userId,
                        profileImage: chatRoomUser.profilePic,
                      }}
                      className="img-fluid"
                    />
                  )}
                {(chatRoomUser.profilePic == '' ||
                  chatRoomUser.profilePic == null ||
                  chatRoomUser.chatRoomType == 1) && (
                  <img src={Images.UserImage} alt="" className="" />
                )}
              </div>
              <div
                className={
                  onlineUsers.includes(+chatRoomUser.userId)
                    ? 'chatName1 active'
                    : 'chatName1 inActive'
                }
              >
                <Tooltip
                  title={chatRoomUser.firstName && chatRoomUser.firstName}
                >
                  <label>
                    {chatRoomUser.firstName && chatRoomUser.firstName}
                  </label>
                </Tooltip>
                {chatRoomUser.userId.toString().split(',').length > 1 ? (
                  <span>
                    {chatRoomUser.userId.toString().split(',').length + 1}{' '}
                    participants
                  </span>
                ) : (
                  <span>
                    {onlineUsers.includes(+chatRoomUser.userId) &&
                      chatRoomUser.userId.toString().split(',').length + 1}{' '}
                    participants
                  </span>
                )}
              </div>
            </div>
            {/* <h3
              className={
                onlineUsers.includes(chatRoomUser.userId)
                  ? 'active'
                  : 'inActive'
              }
            >
              <Tooltip title={chatRoomUser.firstName && chatRoomUser.firstName}>
                <span>{chatRoomUser.firstName && chatRoomUser.firstName}</span>
              </Tooltip>
              <br />
              <span>
                {chatRoomUser.userId.toString().split(',').length > 0 &&
                  chatRoomUser.userId.toString().split(',').length + 1}{' '}
                participants
              </span>
            </h3> */}
            <ul className="chatRight">
              <li>
                <Link to="#">
                  <span onClick={handleAddPeople} aria-hidden={true}>
                    <img
                      src={Images.UserAddInChatIcon}
                      alt=""
                      className="imgFirst"
                    />
                    <img
                      src={Images.UserAddInChatIconHover}
                      alt=""
                      className="imgHover"
                    />
                  </span>
                </Link>
              </li>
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
              {/* <li>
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
              </li> */}
            </ul>
          </div>
          <div className="converstion-container">
            <ul className="converstion-listing">
              {chatRoomDetails &&
                chatRoomDetails.map((obj: any, key) => {
                  const dateNum = format(+obj.createdAt, DEFAULT_DATE_FORMAT);
                  const filesArray = obj.file && JSON.parse(obj.file);
                  const senderDetailsIndex = chatRoomList.findIndex(
                    (user) => user.userId == obj.userId
                  );
                  let senderProfilePic = '';
                  if (senderDetailsIndex > -1) {
                    senderProfilePic =
                      chatRoomList[senderDetailsIndex].profilePic;
                  }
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
                                  ? 'rightMeassage'
                                  : ''
                              }
                            >
                              <div className="user-chat-content">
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
                            {obj.userId == authUser?.id ? (
                              <>
                                <S3UserImage
                                  user={authUser}
                                  className="img-fluid"
                                />
                              </>
                            ) : senderProfilePic == '' ? (
                              <>
                                <img
                                  src={Images.UserImage}
                                  alt=""
                                  className=""
                                />
                              </>
                            ) : (
                              <>
                                <S3UserImage
                                  user={{
                                    id: obj.userId,
                                    profileImage: senderProfilePic,
                                  }}
                                  className="img-fluid"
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
                          if (
                            file.type.includes('image') &&
                            KEY == sendAttachments.length - 1
                          ) {
                            return (
                              <Base64Image
                                key={KEY}
                                className="fullImg"
                                src={file.file}
                              />
                            );
                          }
                          if (
                            !file.type.includes('image') &&
                            KEY == sendAttachments.length - 1
                          ) {
                            return (
                              <>
                                <img src={Images.DocImage} alt="" />
                                <label htmlfor="" className="docName">
                                  {file.fileName}
                                </label>
                              </>
                            );
                          }
                        })}
                    </div>
                  </div>
                  <ul className="galleryAction">
                    {sendAttachments &&
                      sendAttachments.map((file: any, index) => {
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
      {addPeople && (
        <div className="chatAddUser-Block">
          <div className="addUser-Window">
            <div className="addUserHeader">
              <h2>Add to Group</h2>
              <Link className="closeWindow" to="#">
                <img
                  src={Images.CloseChat}
                  alt={''}
                  onClick={handleCloseAddPeople}
                  aria-hidden={true}
                />
              </Link>
            </div>
            <ul className="userSelected-list">
              {groupChatUsers &&
                groupChatUsers.length > 0 &&
                groupChatUsers.map((obj, KEY) => {
                  if (obj.userId != activeTabPropId) {
                    return (
                      <li key={KEY}>
                        <Link className="removeUser" to="#">
                          <img
                            src={Images.CloseChat}
                            alt={''}
                            onClick={() => removeGroupUser(obj)}
                            aria-hidden={true}
                          />
                        </Link>
                        <div className="status-badge">
                          {obj.profilePic != '' && obj.profilePic != null && (
                            <S3UserImage
                              user={{
                                id: obj.userId,
                                profileImage: obj.profilePic,
                              }}
                              className="img-fluid"
                            />
                          )}
                          {obj.profilePic == '' ||
                            (obj.profilePic == null && (
                              <img src={Images.UserImage} alt="" className="" />
                            ))}
                        </div>
                        <label className="userName">
                          {obj.firstName && obj.firstName}{' '}
                          {obj.lastName && obj.lastName}
                        </label>
                      </li>
                    );
                  }
                })}
            </ul>
            <ul className="addUser-listing">
              {chatRoomList &&
                chatRoomList.length > 0 &&
                chatRoomList.map((obj, KEY) => {
                  const activeGrpIds = activeTabPropId.split(',');
                  if (
                    !activeGrpIds.includes(obj.userId.toString()) &&
                    obj.userId != authUser?.id &&
                    obj.chatRoomType != 1
                  ) {
                    return (
                      <li key={KEY}>
                        <div className="chatUser-info">
                          <div
                            className={
                              onlineUsers.includes(+obj.userId)
                                ? 'status-badge active'
                                : 'status-badge'
                            }
                          >
                            {obj.profilePic != '' && obj.profilePic != null && (
                              <S3UserImage
                                user={{
                                  id: obj.userId,
                                  profileImage: obj.profilePic,
                                }}
                                className="img-fluid"
                              />
                            )}
                            {obj.profilePic == '' ||
                              (obj.profilePic == null && (
                                <img
                                  src={Images.UserImage}
                                  alt=""
                                  className=""
                                />
                              ))}
                          </div>
                          <div className="status-content">
                            <span>
                              {obj.firstName && obj.firstName}{' '}
                              {obj.lastName && obj.lastName}
                            </span>
                          </div>
                          <div className="checkbox">
                            <input
                              type="checkbox"
                              name="selectedPeople"
                              id={obj.userId.toString()}
                              value={obj.userId}
                              checked={groupChatUsers.find(
                                (o) => o.userId === obj.userId
                              )}
                              onChange={(e) => onChangeCheckBox(e, obj)}
                            />
                            <label htmlFor={obj.userId.toString()}></label>
                          </div>
                        </div>
                      </li>
                    );
                  }
                })}
            </ul>
            <div className="doneBtn-block">
              <button
                type="button"
                value="Done"
                className="doneBtn"
                aria-hidden={true}
                onClick={() => handleCreateGroup()}
              >
                Done
              </button>
            </div>
          </div>
        </div>
      )}
      <div className="chatGroup-Name-Add-Delete">
          <div className="addUser-Window">
            <div className="groupHeader">
              <a className="closeWindow" href="javascript:void(0);"><img src="img/close-card.png" /></a>              
              <div className="status-badge">
                <img className="img-circle" src="img/profile-big.jpg" alt="" />                  
              </div>
              <div className="groupName">
                <a className="editName" href="javascript:void(0);"><img src="img/edit-icon.png" /></a>   
                <label>Add to Group 
                  
                </label>
                <span>Created by Martin</span>
              </div>              
            </div>  
            <div className="groupMemeber-list">
              <h3>6 Participants</h3>
            </div>           
            <ul className="current-User-listing">
              <li className="addUser">
                <div className="chatUser-info">
                  <div className="status-badge">
                    <img className="img-circle" src="img/adduser-icon.jpg" alt="" />                  
                  </div>
                  <div className="status-content">
                    <span>Add Participants</span>                                  
                  </div>                  
                </div>
              </li>
              <li>
                <div className="chatUser-info">
                  <div className="status-badge active">
                    <img className="img-circle" src="img/profile-big.jpg" alt="" />                  
                  </div>
                  <div className="status-content">
                    <span>Michael Harris</span>                                  
                  </div>
                  <div className="buttonSet">
                    <a href="javascript:void(0);">Remove</a>
                  </div>          
                </div>
              </li>
              <li>
                <div className="chatUser-info">
                  <div className="status-badge active">
                    <img className="img-circle" src="img/profile-big.jpg" alt="" />                  
                  </div>
                  <div className="status-content">
                    <span>Michael Harris</span>                                  
                  </div>
                  <div className="buttonSet">
                    <a href="javascript:void(0);">Remove</a>
                  </div>                     
                </div>
              </li>                          
              <li>
                <div className="chatUser-info">
                  <div className="status-badge active">
                    <img className="img-circle" src="img/profile-big.jpg" alt="" />                  
                  </div>
                  <div className="status-content">
                    <span>Michael Harris</span>                                  
                  </div>
                  <div className="buttonSet">
                    <a href="javascript:void(0);">Remove</a>
                  </div>                   
                </div>
              </li>
            </ul>            
          </div>
        </div>
    </div>
  );
};
export default ChatPopUp;
