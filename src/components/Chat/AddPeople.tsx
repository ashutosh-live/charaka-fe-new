import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import * as Images from '../../assets/images';
import { S3UserImage } from '../../helper';
import { useAppDispatch } from '../../hooks';
import { UserDetailInterface } from '../../slices';
import { addUserInGroup, createChatGroup } from '../../slices/chat';
import { ChatUser } from '../../utils/types';

interface AddPeopleProp {
  socket: any;
  authUser: UserDetailInterface | null;
  chatRoomList: ChatUser[];
  activeTabPropId: string;
  onlineUsers: number[];
  chatRoomUser: ChatUser;
  handleCloseAddPeople: VoidFunction;
}

const AddPeople = ({
  socket,
  authUser,
  activeTabPropId,
  chatRoomList,
  onlineUsers,
  chatRoomUser,
  handleCloseAddPeople,
}: AddPeopleProp) => {
  const dispatch = useAppDispatch();
  const [groupChatUsers, setGroupChatUsers] = useState<any[]>([]);

  useEffect(() => {
    chatRoomUser.chatRoomType != 1 && setGroupChatUsers([chatRoomUser]);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleCreateGroup = () => {
    chatRoomUser.chatRoomType != 1 &&
      dispatch(createChatGroup(socket, groupChatUsers));
    chatRoomUser.chatRoomType == 1 &&
      dispatch(addUserInGroup(socket, groupChatUsers, chatRoomUser.chatRoomId));
    setGroupChatUsers([]);
    handleCloseAddPeople();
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

  return (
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
              console.log(activeGrpIds);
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
                            <img src={Images.UserImage} alt="" className="" />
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
  );
};
export default AddPeople;
