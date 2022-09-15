import { Link } from 'react-router-dom';
import { useEffect, useState } from 'react';
import io from 'socket.io-client';
import format from 'date-fns/format';

import { useAppDispatch, useAppSelector } from '../../hooks';
import * as Images from '../../assets/images';
import { getChatRoomList } from '../../slices/chat';
import { DEFAULT_DATE_FORMAT } from '../../utils/constant';

const ChatPopUp = () => {
  const { chatRoomList } = useAppSelector((state) => state.chat);
  const token = useAppSelector((state) => state.auth.userDetails?.token);
  const dispatch = useAppDispatch();

  const [socket, setSocket] = useState<any>(null);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/rules-of-hooks
    const socketConnection = io(`http://localhost:4000`, {
      transports: ['websocket'],
      query: { token: token },
    });
    setSocket(socketConnection);
    return () => {
      socketConnection.close();
      setSocket(socketConnection);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [setSocket]);

  useEffect(() => {
    console.log(socket);
    socket &&
      socket.on('getChatRoomList', (response: any) => {
        if (!response.error) {
          dispatch(getChatRoomList(response.data));
        }
      });
  });
  // socketObj &&
  //   socketObj.socket.on('errorHandler', (response: any) => {
  //     console.log(response);
  //   });
  return (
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
          {/* <ul className="nav nav-tabs" id="myTab" role="tablist">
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
                  chatRoomList.map((obj, key) => {
                    return (
                      <li key={key}>
                        <div className="chatUser-info">
                          <div
                            className={
                              obj.isUserOnline && obj.unreadCount === 1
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
                            <i>
                              {obj.lastUsedDate &&
                                format(+obj.lastUsedDate, DEFAULT_DATE_FORMAT)}
                            </i>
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
        <div className="chating-header">
          <h3>Williams</h3>
          <ul className="chatRight">
            <li>
              <Link to="javascript:void(0);">
                <span>
                  <img src={Images.CallIcon} alt="" className="imgFirst" />
                  <img src={Images.CallIconHover} alt="" className="imgHover" />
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
            <li>
              <div className="status-badge">
                <img src={Images.UserImage} alt="" className="" />
              </div>
              <div className="status-content">
                <div className="received_withd_msg">
                  <p>
                    tempor incididunt ut labore et dolore magna aliqua. Ut enim
                    ad minim veniam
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
                    print, and publishing industries for previewing layouts and
                    visual mockups.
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
                  <p>Giving information on its origins, as well as a random</p>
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
                    You signed out of your account It's a good idea to close all
                    browser windows.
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
                    Reference site about Lorem Ipsum, giving information on its
                    origins, as well as a random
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
                    tempor incididunt ut labore et dolore magna aliqua. Ut enim
                    ad minim veniam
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
                    print, and publishing industries for previewing layouts and
                    visual mockups.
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
                    tempor incididunt ut labore et dolore magna aliqua. Ut enim
                    ad minim veniam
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
                    print, and publishing industries for previewing layouts and
                    visual mockups.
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
  );
};
export default ChatPopUp;
