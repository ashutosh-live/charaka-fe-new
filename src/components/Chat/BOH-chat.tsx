import React, { Component } from 'react';
import { connect } from 'react-redux';
import { bindActionCreators } from 'redux';
import moment from 'moment';
import cookie from 'react-cookie';

import actions from '../../../actions';
import { isArray } from 'highcharts';

class ChatUserList extends Component {
  constructor(props) {
    super(props);
    this.state = {
      selectedUserId: [],
      openCreateForm: false,
      chatRoomName: '',
        : '',
      chatRoomList: true,
      auctionId: null,
      searhKeyword: '',
    };

    this.initialized = false;
  }

  componentDidUpdate() {
    if (this.props.socket && !this.initialized) {
      if (
        this.props.propertyData &&
        this.props.propertyData.auctionPropertyId
      ) {
        this.props.socket.emit('getChatRooms', {
          body: {
            chatRoomType: 1,
            auctionId: this.props.propertyData.auctionPropertyId,
          },
        });
        this.props.socket.emit('getUsers', {
          body: {
            bohTeam: 0,
            myTeam: 1,
            includeLoggedInUser: false,
            auctionId: this.props.propertyData.auctionPropertyId,
          },
        });
      } else {
        this.props.socket.emit('getChatRooms', { body: { chatRoomType: 1 } });
        this.props.socket.emit('getUsers', {
          body: { bohTeam: 0, myTeam: 1, includeLoggedInUser: false },
        });
      }
      this.props.socket.on(
        'getChatRooms',
        this.props.chatAction.getChatRoomList
      );
      this.props.socket.on('getUsers', this.props.chatAction.getUserList);
      this.props.socket.on('createChatRoom', this.handleChatRoom);
      this.props.socket.on('updatedUserStatus', this.updatedUserStatus);
      this.initialized = true;
      if (
        this.props.propertyData &&
        this.props.propertyData.auctionPropertyId
      ) {
        this.setState({ auctionId: this.props.propertyData.auctionPropertyId });
      }
    }
    if ($('#scrollBar').length > 0) {
      $('#scrollBar .chat-listing-section').scrollTop(0);
    }
  }

  handleChatRoom = (res) => {
    this.props.common.removeNotification();
    if (res && res.error != true) {
      this.props.chatAction.getChatRoomInfo(res);
      if (
        res &&
        res.data &&
        res.data.chatRoomTypeId &&
        res.data.chatRoomTypeId == 2
      ) {
        if (res.data.newChatRoom) {
          this.props.common.notify(
            'A new chat room named "' +
              res.data.chatRoomName +
              '" has been created',
            'success'
          );
          this.props.chatAction.openChatBox();
          this.props.socket.emit('updateReadStatusByChatRoomId', {
            body: { chatRoomId: res.data.chatRoomId },
          });
          this.clearState();
        } else {
          this.props.common.notify(
            'A chat room named "' +
              res.data.chatRoomName +
              '" already exists with same set of users',
            'error'
          );
        }
      } else {
        this.props.chatAction.openChatBox();
        this.props.socket.emit('updateReadStatusByChatRoomId', {
          body: { chatRoomId: res.data.chatRoomId },
        });
        this.clearState();
      }
    } else {
      this.props.common.notify(res.msg, 'error');
    }
  };

  openChatBox = (e, userId, chatRoomType) => {
    let chatRoomDescription = 'CR Decription ' + userId;
    let chatRoomName = 'CR Name ' + userId;
    userId = [userId];
    let auctionId =
      this.props.propertyData && this.props.propertyData.auctionPropertyId
        ? this.props.propertyData.auctionPropertyId
        : '';
    this.props.chatAction.createChatRoom(
      chatRoomDescription,
      chatRoomName,
      userId,
      chatRoomType,
      auctionId
    );
  };

  createChatRoom = (e, chatRoomType) => {
    this.props.common.removeNotification();
    let chatRoomName = this.state.chatRoomName;
    let auctionId =
      this.props.propertyData && this.props.propertyData.auctionPropertyId
        ? this.props.propertyData.auctionPropertyId
        : '';
    if (chatRoomName && chatRoomName.trim() != '') {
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

  openChatRoomBox = (e, chatRoomId) => {
    this.props.chatAction.getChatRoomInfo(chatRoomId);
    this.props.chatAction.openChatBox();
    this.props.socket.emit('updateReadStatusByChatRoomId', {
      body: { chatRoomId: chatRoomId },
    });
  };

  selectUser = (e, userId) => {
    if (!this.state.selectedUserId.includes(userId)) {
      this.state.selectedUserId.push(userId);
    } else {
      var index = this.state.selectedUserId.indexOf(userId);
      if (index !== -1) this.state.selectedUserId.splice(index, 1);
    }
    this.setState({ selectedUserId: this.state.selectedUserId });
  };

  setVisibility = (e) => {
    e && e.preventDefault();
    this.props.common.removeNotification();
    if (this.state.selectedUserId && this.state.selectedUserId.length > 1) {
      this.setState({ openCreateForm: !this.state.openCreateForm });
    } else {
      this.props.common.notify(
        'Please select atleast 2 users from the list to create a Chat Room',
        'error'
      );
    }
  };

  /*
        handles input fields data, sets the values in state
    */
  handleInputChange = (event) => {
    const target = event.target;
    let name = target.name;
    let value = target.value;

    this.setState({ [name]: value });
  };

  updatedUserStatus = (res) => {
    // if ("Notification" in window ) {
    //     let response    = (res.data ) ? res.data : '';
    //     let firstName   = (response != '' && response.firstName)  ? response.firstName  : '';
    //     let lastName    = (response != '' && response.lastName)   ? response.lastName   : '';
    //     let userStatus  = (response != '' && response.userStatus) ? response.userStatus : '';
    //     if(response && response != '') {
    //         var pushNotification = new Notification('Chat notification', { icon : '/img/icons/favIcon.jpg', body : (response && response.userStatusId == 1) ?  firstName + ' ' + lastName +' just came ' + userStatus : firstName + ' ' + lastName +' just went ' + userStatus });
    //     }
    // }
    if (this.props.propertyData && this.props.propertyData.auctionPropertyId) {
      this.props.socket.emit('getUsers', {
        body: {
          bohTeam: 0,
          myTeam: 1,
          includeLoggedInUser: false,
          auctionId: this.props.propertyData.auctionPropertyId,
        },
      });
    } else {
      this.props.socket.emit('getUsers', {
        body: { bohTeam: 0, myTeam: 1, includeLoggedInUser: false },
      });
    }
  };

  closeChat = (e) => {
    e && e.preventDefault();
    this.props.chatAction.closeChat();
    this.clearState();
  };

  showChatRoomList = () => {
    this.setState({ chatRoomList: true, searhKeyword: '' });
    let auctionId =
      this.props.propertyData && this.props.propertyData.auctionPropertyId
        ? this.props.propertyData.auctionPropertyId
        : '';
    this.props.socket.emit('getChatRooms', {
      body: { chatRoomType: 1, auctionId },
    });
  };

  showUserList = () => {
    this.setState({ chatRoomList: false, searhKeyword: '' });
    let auctionId =
      this.props.propertyData && this.props.propertyData.auctionPropertyId
        ? this.props.propertyData.auctionPropertyId
        : '';
    this.props.socket.emit('getUsers', {
      body: { bohTeam: 0, myTeam: 1, includeLoggedInUser: false, auctionId },
    });
  };

  truncateText = (text) => {
    text = text.indexOf('\n') == -1 ? text : text.split('\n')[0];

    if (text && text.length > 51) {
      return text.substr(0, 48) + ' ...';
    } else {
      return text;
    }
  };

  clearState = () => {
    this.setState({
      selectedUserId: [],
      openCreateForm: false,
      chatRoomName: '',
      chatRoomDescription: '',
      searhKeyword: '',
      chatRoomList: true,
      auctionId: '',
    });
    this.initialized = false;
  };

  searchChat = (e) => {
    let { name, value } = e.target;

    this.setState({ searhKeyword: value });
  };

  render() {
    // console.log('this.props.chatRoomList',this.props.chatRoomList,'this.props.userList',this.props.userList)
    let userInfo = cookie.load('userInfo');
    let activeClass = this.props.chatIsopen
      ? 'activities-container-sidebar slide-activities'
      : 'activities-container-sidebar';
    // let activeClass = "activities-container";
    let chatRoomList =
      this.props.chatRoomList && this.props.chatRoomList.length
        ? this.props.chatRoomList
        : [];
    let userList =
      this.props.userList && this.props.userList.length
        ? this.props.userList
        : [];
    let unreadCount = 0;
    let newChatRoom = [];
    let newUserList = [];

    for (let i = 0; i < chatRoomList.length; i++) {
      if (
        this.state.searhKeyword &&
        chatRoomList[i].otherUser &&
        ((chatRoomList[i].otherUser.firstName &&
          chatRoomList[i].otherUser.firstName
            .toLowerCase()
            .includes(this.state.searhKeyword)) ||
          (chatRoomList[i].otherUser.lastName &&
            chatRoomList[i].otherUser.lastName
              .toLowerCase()
              .includes(this.state.searhKeyword)))
      ) {
        newChatRoom.push(chatRoomList[i]);
      }
      if (
        this.state.chatRoomList &&
        chatRoomList[i].otherUser &&
        chatRoomList[i].otherUser.unreadCount
      ) {
        unreadCount += chatRoomList[i].otherUser.unreadCount;
      }
    }
    for (let i = 0; i < userList.length; i++) {
      if (
        this.state.searhKeyword &&
        userList[i].userName &&
        userList[i].userName.toLowerCase().includes(this.state.searhKeyword)
      ) {
        newUserList.push(userList[i]);
      }
      if (!this.state.chatRoomList && userList[i].unreadCount) {
        unreadCount += userList[i].unreadCount;
      }
    }
    if (this.state.searhKeyword) {
      chatRoomList = newChatRoom;
      userList = newUserList;
    }
    return (
      <div>
        <div className={activeClass}>
          <div className="appraisals-Main">
            <div className="modal-header header-Occ-auto">
              <button
                type="button"
                className="close bid-nowClose close-activities"
                data-dismiss="modal"
                aria-label="Close"
                onClick={this.closeChat}
              >
                <img className="desk-close" src="/img/icons/bid-nowClose.png" />
              </button>
              <div className="chat-header">
                <div className="photo">
                  <span>
                    <img
                      src={
                        userInfo && userInfo.profilePic
                          ? process.env.PROFILE_PIC_IMAGE_URL +
                            userInfo.profilePic
                          : process.env.USER_IMAGE_NOT_FOUND
                      }
                    />
                  </span>
                  <h3>Chats</h3>
                </div>
              </div>
            </div>
            <div className="modal-body chatContainer">
              <ul className="nav nav-tabs" role="tablist">
                {/* commented section was earlier used for chat room tabs, not removing this section because it is supposed to be used in future
                 */}
                <li className="nav-item">
                  <a
                    className={
                      'nav-link' + (this.state.chatRoomList ? ' active' : '')
                    }
                    onClick={this.showChatRoomList}
                    data-toggle="tab"
                    href="#ChatroomsTab"
                    role="tab"
                  >
                    New
                    {unreadCount ? (
                      <label class="count">{unreadCount}</label>
                    ) : (
                      ''
                    )}
                  </a>
                </li>
                <li className="nav-item">
                  <a
                    className={
                      'nav-link' + (!this.state.chatRoomList ? ' active' : '')
                    }
                    onClick={this.showUserList}
                    data-toggle="tab"
                    href="#UserTab"
                    role="tab"
                  >
                    All
                  </a>
                </li>
              </ul>
              <div className="chat-search">
                <button>
                  <img src="/img/search-icon.png" alt="" title="" />
                </button>
                <input
                  type="text"
                  placeholder="Search"
                  name="chat-search"
                  onChange={this.searchChat}
                  value={this.state.searhKeyword ? this.state.searhKeyword : ''}
                />
              </div>
              <div className="tab-content">
                {/* commented section was earlier used for chat room tabs, not removing this section because it is supposed to be used in future
                 */}
                {this.state.chatRoomList ? (
                  <div
                    className="tab-pane active"
                    id="ChatroomsTab"
                    role="tabpanel"
                  >
                    <ul className="chat-listing-section">
                      {chatRoomList && chatRoomList.length ? (
                        chatRoomList.map((chat, index) => (
                          <li
                            key={index}
                            style={{ cursor: 'pointer' }}
                            onClick={(e) =>
                              this.openChatRoomBox(e, chat.chatRoomId)
                            }
                          >
                            <div className="chatUser-info">
                              <div className="status-badge">
                                <img
                                  className="img-circle"
                                  src={
                                    chat.otherUser && chat.otherUser.profilePic
                                      ? process.env.PROFILE_PIC_IMAGE_URL +
                                        chat.otherUser.profilePic
                                      : process.env.USER_IMAGE_NOT_FOUND
                                  }
                                  alt=""
                                />
                                {chat.otherUser &&
                                chat.otherUser.unreadCount ? (
                                  <label className="notification-count">
                                    {chat.otherUser.unreadCount}
                                  </label>
                                ) : (
                                  ''
                                )}
                              </div>
                              <div className="status-content">
                                <span>
                                  {' '}
                                  {chat.otherUser && chat.otherUser.firstName
                                    ? chat.otherUser.firstName +
                                      ' ' +
                                      chat.otherUser.lastName
                                    : ''}
                                </span>
                                {/*<p>{chat.otherUser && chat.otherUser.companName ? chat.otherUser.companName : ''}</p>*/}
                                {chat.chatRoomLastMessage ? (
                                  <>
                                    <p>
                                      {this.truncateText(
                                        chat.chatRoomLastMessage
                                      )}
                                    </p>
                                    <i>
                                      {chat.chatLastUsedDate
                                        ? moment(chat.chatLastUsedDate).format(
                                            process.env.DATE_FORMAT + ' h:mm A'
                                          )
                                        : ''}
                                    </i>
                                  </>
                                ) : (
                                  ''
                                )}
                              </div>
                            </div>
                            <div
                              className="chat_Online"
                              style={
                                chat.otherUser && chat.otherUser.isUserOnline
                                  ? { display: 'block' }
                                  : { display: 'none' }
                              }
                            >
                              <a href="#" onClick={(e) => e.preventDefault()}>
                                ONLINE
                              </a>
                            </div>
                          </li>
                        ))
                      ) : (
                        <li> No records found </li>
                      )}
                    </ul>
                  </div>
                ) : (
                  <div className="tab-pane active" id="UserTab" role="tabpanel">
                    <ul className="chat-listing-section">
                      {userList && userList.length ? (
                        userList.map((user, index) => (
                          <li
                            key={index}
                            onClick={(e) => this.openChatBox(e, user.userId, 1)}
                            className={
                              this.state.selectedUserId.includes(user.userId)
                                ? 'active'
                                : ''
                            }
                          >
                            <div className="chatUser-info">
                              <div className="status-badge">
                                <img
                                  className="img-circle"
                                  src={
                                    user.profilePic
                                      ? process.env.PROFILE_PIC_IMAGE_URL +
                                        user.profilePic
                                      : process.env.USER_IMAGE_NOT_FOUND
                                  }
                                  alt=""
                                />
                                {user.unreadCount ? (
                                  <label className="notification-count">
                                    {user.unreadCount}
                                  </label>
                                ) : (
                                  ''
                                )}
                              </div>
                              <div className="status-content">
                                <span>
                                  {' '}
                                  {user.userName ? user.userName : ''}
                                </span>
                                {user.chatRoomLatestMessage ? (
                                  <>
                                    <p>
                                      {this.truncateText(
                                        user.chatRoomLatestMessage
                                      )}
                                    </p>
                                    <i>
                                      {user.chatRoomLastUsedDate
                                        ? moment(
                                            user.chatRoomLastUsedDate
                                          ).format(
                                            process.env.DATE_FORMAT + ' h:mm A'
                                          )
                                        : ''}
                                    </i>
                                  </>
                                ) : (
                                  ''
                                )}
                              </div>
                            </div>
                            <div
                              className="chat_Online"
                              style={
                                user.isUserOnline
                                  ? { display: 'block' }
                                  : { display: 'none' }
                              }
                            >
                              <a href="#" onClick={(e) => e.preventDefault()}>
                                ONLINE
                              </a>
                            </div>
                          </li>
                        ))
                      ) : (
                        <li> No records found </li>
                      )}
                    </ul>
                  </div>
                )}
              </div>
            </div>
          </div>
          {/*
                    <div className="activitiesMiddleSection">
                    <div className="activities-header">
                      <span className="main-title-image">
                        <img src="/img/meetingIcon-main.png" />
                      </span>
                      <span className="activities-head">Conversation</span>
                    </div>
                    <div className="sideMain-ticket">
                      <div  id="scrollBar" className="converstion-container">
                      <ul className="nav nav-tabs" role="tablist">
                          {/ * commented section was earlier used for chat room tabs, not removing this section because it is supposed to be used in future
                          * /}
                          <li className="nav-item">
                            <a className="nav-link" onClick={this.showChatRoomList} data-toggle="tab" href="#ChatroomsTab" role="tab">
                              New
                            </a>
                          </li>
                          <li className="nav-item">
                            <a className="nav-link active" onClick={this.showUserList} data-toggle="tab" href="#UserTab" role="tab">
                              All
                            </a>
                          </li>

                        </ul>
                        <div className="tab-content">
                            {/ * commented section was earlier used for chat room tabs, not removing this section because it is supposed to be used in future
                          * /}
                          {this.state.chatRoomList ?
                          <div className="tab-pane" id="ChatroomsTab" role="tabpanel">
                              <ul className="chat-listing-section">
                                  {this.props.chatRoomList && this.props.chatRoomList.length ?  this.props.chatRoomList.map((chat, index) =>
                                      <li key={index} style={{ cursor: "pointer" }} onClick={(e) => this.openChatRoomBox(e, chat.chatRoomId)}>
                                          <div className="status-badge">
                                              <img className="img-circle" src={chat.otherUser && chat.otherUser.profilePic ? process.env.PROFILE_PIC_IMAGE_URL + chat.otherUser.profilePic : process.env.USER_IMAGE_NOT_FOUND} alt="" />
                                          </div>
                                          <div className="status-content">
                                            <span> {chat.otherUser && chat.otherUser.firstName  ? chat.otherUser.firstName +' '+chat.otherUser.lastName : '' }
                                                <p>{chat.otherUser && chat.otherUser.companName ? chat.otherUser.companName : ''}</p>
                                            </span>
                                          </div>
                                          {/ *<div className="btn-action-right">
                                             <button className="btn-new">Chat Now</button>
                                  </div>* /}
                                      </li>
                                  ): <li> No records found </li> }
                              </ul>
                          </div> 
                          :
                            <div className="tab-pane active" id="UserTab" role="tabpanel">
                                <ul className="chat-listing-section">
                                    {this.props.userList && this.props.userList.length ? this.props.userList.map((user, index) =>
                                        <li key={index} onClick={(e) => this.openChatBox(e, user.userId, 1)} className={this.state.selectedUserId.includes(user.userId) ?  "active" : ""}>
                                            <div className="status-badge" style={{ cursor: "pointer" }} >
                                                <img className="img-circle" src={user.profilePic ? process.env.PROFILE_PIC_IMAGE_URL + user.profilePic : process.env.USER_IMAGE_NOT_FOUND} alt="" />
                                            </div>
                                            <div className="status-content" style={{ cursor: "pointer" }} >
                                              <span> {user.userName ? user.userName : ''}
                                              {user.chatRoomLatestMessage ?
                                              <div>
                                                  <p style={{ whiteSpace: 'pre-line' }}>{ this.truncateText(user.chatRoomLatestMessage) }</p>
                                                  <i>{ user.chatRoomLastUsedDate ? moment(user.chatRoomLastUsedDate).format(process.env.DATE_FORMAT+' h:mm A') : '' }</i>
                                             </div> : ''}
                                              </span>
                                            </div>
                                            <div className="btn-chat-right" style={(user.isUserOnline) ? {display: 'block'} : {display: 'none'}}>
                                                <div className="chat_Online">
                                                    <a href="#" onClick={e => e.preventDefault()}>ONLINE</a>
                                                </div>
                                            </div>
                                            {/ *<div className="btn-action-right" style=>
                                               <button className="btn-new">Chat Now</button>
                                            </div>* /}
                                        </li>
                                    ): <li> No records found </li>}
                                </ul>
                            </div>
                          }
                      </div>
                    </div>
                    </div>
                    <div className="botAppr-con">
                    {this.state.selectedUserId && this.state.selectedUserId.length && !this.state.chatRoomList ?
                      <div className="comAppbot-new">
                        <ul>
                          <li className="lastBtn">
                            <button className="btnFormat active"  onClick={this.setVisibility} type="submit">Create Chat Room</button>
                          </li>
                        </ul>
                      </div> : ''}
                    </div>
                    <div className={this.state.openCreateForm ? "chat-form-section showForm" : "chat-form-section"}>
                      <div className="chat-form">
                        <a href="#" onClick={this.setVisibility} className="closeIcon-new"><img src="/img/close-icon.png" /></a>
                        <div className="slideInput-form">
                          <ul>
                            <li className="form-slide fullCol">
                              <label className="single_Line">Chat Room Name</label>
                              <input className="fieldBox" value={this.state.chatRoomName} onChange={this.handleInputChange} name="chatRoomName" type="text" />
                            </li>
                            <li className="form-slide fullCol">
                              <label className="single_Line">Chat Room Description</label>
                              <input className="fieldBox" value={this.state.chatRoomDescription} onChange={this.handleInputChange} name="chatRoomDescription" type="text" />
                            </li>
                            <li>
                              <button className="saveBtn" onClick={(e) => {this.createChatRoom(e, 2)}} type="submit">Save</button>
                            </li>
                          </ul>
                        </div>
                      </div>
                    </div>
                  </div>
                 */}
        </div>
      </div>
    );
  }
}

const mapStateToProps = (state) => {
  return {
    socket: state.bidEngine.socket ? state.bidEngine.socket : '',
    chatIsopen: state.chatEngine.isOpen,
    userList: state.chatEngine.userList,
    chatRoomList: state.chatEngine.chatRoomList,
    individual: state.chatEngine.individual,
    propertyData: state.chatEngine.propertyData,
  };
};

function mapDispatchToProps(dispatch) {
  return {
    chatAction: bindActionCreators(actions.chatEngine, dispatch),
    bidAction: bindActionCreators(actions.bidEngine, dispatch),
    common: bindActionCreators(actions.common, dispatch),
  };
}

export default connect(mapStateToProps, mapDispatchToProps)(ChatUserList);
