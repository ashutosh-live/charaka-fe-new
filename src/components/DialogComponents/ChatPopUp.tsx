import { useEffect, useState, useRef } from 'react';
import io from 'socket.io-client';
import { useAppDispatch, useAppSelector } from '../../hooks';
import {
  setChatRoomList,
  setSendMessageData,
  setOnlineUsers,
  setChatRoomDetails,
  setLatestMessage,
  setSocketConnection,
  setChatRoomNameForGroup,
  setChatGroupInChatList,
  addUserInChatGroup,
  setNewGroupOnReciver,
  setChatRoomGroupUsers,
  setRemoveUserFromChatRoomList,
  setSendAttachments,
  setChatRoomIcon,
} from '../../slices/chat';
import AddGroup from '../Chat/AddGroup';
import ChatRoomList from '../Chat/ChatRoomList';
import ChatWelcome from '../Chat/ChatWelcome';
import AddPeople from '../Chat/AddPeople';
import ChatRoom from '../Chat/ChatRoom';
import ChatRoomHeader from '../Chat/ChatRoomHeader';
import UploadFile from '../Chat/UploadFile';
import ChatSendMessage from '../Chat/ChatSendMessage';

const ChatPopUp = () => {
  const dispatch = useAppDispatch();
  const socketUrl = process.env.SOCKET_URL;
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
    sendAttachments,
    sendMessageStatus,
    socket,
  } = useAppSelector((state) => state.chat);
  const chatScroll = useRef<HTMLDivElement>(null);
  //const [socket, setSocket] = useState<any>(null);
  const [showUploadContainer, setShowUploadContainer] = useState(false);
  const [addPeople, setAddPeople] = useState<boolean>(false);
  const [showGrpDetails, setShowGrpDetails] = useState<boolean>(false);

  useEffect(() => {
    if (!socket) {
      console.log('I am in reconnection');
      dispatch(
        setSocketConnection(
          io(`${socketUrl}`, {
            transports: ['websocket'],
            query: { token: token },
          })
        )
      );
    }

    // const socketConnection = io(`${socketUrl}`, {
    //   transports: ['websocket'],
    //   query: { token: token },
    // });
    // setSocket(socketConnection);
    //dispatch(setSocketConnection(socketConnection));
    socket &&
      socket.on('onlineUsersList', (response: any) => {
        dispatch(setOnlineUsers(response.data));
      });
    socket &&
      socket.emit('getChatRoomList').on('getChatRoomList', (response: any) => {
        dispatch(setChatRoomList(response.data));
      });

    //eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    socket &&
      socket.on('onlineUsersList', (response: any) => {
        dispatch(setOnlineUsers(response.data));
      });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [chatRoomDetails, chatRoomList, activeTabPropId, socket]);

  useEffect(() => {
    // socket &&
    //   socket.on('getChatRoomList', (response: any) => {
    //     dispatch(setChatRoomList(response.data));
    //   });

    // socket &&
    //   socket.on('sendMessageToChatRoom', async (response: any) => {
    //     if (!response.error) {
    //       setShowUploadContainer(false);
    //       dispatch(setLatestMessage(response.data));
    //       scrollToMyRef();
    //     }
    //   });

    socket &&
      socket.on('createNewGroup', (response: any) => {
        response.data.createdBy == authUser?.id
          ? dispatch(setChatGroupInChatList(response.data))
          : dispatch(setNewGroupOnReciver(response.data));
      });

    socket &&
      socket.on('removeUserFromChatGroup', (response: any) => {
        if (response.data) {
          if (response.data && response.data.userId == authUser?.id) {
            dispatch(setRemoveUserFromChatRoomList(response.data.chatRoomId));
          } else if (response.data && response.data.chatRoomId) {
            dispatch(
              setChatRoomGroupUsers({
                userId: response.data.userId,
                chatRoomId: response.data.chatRoomId,
              })
            );
          }
        }
      });

    socket &&
      socket.on('addUserInChatGroup', (response: any) => {
        if (response.data) {
          dispatch(addUserInChatGroup(response.data));
        }
      });

    socket &&
      socket.on('changeChatGroupName', (response: any) => {
        if (response.data) {
          dispatch(setChatRoomNameForGroup(response.data));
        }
      });

    socket &&
      socket.on('changeGroupImage', (response: any) => {
        if (response.data) {
          dispatch(setChatRoomIcon(response.data));
        }
      });
      console.log('In chatPopup');
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [socket]);

  useEffect(() => {
    socket &&
      socket.on('getChatRoomList', (response: any) => {
        dispatch(setChatRoomList(response.data));
      });
    socket &&
      socket.on('getMessageByChatRoomIdSuccess', (response: any) => {
        dispatch(setChatRoomDetails(response.data, response.messageData));
        scrollToMyRef();
      });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [chatRoomDetails, activeTabPropId]);

  const scrollToMyRef = () => {
    const scrollHeight = chatScroll.current
      ? chatScroll.current.scrollHeight
      : 0;
    const clientHeight = chatScroll.current
      ? chatScroll.current.clientHeight
      : 0;
    const scroll = scrollHeight - clientHeight;
    chatScroll.current && chatScroll.current.scrollTo(0, scroll);
  };

  const handleAddPeople = () => {
    setAddPeople(true);
    setShowGrpDetails(false);
  };

  const handleAttachmentClose = () => {
    setShowUploadContainer(false);
    dispatch(setSendAttachments([]));
    dispatch(
      setSendMessageData({
        ...sendMessageData,
        ['chatRoomFiles']: [],
      })
    );
  };

  return (
    <div className="modal-body">
      <ChatRoomList
        socket={socket}
        chatRoomList={chatRoomList}
        activeTabPropId={activeTabPropId}
        authUser={authUser}
        onlineUsers={onlineUsers}
        chatRoomUser={chatRoomUser}
        sendMessageData={sendMessageData}
        setShowUploadContainer={() => setShowUploadContainer(false)}
      />

      {!showChatBox && <ChatWelcome authUser={authUser} />}
      {showChatBox && (
        <div className="chat-detail-container">
          <ChatRoomHeader
            chatRoomUser={chatRoomUser}
            onlineUsers={onlineUsers}
            handleAddPeople={handleAddPeople}
            setShowGrpDetails={() => setShowGrpDetails(true)}
          />
          <ChatRoom
            chatRoomList={chatRoomList}
            chatRoomDetails={chatRoomDetails}
            authUser={authUser}
            chatRoomUser={chatRoomUser}
          />
          {showUploadContainer && (
            <UploadFile
              sendAttachments={sendAttachments}
              sendMessageData={sendMessageData}
              handleAttachmentClose={handleAttachmentClose}
            />
          )}
          <ChatSendMessage
            socket={socket}
            sendMessageData={sendMessageData}
            showUploadContainer={showUploadContainer}
            chatRoomUser={chatRoomUser}
            chatRoomDetails={chatRoomDetails}
            hideShowUploadContainer={() => setShowUploadContainer(false)}
            displayShowUploadContainer={() => setShowUploadContainer(true)}
            sendMessageStatus={sendMessageStatus}
          />
        </div>
      )}
      {addPeople && (
        <AddPeople
          socket={socket}
          chatRoomList={chatRoomList}
          activeTabPropId={activeTabPropId}
          authUser={authUser}
          onlineUsers={onlineUsers}
          chatRoomUser={chatRoomUser}
          handleCloseAddPeople={() => setAddPeople(false)}
        />
      )}
      {showGrpDetails && (
        <AddGroup
          socket={socket}
          authUser={authUser}
          chatRoomUser={chatRoomUser}
          onlineUsers={onlineUsers}
          handleAddPeople={handleAddPeople}
          handleClose={() => setShowGrpDetails(false)}
        />
      )}
    </div>
  );
};
export default ChatPopUp;
