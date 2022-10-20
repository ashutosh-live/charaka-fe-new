import { Link } from 'react-router-dom';
import { Base64Image } from '../../helper';
import * as Images from '../../assets/images';
import { setSendMessageData } from '../../slices/chat';
import { SendMessage } from '../../utils/types';
import { useAppDispatch } from '../../hooks';

interface UploadFileProp {
  sendAttachments: object[];
  sendMessageData: SendMessage;
  handleAttachmentClose: VoidFunction;
  setSendAttachments: ([]) => VoidFunction;
}
const UploadFile = ({
  sendAttachments,
  sendMessageData,
  handleAttachmentClose,
  setSendAttachments,
}: UploadFileProp) => {
  const dispatch = useAppDispatch();
  const addUploadFiles = (event: React.ChangeEvent<HTMLInputElement>) => {
    const chatRoomFiles = [...event.currentTarget.files].map((file) => ({
      file,
      name: file.name,
      type: file.type,
      size: file.size,
    }));
    const mergesFiles = [...sendAttachments, ...chatRoomFiles];
    setSendAttachments(mergesFiles);
    dispatch(
      setSendMessageData({
        ...sendMessageData,
        ['chatRoomFiles']: mergesFiles,
      })
    );
  };
  //delete file from the attachment
  const deleteFile = (index: number) => {
    const updateAttachments = sendAttachments.filter(
      (file, fileIndex) => fileIndex != index
    );
    setSendAttachments(updateAttachments);
    dispatch(
      setSendMessageData({
        ...sendMessageData,
        ['chatRoomFiles']: updateAttachments,
      })
    );
  };
  return (
    <div className="uploadContainer">
      <div className="fullLeft-view">
        <div className="sliderFull-View">
          <Link
            to="#"
            className="slideClose"
            onClick={handleAttachmentClose}
            aria-hidden={true}
          >
            <img src={Images.CloseChat} alt={''} />
          </Link>
          <div className="sliderMiddle">
            <div className="scrollImageSection">
              {sendAttachments &&
                sendAttachments.map((file: any, KEY) => {
                  console.log(file);
                  if (
                    file.type.includes('image') &&
                    KEY == sendAttachments.length - 1
                  ) {
                    return (
                      <Base64Image
                        key={KEY}
                        className="fullImg"
                        src={file.file}
                      />
                    );
                  }
                  if (
                    !file.type.includes('image') &&
                    KEY == sendAttachments.length - 1
                  ) {
                    return (
                      <>
                        <img src={Images.DocImage} alt="" />
                        <label htmlfor="" className="docName">
                          {file.name}
                        </label>
                      </>
                    );
                  }
                })}
            </div>
          </div>
          <ul className="galleryAction">
            {sendAttachments &&
              sendAttachments.map((file: any, index) => {
                return (
                  <li key={index}>
                    {file.type.includes('image') && (
                      <Base64Image className="fullImg" src={file.file} />
                    )}
                    {!file.type.includes('image') && (
                      <img src={Images.DocSmallThumbnail} alt="" />
                    )}

                    <span
                      className="closeDiv"
                      onClick={() => deleteFile(index)}
                      aria-hidden={true}
                    >
                      <img
                        className="imgFirst"
                        src={Images.CloseChat}
                        alt={'' + index}
                      />{' '}
                    </span>
                  </li>
                );
              })}
            <li>
              <label htmlFor="formFile">
                <img className="addMore" alt={''} src={Images.PlusAct} />
                <input
                  className=""
                  type="file"
                  multiple={true}
                  id="formFile"
                  style={{ display: 'none' }}
                  onChange={addUploadFiles}
                  accept="/*"
                />
              </label>
            </li>
          </ul>
        </div>
      </div>
    </div>
  );
};
export default UploadFile;
