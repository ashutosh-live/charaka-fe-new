import React, { useEffect, useRef, useState } from 'react';

import {  
  UserProductPhotosInterface
} from '../../slices';
import * as Images from '../../assets/images';
import {
  Base64Image,
  MessageAlertDiv,
  S3ProductImage,
} from '../../helper';
import { Tooltip } from '@mui/material';

type ImageModelProps = {
    uploadImage: any
    image_files: File[];
    existing_images: UserProductPhotosInterface[];
    state: any;
    markDefaultImage:any;
    removeExistingImage:any;
    removeImage:any;
    submit: (name: string) => void;
    close: () => void;
  };  

const AddImages = (props: any) => {
    // const {data} = props
    const {uploadImage, image_files, existing_images, state, markDefaultImage, removeExistingImage, removeImage,submit ,close} = props

    const [localImageFiles, setLocalImageFiles] = useState(image_files);
  const [localExistingImages, setLocalExistingImages] = useState(existing_images);

  useEffect(() => {
    // Sync modal state with props
    setLocalImageFiles(image_files);
    setLocalExistingImages(existing_images);
  }, [image_files, existing_images]);

  const handleRemoveExistingImage = (key:any, id:any, defaultImage:any) => {
    removeExistingImage(key, id, defaultImage);
    setLocalExistingImages((prevImages:any) => prevImages.filter(image => image.id !== id));
  };

  const handleRemoveImage = (key:any, defaultImage:any) => {
    removeImage(key, defaultImage);
    setLocalImageFiles((prevFiles:any) => prevFiles.filter((_:any, index:any) => index !== key));
  };

    function handleDrop(event:any) {
      event.preventDefault();
      const fileData = _.map(event.dataTransfer.files, (file) => file);
      uploadImage(event.dataTransfer.files , "dragNdrop")
      setLocalImageFiles([...localImageFiles, ...Array.from(fileData)]);
      const element = document.getElementById('drag-over');
      if (element) {
        element.classList.remove('drag');
      }
    }
  
    function handleDragOver(event:any) {
      event.preventDefault();
      const element = document.getElementById('drag-over');
      if (element) {
        element.classList.add('drag');
      }
    }
    
    function handleDragEnter(event:any) {
      event.preventDefault();
      const element = document.getElementById('drag-over');
      if (element) {
        element.classList.add('drag');
      }
    }
    
    function handleDragLeave(event:any) {
      event.preventDefault();
      const element = document.getElementById('drag-over');
      if (element) {
        element.classList.remove('drag');
      }
    }

    const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement> | any, type?:string) => {
      const files = event.target.files;
      if (files) {
        uploadImage(event, type);
        setLocalImageFiles((prevFiles:any) => [...prevFiles, ...Array.from(files)]);
      }
    };
    const handleFilePaste = (event: React.ClipboardEvent<HTMLInputElement> | any, type?:string) => {
      const fileData:any = []
      const items = (event.clipboardData || event.originalEvent.clipboardData).items;
      for (let i = 0; i < items.length; i++) {
        if (items[i].type.indexOf("image") !== -1) {
          const blob = items[i].getAsFile();
          if (blob) {
            fileData.push(blob);
          }
        }
      }
      if (fileData) {
        uploadImage(event, type);
        setLocalImageFiles((prevFiles:any) => [...prevFiles, ...Array.from(fileData)]);
      }
    };
  return (
    <div 
    // onPaste={(e) => {
    //   handleFilePaste(e, "clipboard")
    // }}
    >
    <div
      className="col-sm-5 uploadImage uploadImage1 modal-upload"
      onDrop={handleDrop} 
      onDragOver={handleDragOver} 
      onDragEnter={handleDragEnter} 
      onDragLeave={handleDragLeave}
      >
      <div className="w-100 Upimg">
        <input
          className="form-control"
          type="file"
          value=""
          accept={'image/png, image/jpg, image/jpeg, image/webp'}
          multiple={true}
          id="formFile"
          onChange={handleFileUpload}
        />

        {!(
          (localImageFiles && localImageFiles.length !== 0) ||
          (localExistingImages && localExistingImages.length !== 0)
        ) ? (
          <>
            <div
              className={`multipleUpload uploadSec ${
                state?.image_files_error ? 'error' : ''
                }`}
                id='drag-over'
            >
              <label
                className="uploadBtn1 cursor-pointer"
                htmlFor="formFile"
              >
                <img
                  className="dummy"
                  src={Images.DummySvg}
                  alt=""
                />
                <div>
                  <span className="mt-2">UPLOAD PHOTOS</span>
                </div>
              </label>
            </div>
            <MessageAlertDiv
              message={state?.image_files_error}
              type={'error'}
            />
          </>
        ) : (
          <div className="multipleUpload"  id='drag-over'>
            <div className="row">
              {localExistingImages &&
                _.map(localExistingImages, (image, key) => {
                  const defaultImage =
                    state.defaultImage.type === 'existing' &&
                    state.defaultImage.id == image.id;
                  return (
                    <div className="col-sm-3" key={key}>
                      <div className="multiImg">
                        <S3ProductImage
                          image={image}
                          className="fullImg"
                          alt=""
                        />
                        {!state.loading && (
                          <>
                            {defaultImage ? (
                              <label
                                htmlFor="test1"
                                className={`markDefaultBtn default-marked`}
                              >
                                <img
                                  src={Images.StarGreenSvg}
                                  alt=""
                                />
                              </label>
                            ) : (
                              <Tooltip title="Mark default Image">
                                <label
                                  htmlFor="test1"
                                  className={`markDefaultBtn default-unmarked`}
                                  onClick={() =>
                                    markDefaultImage(
                                      'existing',
                                      image.id
                                    )
                                  }
                                  aria-hidden="true"
                                >
                                  <img
                                    src={Images.StarOutlineSvg}
                                    alt=""
                                  />
                                </label>
                              </Tooltip>
                            )}
                            <Tooltip title="Delete Image">
                              <label
                                htmlFor="test1"
                                className="removeBtn"
                                onClick={() => handleRemoveExistingImage(key, image.id, defaultImage)}
                                aria-hidden="true"
                              >
                                <img
                                  src={Images.CloseImageIcon}
                                  alt=""
                                />
                              </label>
                            </Tooltip>
                          </>
                        )}
                      </div>
                    </div>
                  );
                })}
              {localImageFiles &&
                _.map(localImageFiles, (image, key) => {
                  const defaultImage =
                    state.defaultImage.type === 'new' &&
                    state.defaultImage.id == key;
                  return (
                    <div className="col-sm-3" key={key}>
                      <div className="multiImg">
                        <Base64Image
                          className="fullImg"
                          src={image}
                        />
                        {!state.loading && (
                          <>
                            {defaultImage ? (
                              <label
                                htmlFor="test1"
                                className={`markDefaultBtn default-marked`}
                              >
                                <img
                                  src={Images.StarGreenSvg}
                                  alt=""
                                />
                              </label>
                            ) : (
                              <Tooltip title="Mark default Image">
                                <label
                                  htmlFor="test1"
                                  aria-hidden="true"
                                  className={`markDefaultBtn default-unmarked`}
                                  onClick={() =>
                                    markDefaultImage('new', key)
                                  }
                                >
                                  <img
                                    src={Images.StarOutlineSvg}
                                    alt=""
                                  />
                                </label>
                              </Tooltip>
                            )}
                            <Tooltip title="Delete Image">
                              <label
                                htmlFor="test1"
                                aria-hidden="true"
                                className="removeBtn"
                                onClick={() => handleRemoveImage(key, defaultImage)}
                              >
                                <img
                                  src={Images.CloseImageIcon}
                                  alt=""
                                />
                              </label>
                            </Tooltip>
                          </>
                        )}
                      </div>
                    </div>
                  );
                })}
              {localExistingImages.length + localImageFiles.length < 10 &&
                !state.loading && (
                  <div className="col-sm-3">
                    <div className="multiImg">
                      <div className="d-flex align-items-center justify-content-center flex-column">
                        <Tooltip title="Upload Images">
                          <label
                            className="uploadBtn1 cursor-pointer"
                            htmlFor="formFile"
                          >
                            <img
                              className="dummy"
                              src={Images.DummySvg}
                              alt=""
                            />
                            <div>
                              <span className="mt-2">Add More</span>
                            </div>
                          </label>
                        </Tooltip>
                      </div>
                    </div>
                  </div>
                )}
            </div>
          </div>
        )}
        <MessageAlertDiv
          message={'uploadFile.limit.files10.size20mb'}
          className={'font-12px'}
          type={'success'}
        />
      </div>
    </div>
    <div className="mt-3">
      <label>Paste Image:</label>
      <div className="input-group">
          <input
              type="text"
              className="form-control"
              placeholder="Paste image URL"
              onPaste={(e) => {
                handleFilePaste(e, "clipboard")
              }}
          />                          
      </div>
    </div>     
  </div>
  )
}

export default AddImages
