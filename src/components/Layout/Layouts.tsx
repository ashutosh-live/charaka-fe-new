import React, { useState, useEffect, useRef } from 'react';
import { useLocation, Navigate, Outlet, Link, useNavigate } from 'react-router-dom';
import { useAppDispatch, useAppSelector } from '../../hooks';
import {
  AUTH_STATUS,
  getProjectSettings,
  logout,
  openDialog,
  pushAlertMessage,
  startAnimation,
  stopAnimation,
} from '../../slices';
import {
  clearStateAfterClose,
  setChatRoomList,
  setLatestMessage,
  setSocketConnection,
} from '../../slices/chat';
import { Copyright, Footer } from '.';
import * as Images from '../../assets/images';
import { S3UserImage } from '../../helper';
import { CHAT_POP_UP } from '../DialogComponents';
import { io } from 'socket.io-client';
import { getNotificationList } from '../../slices/notifications';
import * as MlService from '../../services/mlService';
export const BaseLayout = () => {
  const authStatus = useAppSelector((state) => state.auth.status);
  const location = useLocation();

  if (authStatus === AUTH_STATUS.SUCCESS) {
    // Redirect them to the /login page, but save the current location they were
    // trying to go to when they were redirected. This allows us to send them
    // along to that page after they login, which is a nicer user experience
    // than dropping them off on the home page.
    return <Navigate to="/" state={{ from: location }} replace />;
  }

  return (
    <>
      <section className="login-page min-vh-100 position-relative">
        <div className="overlay-section d-flex w-100 position-absolute top-0 end-0 start-0 bottom-0 flex-wrap">
          <div className="d-flex w-100 shapes--top">
            <div className="shape1" />
            <div className="shape2" />
            <div className="shape3" />
          </div>
          <div className="d-flex  w-100 shapes--bottom">
            <div className="shape4">
              <img src={Images.LeafPng} alt={''} />
            </div>
            <div className="shape5 ">
              <img src={Images.ShapesSvg} alt={''} />
            </div>
          </div>
        </div>
        <div className="login-page-inner  min-vh-100 d-flex align-items-center ">
          <div className="container-fluid">
            <div className="row">
              <div className="col-md-6">
                <Link
                  to={'/login'}
                  className={`logo-white ${location.pathname === '/login' ? 'disabled' : ''
                    }`}
                >
                  <img
                    src={Images.CharakaWhiteLogo}
                    alt="logo"
                    className="charaka-logo"
                  />
                </Link>
                <h1>
                  The <span>Live Green Co</span> is a foodtech company, with the
                  vision of accelerating the world's transition to healthy and
                  sustainable food using proprietary technology.
                </h1>
              </div>
              <div className="col-md-6">
                <Outlet />
              </div>
            </div>
          </div>
        </div>
        <Footer />
      </section>
    </>
  );
};

export const PrivateLayout = () => {
  type SearchResultType = {
    response: string;
    sources: string[];
  };
  const appName = 'charaka';
  const [buttonClick, toggleButton] = useState<boolean>(false);
  const [showChatPopUp, setShowChatPopUp] = useState(false);
  const [question, setQuestion] = useState<string>('');
  const [buttonSearchClick, setButtonSearchClick] = useState<boolean>(false);
  const [searchResult, setSearchResult] = useState<SearchResultType | null>(null); 
  const [userFullName, setUserFullName] = useState<string>('');
  const buttonRef = useRef<HTMLButtonElement>();
  const authStatus = useAppSelector((state) => state.auth.status);
  const user = useAppSelector((state) => state.auth.userDetails);
  const location = useLocation();
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const socketUrl = process.env.SOCKET_URL;
  const token = useAppSelector((state) => state.auth.userDetails?.token);
  const { notificationCount, socket, chatRoomList } = useAppSelector(
    (state) => state.chat
  );

  const { unreadListData } = useAppSelector(
    (state) => state.notifications
  );

  useEffect(() => {
    dispatch(getProjectSettings({ appName }));
    const socketConnection = io(`${socketUrl}`, {
      transports: ['websocket'],
      query: { token: token },
    });
    dispatch(setSocketConnection(socketConnection));
    socketConnection && socketConnection.emit('getChatRoomList');
    socketConnection &&
      socketConnection.on('sendMessageToChatRoom', async (response: any) => {
        if (!response.error) {
          dispatch(setLatestMessage(response.data));
        }
      });
  }, []);

  useEffect(() => {
    socket &&
      socket.on('getChatRoomList', (response: any) => {
        dispatch(setChatRoomList(response.data));
      });
    socket &&
      socket.on('sendMessageToChatRoom', async (response: any) => {
        if (!response.error) {
          dispatch(setLatestMessage(response.data));
        }
      });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [socket]);

  // useEffect(() => {
  //   async function getNotificationData() {
  //     await dispatch(getNotificationList())
  //   }
  //   getNotificationData()
  // }, [])

  useEffect(() => {
    if (buttonSearchClick) {  
      handleSearchApi(question)
    }
    else{
      dispatch(stopAnimation());
    }
  }, [buttonSearchClick])

  const dispatchNotificationList = () => {
    dispatch(getNotificationList());
  };

  useEffect(() => {
    // Dispatch the action immediately when the component mounts
    dispatchNotificationList();

    // Set up an interval to dispatch the action every 30 seconds
    const intervalId = setInterval(dispatchNotificationList, 30000);

    // Clean up the interval when the component unmounts
    return () => clearInterval(intervalId);
  }, [dispatch]);

  useEffect(() => {
    if (user) {
      setUserFullName(`${user.firstName ?? ''} ${user.lastName ?? ''}`);
    } else {
      setUserFullName(``);
    }
  }, [user]);

  if (authStatus === AUTH_STATUS.FAILED) {
    // Redirect them to the /login page, but save the current location they were
    // trying to go to when they were redirected. This allows us to send them
    // along to that page after they login, which is a nicer user experience
    // than dropping them off on the home page.
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  const logoutUser = (
    event: React.MouseEvent<HTMLButtonElement | HTMLAnchorElement>
  ) => {
    event.preventDefault();
    dispatch(clearStateAfterClose());
    dispatch(logout());
  };

  const handleButtonEvent = () => {
    toggleButton(!buttonClick);
  };

  const handleButtonEventData = () => {
    if (buttonClick && buttonRef) {
      try {
        buttonRef.current && buttonRef.current.click();
        toggleButton(!buttonClick);
      } catch (e) { }
    }
  };

  const openChatDialog = () => {
    dispatch(
      openDialog({
        config: CHAT_POP_UP,
        options: {
          close: () => {
            setShowChatPopUp(false);
          },
        },
      })
    );
  };



  const handleSearch = (e: React.ChangeEvent<HTMLInputElement>) => {
    setQuestion(e.target.value);
  };

  const handleSearchButton = () => {
    if (question.length <= 0) {
      dispatch(pushAlertMessage({
        type: 'error',
        message: 'Please enter a search query',
      }));
    } else {
      setButtonSearchClick(true);
    }

  }
  const parseAnswerToHTML = (text: string): string => {
    const lines = text.split('\n');
    let html = '';
    let inTable = false;
    let tableRows: string[] = [];

    for (const line of lines) {
      const trimmedLine = line.trim();
      if (trimmedLine.startsWith('|')) {
        if (!inTable) {
          inTable = true;
          tableRows = [];
        }
        tableRows.push(line);
      } else {
        if (inTable) {
          html += convertTableToHTML(tableRows);
          tableRows = [];
          inTable = false;
        }
        html += `${line}<br/>`;
      }
    }

    if (inTable) {
      html += convertTableToHTML(tableRows);
    }

    return html;
  };

  const convertTableToHTML = (rows: string[]): string => {
    let tableHtml = '<table style="border-collapse: collapse; width: 100%; margin: 20px 0;">';
    rows.forEach((row, index) => {
      const cells = row.split('|').map(cell => cell.trim().replace(/\*\*/g, '')).filter(cell => cell !== '');

      if (index === 0) {
        // Header row
        tableHtml += '<thead><tr>';
        cells.forEach(cell => {
          tableHtml += `<th style="border: 1px solid #ddd; padding: 8px; background-color: #f2f2f2;">${cell}</th>`;
        });
        tableHtml += '</tr></thead><tbody>';
      } else if (index === 1 && cells.every(cell => cell.replace(/[-\s]/g, '') === '')) {
        // Skip separator row
        return;
      } else {
        // Data row
        tableHtml += '<tr>';
        cells.forEach(cell => {
          tableHtml += `<td style="border: 1px solid #ddd; padding: 8px;">${cell}</td>`;
        });
        tableHtml += '</tr>';
      }
    });
    tableHtml += '</tbody></table>';
    return tableHtml;
  };

  const handleSearchApi = async (question: string) => {
    if (question.length) {
      //dispatch(hideOverlay());
      dispatch(startAnimation());
      const response = await MlService.getDocumentSearchData(question);
      if (response) {
        setSearchResult(response)
        // dispatch(hideOverlay());
        dispatch(stopAnimation());
      } else {
        dispatch(stopAnimation());
        dispatch(pushAlertMessage({
          type: 'error',
          message: 'Something went wrong!',
        }));
      }
    }

  };

  return (
    <>
      <header className="header--charaka bg-white">
        <nav className="navbar navbar-expand-lg navbar-light p-0">
          <div className="container-fluid">
            <Link to={'/'} className="navbar-brand p-0">
              <img
                src={Images.CharakaGreenLogo}
                alt="logo"
                className="charaka-logo"
              />
            </Link>
            <button
              className="navbar-toggler"
              type="button"
              data-bs-toggle="collapse"
              data-bs-target="#navbarSupportedContent"
              aria-controls="navbarSupportedContent"
              aria-expanded="false"
              aria-label="Toggle navigation"
              ref={buttonRef}
              onClick={handleButtonEvent}
            >
              <span className="navbar-toggler-icon" />
            </button>
            <div className="header-nav">
              <div
                className="collapse navbar-collapse"
                id="navbarSupportedContent"
              >
                <ul className="navbar-nav me-auto mb-lg-0">
                  <li className="nav-item">
                    <Link
                      to={'/addProduct'}
                      onClick={handleButtonEventData}
                      className={`nav-link ${location.pathname === '/addProduct' ? 'active' : ''
                        }`}
                    >
                      Add Product
                    </Link>
                  </li>
                  <li className="nav-item">
                    <Link
                      to={'/products'}
                      onClick={handleButtonEventData}
                      className={`nav-link ${location.pathname === '/products' ? 'active' : ''
                        }`}
                    >
                      My Products
                    </Link>
                  </li>
                  <li className="nav-item">
                    <Link
                      to={'/reports'}
                      onClick={handleButtonEventData}
                      className={`nav-link ${location.pathname === '/reports' ? 'active' : ''
                        }`}
                    >
                      Reports
                    </Link>
                  </li>
                </ul>
              </div>
            </div>

            <div className="search-bar position-relative">
              <input type="text" placeholder="Document Search" onChange={handleSearch} value={question} />
              <button onClick={handleSearchButton} className="position-absolute top-50   translate-middle-y">Search</button>
            </div>
            <div className="d-flex">
              <div className="dropdown text-end ms-auto">
                <Link
                  className="d-block link-dark text-decoration-none dropdown-toggle"
                  data-bs-toggle="dropdown"
                  aria-expanded="false"
                  to={'#'}
                >
                  {user && user.profileImage ? (
                    <S3UserImage
                      user={user}
                      alt=""
                      width="32"
                      height="32"
                      className="rounded-circle me-2 avatar-logo"
                    />
                  ) : (
                    <img
                      src={Images.DefaultAvatar}
                      alt=""
                      width="32"
                      height="32"
                      className="rounded-circle me-2 avatar-logo"
                    />
                  )}{' '}
                  <span className="user-fullname">{userFullName}</span>
                </Link>
                <ul
                  className="dropdown-menu text-small dropdown-menu-end"
                  aria-labelledby="dropdownUser1"
                >
                  <li>
                    <Link className="dropdown-item" to={'/editProfile'}>
                      My Profile
                    </Link>
                  </li>
                  <li>
                    <Link className="dropdown-item" to={'/changePassword'}>
                      Change Password
                    </Link>
                  </li>
                  <li>
                    <Link className="dropdown-item" to={'/notifications'}>
                      Notifications {unreadListData && unreadListData.length > 0 ? <b className="text-danger m-lg-1">*</b> : ''}
                    </Link>
                  </li>
                  <li>
                    <Link
                      className="dropdown-item"
                      to={'/login'}
                      onClick={logoutUser}
                    >
                      Logout
                    </Link>
                  </li>
                </ul>
              </div>
            </div>
          </div>
        </nav>
      </header>


      <div className={`position-absolute top-10 start-0 w-100  bg-dark   search-forms ${buttonSearchClick ? ' show-document' : 'hide-document'}`}>
        <div className="search-form-inner">
          <div className="search-result-inner">
            {searchResult && (
              <div>
                <div> <b>Result: </b>
                  <div
                        className="received_withd_msg"
                        dangerouslySetInnerHTML={{ __html: parseAnswerToHTML(searchResult.response) }}
                      ></div>
                </div>
                <div></div>
                <div> <b>Sources:</b>
                  <div>
                  {searchResult.sources && searchResult.sources.map((str, index) => (
                      <li key={index}>{str}</li>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </div>
          <div className="close-search-result" onClick={() => setButtonSearchClick(false)}>
            close
          </div>
        </div>
      </div>

      <div className="main-layout-section">
        <Outlet />
      </div>

      <footer>
        <div className="container-fluid">
          <div className="row">
            <Copyright />
            <div className="col-sm-6 text-end">
              <Link to="#">Terms & Conditions</Link> |{' '}
              <Link to="#">Privacy Policy</Link>
            </div>
            <div className="chat-icon">
              {notificationCount > 0 && (
                <div className="notification-count">
                  <span>{notificationCount}</span>
                </div>
              )}
              <img
                src={Images.ChatIcon}
                alt=""
                className=""
                aria-hidden="true"
                onClick={() => openChatDialog()}
              />
            </div>
          </div>
        </div>
      </footer>
    </>
  );
};