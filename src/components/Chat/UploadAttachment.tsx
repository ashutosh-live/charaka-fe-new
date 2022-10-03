import { Link } from 'react-router-dom';
import { Base64Image } from '../../helper';
import * as Images from '../../assets/images';

interface UploadAttachmentProps {
  sendAttachments: object[];
  handleClose: VoidFunction;
}
const UploadAttachment = ({
  sendAttachments,
  handleClose,
}: UploadAttachmentProps) => {
  return (
    <div className="uploadContainer">
      <div className="fullLeft-view">
        <div className="sliderFull-View">
          <Link to="javascript:void(0);" className="slideClose">
            <img
              src={Images.CloseChat}
              alt={''}
              onClick={handleClose}
              aria-hidden={true}
            />
          </Link>
          <div className="sliderMiddle">
            <div className="scrollImageSection">
              {sendAttachments &&
                sendAttachments.map((file: any, KEY) => {
                  if (file.type.includes('image')) {
                    return (
                      <Base64Image
                        key={KEY}
                        className="fullImg"
                        src={file.file}
                      />
                    );
                  } else {
                    return <img src={Images.DocImage} alt="" />;
                  }
                })}
            </div>
          </div>
          <ul className="galleryAction">
            {sendAttachments &&
              sendAttachments.map((file: any, index) => {
                console.log(index);
                return (
                  <li key={index}>
                    {file.type.includes('image') && (
                      <Base64Image className="fullImg" src={file.file} />
                    )}
                    {!file.type.includes('image') && (
                      <img src={Images.DocSmallThumbnail} alt="" />
                    )}

                    <span className="closeDiv">
                      <img
                        className="imgFirst"
                        src={Images.CloseChat}
                        alt={'' + index}
                        onClick={() => deleteFile(index)}
                        aria-hidden={true}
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
export default UploadAttachment;
