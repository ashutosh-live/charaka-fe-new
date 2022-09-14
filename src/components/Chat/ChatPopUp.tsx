import { Link } from 'react-router-dom';
import { useEffect } from 'react';
import { useAppDispatch, useAppSelector } from '../../hooks';
import * as Images from '../../assets/images';
import {
  connectSocket,
  getUserList,
  getChatRoomInfo,
  openChatBox,
  clearState,
  createChatRoom,
} from '../../slices/chat';

interface ChatPopUp {
  handleClose: VoidFunction;
}

const ChatPopUp = ({ handleClose }: ChatPopUp) => {
  const chatState = useAppSelector((state) => state.chat);
  const dispatch = useAppDispatch();
  useEffect(() => {
    // Update the document title using the browser API
    dispatch(connectSocket());
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  chatState.socket.emit('getChatRooms', {
    body: {
      chatRoomType: 1,
    },
  });
  chatState.socket.emit('getUsers', {
    body: {
      includeLoggedInUser: false,
    },
  });
  // chatState.socket.on('getChatRooms', (chatRoomList: any) => {
  //   dispatch(getChatRoomList(chatRoomList));
  // });
  chatState.socket.on('getUsers', (userList: any) => {
    dispatch(getUserList(userList));
  });
  chatState.socket.on('createChatRoom', (res: any) => handleChatRoom(res));
  chatState.socket.on('updatedUserStatus', () => updatedUserStatus());

  const handleChatRoom = (res: any) => {
    //this.props.common.removeNotification();
    if (res && res.error != true) {
      dispatch(getChatRoomInfo(res));
      if (
        res &&
        res.data &&
        res.data.chatRoomTypeId &&
        res.data.chatRoomTypeId == 2
      ) {
        if (res.data.newChatRoom) {
          // this.props.common.notify(
          //   'A new chat room named "' +
          //     res.data.chatRoomName +
          //     '" has been created',
          //   'success'
          // );
          dispatch(openChatBox());
          chatState.socket.emit('updateReadStatusByChatRoomId', {
            body: { chatRoomId: res.data.chatRoomId },
          });
          dispatch(clearState());
        } else {
          // this.props.common.notify(
          //   'A chat room named "' +
          //     res.data.chatRoomName +
          //     '" already exists with same set of users',
          //   'error'
          // );
        }
      } else {
        dispatch(openChatBox());
        chatState.socket.emit('updateReadStatusByChatRoomId', {
          body: { chatRoomId: res.data.chatRoomId },
        });
        dispatch(clearState());
      }
    } else {
      //this.props.common.notify(res.msg, 'error');
    }
  };
  const updatedUserStatus = () => {
    chatState.socket.emit('getUsers', {
      body: { bohTeam: 0, myTeam: 1, includeLoggedInUser: false },
    });
  };

  const handleOpenChatBox = (userId: number, chatRoomType: number) => {
    const chatRoomDescription = 'CR Decription ' + userId;
    const chatRoomName = 'CR Name ' + userId;
    dispatch(
      createChatRoom(chatRoomDescription, chatRoomName, [userId], chatRoomType)
    );
  };

  const handleCreateChatRoom = (chatRoomType: number) => {
    //this.props.common.removeNotification();
    const chatRoomName = chatState.chatRoomName;
    if (chatRoomName && chatRoomName.trim() != '') {
      dispatch(
        createChatRoom(
          chatState.chatRoomDescription,
          chatState.chatRoomName,
          chatState.selectedUserId,
          chatRoomType
        )
      );
      this.props.chatAction.createChatRoom(
        this.state.chatRoomDescription,
        this.state.chatRoomName,
        this.state.selectedUserId,
        chatRoomType,
        auctionId
      );
    } else {
      this.props.common.notify('Please fill the required fields', 'error');
    }
  };
  return (
    <div
      className="modal fade chatBlock-container"
      id="exampleModal"
      tabIndex={-1}
      aria-labelledby="exampleModalLabel"
      aria-hidden="true"
    >
      <div className="modal-dialog">
        <div className="modal-content">
          <div className="modal-body">
            <div className="chat-Listing-block">
              <div className="modal-header">
                <div className="chat-header">
                  <h3>WEHELP</h3>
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
                  <input type="text" placeholder="Search" />
                </div>
                <ul className="nav nav-tabs" id="myTab" role="tablist">
                  <li className="nav-item" role="presentation">
                    <button
                      className="nav-link active"
                      id="home-tab"
                      data-bs-toggle="tab"
                      data-bs-target="#home"
                      type="button"
                      role="tab"
                      aria-controls="home"
                      aria-selected="true"
                    >
                      <img src={Images.ClockIcon} alt="" className="" />
                    </button>
                  </li>
                  <li className="nav-item" role="presentation">
                    <button
                      className="nav-link"
                      id="profile-tab"
                      data-bs-toggle="tab"
                      data-bs-target="#profile"
                      type="button"
                      role="tab"
                      aria-controls="profile"
                      aria-selected="false"
                    >
                      <img src={Images.ClockIcon} alt="" className="" />
                    </button>
                  </li>
                  <li className="nav-item" role="presentation">
                    <button
                      className="nav-link"
                      id="contact-tab"
                      data-bs-toggle="tab"
                      data-bs-target="#contact"
                      type="button"
                      role="tab"
                      aria-controls="contact"
                      aria-selected="false"
                    >
                      <img src={Images.ClockIcon} alt="" className="" />
                    </button>
                  </li>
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
                </ul>
                <div className="tab-content" id="myTabContent">
                  <div
                    className="tab-pane fade show active"
                    id="home"
                    role="tabpanel"
                    aria-labelledby="home-tab"
                  >
                    <ul className="chat-listing-section">
                      <li>
                        <div className="chatUser-info">
                          <div className="status-badge active">
                            <img src={Images.UserImage} alt="" className="" />
                          </div>
                          <div className="status-content">
                            <span>Michael Harris</span>
                            <p>how are you</p>
                            <i>7/4/22 1:35 PM</i>
                          </div>
                          <div className="notification-count">7</div>
                        </div>
                      </li>
                      <li>
                        <div className="chatUser-info">
                          <div className="status-badge active">
                            <img src={Images.UserImage} alt="" className="" />
                          </div>
                          <div className="status-content">
                            <span>Steve Jobas</span>
                            <p>how are you</p>
                            <i>7/4/22 1:35 PM</i>
                          </div>
                          <div className="notification-count">7</div>
                        </div>
                      </li>
                      <li>
                        <div className="chatUser-info">
                          <div className="status-badge active">
                            <img src={Images.UserImage} alt="" className="" />
                          </div>
                          <div className="status-content">
                            <span>Margaret</span>
                            <p>how are you</p>
                            <i>7/4/22 1:35 PM</i>
                          </div>
                          <div className="notification-count">7</div>
                        </div>
                      </li>
                      <li className="active">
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
                      </li>
                      <li>
                        <div className="chatUser-info">
                          <div className="status-badge active">
                            <img src={Images.UserImage} alt="" className="" />
                          </div>
                          <div className="status-content">
                            <span>O'Connor</span>
                            <p>how are you</p>
                            <i>7/4/22 1:35 PM</i>
                          </div>
                          <div className="notification-count">7</div>
                        </div>
                      </li>
                      <li>
                        <div className="chatUser-info">
                          <div className="status-badge active">
                            <img src={Images.UserImage} alt="" className="" />
                          </div>
                          <div className="status-content">
                            <span>Tremblay</span>
                            <p>how are you</p>
                            <i>7/4/22 1:35 PM</i>
                          </div>
                          <div className="notification-count">7</div>
                        </div>
                      </li>
                      <li>
                        <div className="chatUser-info">
                          <div className="status-badge active">
                            <img src={Images.UserImage} alt="" className="" />
                          </div>
                          <div className="status-content">
                            <span>Anderson</span>
                            <p>how are you</p>
                            <i>7/4/22 1:35 PM</i>
                          </div>
                          <div className="notification-count">7</div>
                        </div>
                      </li>
                      <li>
                        <div className="chatUser-info">
                          <div className="status-badge active">
                            <img src={Images.UserImage} alt="" className="" />
                          </div>
                          <div className="status-content">
                            <span>Roy</span>
                            <p>how are you</p>
                            <i>7/4/22 1:35 PM</i>
                          </div>
                          <div className="notification-count">7</div>
                        </div>
                      </li>
                      <li>
                        <div className="chatUser-info">
                          <div className="status-badge active">
                            <img src={Images.UserImage} alt="" className="" />
                          </div>
                          <div className="status-content">
                            <span>Smith</span>
                            <p>how are you</p>
                            <i>7/4/22 1:35 PM</i>
                          </div>
                          <div className="notification-count">7</div>
                        </div>
                      </li>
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
            <div className="chat-detail-container">
              <Link
                to="#"
                className="closeChat"
                data-bs-dismiss="modal"
                aria-label="Close"
              >
                <img
                  src={Images.CloseChat}
                  alt=""
                  className=""
                  aria-hidden="true"
                  onClick={handleClose}
                />
              </Link>
              <div className="chating-header">
                <h3>Williams</h3>
                <ul className="chatRight">
                  <li>
                    <Link to="javascript:void(0);">
                      <span>
                        <img
                          src={Images.CallIcon}
                          alt=""
                          className="imgFirst"
                        />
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
                        <img
                          src={Images.VideoIcon}
                          alt=""
                          className="imgFirst"
                        />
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
                  <li>
                    <div className="status-badge">
                      <img src={Images.UserImage} alt="" className="" />
                    </div>
                    <div className="status-content">
                      <div className="received_withd_msg">
                        <p>
                          tempor incididunt ut labore et dolore magna aliqua. Ut
                          enim ad minim veniam
                        </p>
                        <span className="time_date"> 4:16 PM | August 10</span>
                      </div>
                    </div>
                  </li>
                  <li className="rightMeassage">
                    <div className="status-badge rightSet">
                      <img src={Images.UserImage} alt="" className="" />
                    </div>
                    <div className="status-content">
                      <div className="received_withd_msg">
                        <p>
                          print, and publishing industries for previewing
                          layouts and visual mockups.
                        </p>
                        <span className="time_date"> 4:16 PM | August 10</span>
                      </div>
                    </div>
                  </li>
                  <li>
                    <div className="status-badge">
                      <img src={Images.UserImage} alt="" className="" />
                    </div>
                    <div className="status-content">
                      <div className="received_withd_msg">
                        <p>Ut enim ad minim veniam</p>
                        <span className="time_date"> 4:16 PM | August 10</span>
                      </div>
                    </div>
                  </li>
                  <li className="rightMeassage">
                    <div className="status-badge rightSet">
                      <img src={Images.UserImage} alt="" className="" />
                    </div>
                    <div className="status-content">
                      <div className="received_withd_msg">
                        <p>origins, as well as a random</p>
                        <span className="time_date"> 4:16 PM | August 10</span>
                      </div>
                    </div>
                  </li>
                  <li>
                    <div className="status-badge">
                      <img src={Images.UserImage} alt="" className="" />
                    </div>
                    <div className="status-content">
                      <div className="received_withd_msg">
                        <p>
                          Giving information on its origins, as well as a random
                        </p>
                        <span className="time_date"> 4:16 PM | August 10</span>
                      </div>
                    </div>
                  </li>
                  <li className="rightMeassage">
                    <div className="status-badge rightSet">
                      <img src={Images.UserImage} alt="" className="" />
                    </div>
                    <div className="status-content">
                      <div className="received_withd_msg">
                        <p>
                          You signed out of your account It's a good idea to
                          close all browser windows.
                        </p>
                        <span className="time_date"> 4:16 PM | August 10</span>
                      </div>
                    </div>
                  </li>
                  <li>
                    <div className="chat-day-title">
                      <span className="title">Today</span>
                    </div>
                  </li>
                  <li>
                    <div className="status-badge">
                      <img src={Images.UserImage} alt="" className="" />
                    </div>
                    <div className="status-content">
                      <div className="received_withd_msg">
                        <p>
                          Reference site about Lorem Ipsum, giving information
                          on its origins, as well as a random
                        </p>
                        <span className="time_date"> 4:16 PM | August 10</span>
                      </div>
                    </div>
                  </li>
                  <li>
                    <div className="status-badge">
                      <img src={Images.UserImage} alt="" className="" />
                    </div>
                    <div className="status-content">
                      <div className="received_withd_msg">
                        <p>
                          tempor incididunt ut labore et dolore magna aliqua. Ut
                          enim ad minim veniam
                        </p>
                        <span className="time_date"> 4:16 PM | August 10</span>
                      </div>
                    </div>
                  </li>
                  <li className="rightMeassage">
                    <div className="status-badge rightSet">
                      <img src={Images.UserImage} alt="" className="" />
                    </div>
                    <div className="status-content">
                      <div className="received_withd_msg">
                        <p>
                          print, and publishing industries for previewing
                          layouts and visual mockups.
                        </p>
                        <span className="time_date"> 4:16 PM | August 10</span>
                      </div>
                    </div>
                  </li>
                  <li>
                    <div className="status-badge">
                      <img src={Images.UserImage} alt="" className="" />
                    </div>
                    <div className="status-content">
                      <div className="received_withd_msg">
                        <p>Ut enim ad minim veniam</p>
                        <span className="time_date"> 4:16 PM | August 10</span>
                      </div>
                    </div>
                  </li>
                  <li>
                    <div className="status-badge">
                      <img src={Images.UserImage} alt="" className="" />
                    </div>
                    <div className="status-content">
                      <div className="received_withd_msg">
                        <p>
                          tempor incididunt ut labore et dolore magna aliqua. Ut
                          enim ad minim veniam
                        </p>
                        <span className="time_date"> 4:16 PM | August 10</span>
                      </div>
                    </div>
                  </li>
                  <li className="rightMeassage">
                    <div className="status-badge rightSet">
                      <img src={Images.UserImage} alt="" className="" />
                    </div>
                    <div className="status-content">
                      <div className="received_withd_msg">
                        <p>
                          print, and publishing industries for previewing
                          layouts and visual mockups.
                        </p>
                        <span className="time_date"> 4:16 PM | August 10</span>
                      </div>
                    </div>
                  </li>
                  <li>
                    <div className="status-badge">
                      <img src={Images.UserImage} alt="" className="" />
                    </div>
                    <div className="status-content">
                      <div className="received_withd_msg">
                        <p>Ut enim ad minim veniam</p>
                        <span className="time_date"> 4:16 PM | August 10</span>
                      </div>
                    </div>
                  </li>
                </ul>
              </div>
              <div className="type_msg">
                <textarea
                  type="text"
                  className="write_msg"
                  placeholder="Type a message"
                ></textarea>
                <div className="input_msg_write">
                  <ul className="action-Icon">
                    <li>
                      <img src={Images.SmileIcon} alt="" className="" />
                    </li>
                    <li>
                      <img src={Images.AttachIcon} alt="" className="" />
                    </li>
                    <li>
                      <img src={Images.SendIcon} alt="" className="" />
                    </li>
                  </ul>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
export default ChatPopUp;
