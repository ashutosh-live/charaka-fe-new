import { ChatUser, SendMessage, SERVICE_STATUS } from '../../utils/types';
import TinyMCEEditor from '../Editor';
import * as Images from '../../assets/images';
import { useAppDispatch } from '../../hooks';
import {
  sendMessageToChatRoom,
  setSendAttachments,
  setSendMessageData,
} from '../../slices/chat';

interface ChatSendMessageProp {
  socket: any;
  chatRoomUser: ChatUser;
  sendMessageData: SendMessage;
  showUploadContainer: boolean;
  chatRoomDetails: any[];
  hideShowUploadContainer: VoidFunction;
  displayShowUploadContainer: VoidFunction;
  sendMessageStatus: SERVICE_STATUS;
}

const ChatSendMessage = ({
  socket,
  sendMessageData,
  chatRoomUser,
  showUploadContainer,
  chatRoomDetails,
  hideShowUploadContainer,
  displayShowUploadContainer,
  sendMessageStatus,
}: ChatSendMessageProp) => {
  const dispatch = useAppDispatch();
  const handleInputChange = (text: string) => {
    dispatch(
      setSendMessageData({
        ...sendMessageData,
        ['message']: text,
      })
    );
  };
  const handleSendMessage = async () => {
    if (
      (sendMessageData.message && sendMessageData.message.trim().length > 0) ||
      sendMessageData.chatRoomFiles.length > 0
    ) {
      setSendMessageData({
        ...sendMessageData,
        ['recieverId']: chatRoomUser.userId,
        ['chatRoomId']: chatRoomUser.chatRoomId,
      });
      dispatch(
        sendMessageToChatRoom(
          socket,
          sendMessageData,
          chatRoomDetails,
          hideShowUploadContainer
        )
      );
    }
  };
  const uploadFiles1 = (event: React.ChangeEvent<HTMLInputElement>) => {
    displayShowUploadContainer();
    const chatRoomFiles = [...event.currentTarget.files].map((file) => ({
      file,
      name: file.name,
      type: file.type,
      size: file.size,
    }));
    dispatch(setSendAttachments(chatRoomFiles));
    dispatch(
      setSendMessageData({
        ...sendMessageData,
        ['chatRoomFiles']: chatRoomFiles,
      })
    );
  };
  return (
    <div className="type_msg">
      <TinyMCEEditor
        value={sendMessageData.message || ''}
        init={{
          height: 150,
          menubar: false,
          branding: false,
          plugins: ['emoticons'],
          toolbar:
            'formatselect | ' + 'bold italic  | ' + 'removeformat | emoticons ',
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

      <div className="input_msg_write">
        <ul className="action-Icon">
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
              className={
                sendMessageStatus == SERVICE_STATUS.INPROGRESS
                  ? 'btnDisabled'
                  : ''
              }
              onClick={handleSendMessage}
              aria-hidden="true"
            />
          </li>
        </ul>
      </div>
    </div>
  );
};
export default ChatSendMessage;
