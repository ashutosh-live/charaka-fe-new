import format from 'date-fns/format';
import { UserDetailInterface } from '../../slices/auth';
import { DEFAULT_DATE_FORMAT, DEFAULT_TIME_FORMAT } from '../../utils/constant';
import { ChatUser } from '../../utils/types';
import * as Images from '../../assets/images';
import {
  isFriday,
  isThursday,
  isToday,
  isTuesday,
  isWednesday,
  isYesterday,
  isMonday,
} from 'date-fns';
import { S3ChatAttachment, S3UserImage } from '../../helper';
import saveAs from 'file-saver';

interface ChatRoomProp {
  authUser: UserDetailInterface | null;
  chatRoomList: ChatUser[];
  chatRoomUser: ChatUser;
  chatRoomDetails: any[];
}

const ChatRoom = ({
  authUser,
  chatRoomList,
  chatRoomUser,
  chatRoomDetails,
}: ChatRoomProp) => {
  const dates = new Set();

  const downloadFile = (file: any) => {
    saveAs(
      process.env.S3_BASE_URL + '/' + file.fileName.trim(),
      file.originalName
    ); // Put your image url here.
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
  return (
    <div className="converstion-container">
      <ul className="converstion-listing">
        {chatRoomDetails &&
          chatRoomDetails.map((obj: any, key) => {
            const dateNum = format(+obj.createdAt, DEFAULT_DATE_FORMAT);
            const filesArray = obj.file && JSON.parse(obj.file);
            const senderDetailsIndex =
              obj.chatRoomType == 1
                ? obj.chatGroupUser.findIndex(
                    (user: any) => user.userId == obj.userId
                  )
                : chatRoomList.findIndex((user) => user.userId == obj.userId);
            const senderProfilePic =
              senderDetailsIndex > -1
                ? chatRoomList[senderDetailsIndex].profilePic
                : '';

            const index =
              chatRoomUser.chatRoomType == 1
                ? chatRoomUser.chatGroupUser.findIndex(
                    (u) => u.userId == obj.userId
                  )
                : -1;
            return (
              <>
                {dates.has(dateNum) ? null : renderDate(obj, dateNum)}
                {filesArray &&
                  filesArray.images &&
                  filesArray.images.length > 0 && (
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
                                        <S3ChatAttachment
                                          chat={image}
                                          onClick={() => downloadFile(image)}
                                        />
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
                          obj.userId == authUser?.id ? 'rightMeassage' : ''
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
                          </div>
                        </div>
                      </li>
                    );
                  })}
                <li
                  key={key}
                  className={obj.userId == authUser?.id ? 'rightMeassage' : ''}
                >
                  <div className="status-badge rightSet">
                    {obj.userId == authUser?.id ? (
                      <>
                        <S3UserImage user={authUser} className="img-fluid" />
                      </>
                    ) : senderProfilePic == '' ? (
                      <>
                        <img src={Images.UserImage} alt="" className="" />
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
                    {obj.message && (
                      <div
                        className="received_withd_msg"
                        dangerouslySetInnerHTML={{ __html: obj.message }}
                      ></div>
                    )}

                    <div>
                      <span className="time_date">
                        {chatRoomUser.chatRoomType == 1 &&
                          index > -1 &&
                          chatRoomUser.chatGroupUser[index].firstName + ', '}
                        {format(+obj.createdAt, DEFAULT_TIME_FORMAT)}
                      </span>
                    </div>
                  </div>
                </li>
              </>
            );
          })}
      </ul>
      {/* <div ref={chatScroll}></div> */}
    </div>
  );
};
export default ChatRoom;
