import { Base64Image, S3UserImage } from '../../helper';
import { UserDetailInterface } from '../../slices/auth';

interface ChatWelcomeProp {
  authUser: UserDetailInterface | null;
}

const ChatWelcome = ({ authUser }: ChatWelcomeProp) => {
  return (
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
  );
};
export default ChatWelcome;
