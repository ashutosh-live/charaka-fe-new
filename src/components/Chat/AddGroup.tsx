import { Link } from 'react-router-dom';
import * as Images from '../../assets/images';
import { S3UserImage } from '../../helper';
import { UserDetailInterface } from '../../slices';
import { ChatUser } from '../../utils/types';

interface AddGroupProp {
  authUser: UserDetailInterface | null;
  chatRoomUser: ChatUser;
  handleClose: VoidFunction;
  handleAddPeople: VoidFunction;
}

const AddGroup = ({
  authUser,
  chatRoomUser,
  handleClose,
  handleAddPeople,
}: AddGroupProp) => {
  return (
    <div className="chatGroup-Name-Add-Delete">
      <div className="addUser-Window">
        <div className="groupHeader">
          <Link className="closeWindow" to="#" onClick={handleClose}>
            <img src={Images.CloseChat} alt="" className="" />
          </Link>
          <div className="status-badge">
            <img src={Images.ChatProfileBig} alt="" className="" />
          </div>
          <div className="groupName">
            <Link className="editName" to="#">
              <img src={Images.ChatEditIcon} alt="" className="" />
            </Link>
            <label htmlFor="123">
              {chatRoomUser.firstName && chatRoomUser.firstName}
            </label>
            <span>Created by Martin</span>
          </div>
        </div>
        <div className="groupMemeber-list">
          <h3>
            {chatRoomUser.chatGroupUser && chatRoomUser.chatGroupUser.length}{' '}
            Participants
          </h3>
        </div>
        <ul className="current-User-listing">
          <li className="addUser">
            <div className="chatUser-info">
              <div className="status-badge">
                <img src={Images.ChatAddUser} alt="" className="" />
              </div>
              <div
                className="status-content"
                onClick={handleAddPeople}
                aria-hidden={true}
              >
                <span>Add Participants</span>
              </div>
            </div>
          </li>
          {chatRoomUser.chatGroupUser.length > 0 &&
            chatRoomUser.chatGroupUser.map((chatGrp, KEY) => {
              return (
                <li key={KEY}>
                  <div className="chatUser-info">
                    <div className="status-badge active">
                      {chatGrp.profilePic != '' && chatGrp.profilePic != null && (
                        <S3UserImage
                          user={{
                            id: chatGrp.userId,
                            profileImage: chatGrp.profilePic,
                          }}
                          className="img-fluid"
                        />
                      )}
                      {(chatGrp.profilePic == '' ||
                        chatGrp.profilePic == null) && (
                        <img src={Images.UserImage} alt="" className="" />
                      )}
                    </div>
                    <div className="status-content">
                      <span>{chatGrp.firstName}</span>
                    </div>
                    {authUser?.id != chatGrp.userId && (
                      <div className="buttonSet">
                        <Link to="#">Remove</Link>
                      </div>
                    )}
                  </div>
                </li>
              );
            })}
        </ul>
      </div>
    </div>
  );
};
export default AddGroup;
