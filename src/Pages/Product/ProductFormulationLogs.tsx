import React, { useEffect, useState } from 'react';
import { Link, useNavigate, useParams, useLocation } from 'react-router-dom';
import { useAppDispatch, useAppSelector } from '../../hooks';
import {
  AddProductFormulationLog,
  getProductCategories,
  GetProductFormulationById,
  GetProductFormulations,
  GetProductFormulationLog,
  GetProductFormulationLogTags,
  ProductFormulationLogsFileInterface,
  pushAlertMessage,
  setDefaultProductFormulationLog,
  startAnimation,
  stopAnimation,
  UpdateProductFormulation,
  UpdateProductFormulationLog,
  getRefreshProduct,
  GetPlantReplacementGroups,
  deleteProductFormulationKPI,
  openDialog,
  closeDialog,
  GetProductFormulationActivityLogs,
  setProductFormulationsTabMenu,
  setProductTabMenu,
  AddDualTrailFormulationLogTest,
  GetDualTriangleLogTest
} from '../../slices';
import { ProductDetailComponent } from '../../components/Product';
import {
  decrypt,
  FilterReplacementListData,
  LoaderButtonIcon,
  MessageAlertDiv,
  NavigateWithToaster,
  ProductFormulationImage,
  S3PlantImage,
  S3ProductFormulationImage,
} from '../../helper';
import * as Images from '../../assets/images';
import { FileUploader } from 'react-drag-drop-files';
import _ from 'lodash';
import TinyMCEEditor, { ReadOnlyEditor } from '../../components/Editor';
import Select, {
  MultipleSelect,
  MultipleSelectTag,
  ReactMultiSelectInterface,
  ReactSelectInterface,
} from '../../components/Select';
import { SensoryTable } from '../../components/Product/SensoryTable';
import { SensoryForm } from '../../components/Product/SensoryForm';
import { SensoryTrialTable } from '../../components/Product/SensoryTrialTable';
import ApexChart from '../../components/Product/TrialGraph';
import { getProductTeamMembersByProductId, getUsers } from '../../slices/productTeamMembers';
import { ProductKPIs, deleteProductKPI, getKPIByProductId, getProductKpi, getSensoryEvaluationKPIByProductId, getTrialByFormulationId } from '../../slices/productKpis';
import { EditProductFormulationTable } from '../../components/Product/ProductFormulationDetail/EditProductFormulation/EditProductFormulationTable';
import { ADD_DUAL_TRIANGLE_TRIAL_FORMULATION, CONFIRMATION_BOX, CROP_IMAGE } from '../../components/DialogComponents';
import { EditProductFormulation } from '../../components/Product/ProductFormulationDetail/EditProductFormulation/EditProductFormulation';
import { ViewProductFormulationLogDetails } from '../../components/Product/ProductFormulationDetail/ProductFormulationLogDetails/ViewProductFormulationLogDetails';
import { ProductFormulationLogTab } from '../../components/Product/ProductFormulationDetail/ProductFormulationLogDetails';
import { ProductFormulationAcitvityLogs } from '../../components/Product/ProductFormulationDetail/ProductFormulationLogDetails/ProductFormulationActivityLog';
import { PRODUCT_FORMULATION_TAB_MENU } from '../../helper/Constants';
import ReactPlayer from 'react-player';
import { FormulationLogTestTable } from '../../components/Product/FormulationLogTestsTable';
import { DualTrialFormulationLogTable } from '../../components/Product/ProductFormulationDetail/SensoryEvaluations/DualTrialFormulationLogTable';
import { TriangleTrialFormulationLogTable } from '../../components/Product/ProductFormulationDetail/SensoryEvaluations/TriangleTrialFormulationLogTable';
import { HedonicFormulationLogTestTable } from '../../components/Product/ProductFormulationDetail/SensoryEvaluations/HedonicFormulationLogTestTable';
import moment from 'moment';


interface IObjectKeys {
  [key: string]: any;
}
export interface LocationState {
  redirect: string;
  reportTypeFilters: {
    reportType: string;
    startDate: number;
    endDate: number;
  };
}
interface Test {
  id: number;
  name: string;
  type: string;
  primary_formulation_id: number;
  all_formulation_ids: string;
  url: string;
  created_by: number;
  updated_by: number;
  created_at: string;
  updated_at: string;
}

export interface ProductFormulationStateInterface extends IObjectKeys {
  loading: boolean;
  comment: string;
  commentError: string;
  commentState: string;
  tags: string[];
  newDocuments: File[];
  existingDocuments: ProductFormulationLogsFileInterface[];
  existingDocumentDeletedIds: number[];
  documentsError: string;
  editForm: boolean;
  productFormulationData: any;
  productFormulationLogId: null | number;
}

const DefaultProductFormulationState: ProductFormulationStateInterface = {
  loading: false,
  comment: '',
  commentError: '',
  commentState: 'new',
  tags: [],
  newDocuments: [],
  existingDocuments: [],
  existingDocumentDeletedIds: [],
  documentsError: '',
  editForm: true,
  productFormulationLogId: null,
  productFormulationData: null,
};


export const setAdditiveIdsFunc = (currentEditGroup: any) => {
  const userProductadditiveIds: any = {};
  if (
    currentEditGroup &&
    currentEditGroup.formulationData &&
    currentEditGroup.formulationId > 0
  ) {
    currentEditGroup.formulationData.map((grp: any) => {
      if (grp.productAdditives) {
        Object.assign(userProductadditiveIds, {
          [grp.productAdditives.id]: {
            checked: true,
            percent: grp.percentage,
          },
        });
      }


    });
  }
  return userProductadditiveIds;
};

export const UploadedDocFile = (props: any) => {
  let { onDelete, fileName, fileType, disabled, image, type } = props;
  fileName = fileName;
  disabled = disabled;
  onDelete = onDelete;
  image = image;
  type = type;
  fileType = fileType == null ? '' : fileType.split('/').join('.').split('.');
  fileType = fileType[fileType.length - 1]; 
  const fileExtension = fileName.split('.').pop();
  const [isImageModalOpen, setIsImageModalOpen] = useState(false);
  const [previewImage, setPreviewImage] = useState<string | null>(null);

  const handleImageClick = (image: any) => {
    if (['png', 'jpg', 'jpeg', 'jfif', 'webp'].includes(fileType)) {
      setPreviewImage(image);
      setIsImageModalOpen(true);

    }
  };
  const closeImageModal = () => {
    setIsImageModalOpen(false);
    setPreviewImage(null);

  };
  return (
    <>
      {<div className="doc_wrap">
        <div className="docUploadInner">
          <div className="docImg">
            {!disabled && (
              <button className="removeBox" onClick={onDelete}>
                <img src={Images.CrossGraySvg} alt="" />
              </button>
            )}
            {   // Check if the fileType is one of these image types
              ['png', 'jpg', 'jpeg', 'jfif', 'webp'].includes(fileType) ? (
                <>
                  {type === 'existing' ? (
                    // Render an S3ProductFormulationImage component
                    <S3ProductFormulationImage
                      image={image}
                      src={Images.ImageFile}
                      className="document-image cursor-pointer"
                      onClick={() => {
                        handleImageClick(image);
                      }}
                    />
                  ) : (
                    // Otherwise, render a ProductFormulationImage component
                    <ProductFormulationImage
                      src={image ? URL.createObjectURL(image) : ''}
                      className="document-image"
                    />
                  )}
                </>
              ) : (
                <>
                  {
                    // If it's not an image type
                    type === 'existing' ?
                      (
                        <>
                            { // Check if it's a video type
                              ['mp4', 'mov', 'webm', 'quicktime'].includes(fileType) ? (
                                <ReactPlayer
                                  url={`${image.file.includes('https://') || image.file.includes('http://') ? image.file
                                    : process.env.S3_BASE_URL + '/productFormulationLog/files/' +
                                    image.user_product_formulation_log_id + '/' + image.file}`}
                                  controls={true}
                                  width={'100%'}
                                  height={'auto'}
                                />
                              ) :
                                // implement  download link for other file types
                                <a href={`${image.file.includes('https://') || image.file.includes('http://') ? image.file
                                  : process.env.S3_BASE_URL + '/productFormulationLog/files/' +
                                  image.user_product_formulation_log_id + '/' + image.file}`} download={fileName}
                                  target="_blank">
                                  <img
                                    src={['wmv', 'mpg', 'mp2', 'mpe', 'mpv'].includes(fileType) ?
                                      Images.VideoFileSvg : fileType === 'pdf' ? Images.PdfFileSvg : Images.DocFileSvg}
                                    className="document-image"
                                    alt=""
                                  />
                                </a>
                            }

                        </>
                      )
                      :
                      (
                        <>
                          { // Check if it's a video type on upload document
                            ['mp4', 'mov', 'webm', 'quicktime'].includes(fileExtension) ? (
                              <ReactPlayer
                                url={image ? URL.createObjectURL(image) : ''}
                                controls={true}
                                width={'100%'}
                                height={'auto'}
                              />
                            ) :
                              // implement  download link for other file types on upload document
                              <a href={image ? URL.createObjectURL(image) : ''} download={fileName}
                                target="_blank">
                                <img
                                  src={['mp4', 'mov', 'quicktime', 'wmv', 'webm', '', 'mpg', 'mp2', 'mpge', 'mpe', 'mpv'].includes(fileExtension) ?
                                    Images.VideoFileSvg : fileType === 'pdf' ? Images.PdfFileSvg : Images.DocFileSvg}
                                  className="document-image"
                                  alt=""
                                />
                              </a>
                          }

                        </>
                      )
                  }
               </>
            )}
          </div>
          <span className="file-name">{fileName}</span>
                  </div>
      </div>
      }
      {isImageModalOpen && previewImage && (
        <div
          className="image-modal"
          style={{
            width: '100%',
            height: '100vh',
            padding: '30px',
            position: 'fixed',
            top: '0',
            left: '0',
            right: '0',
            bottom: '0',
            background: 'rgba(0, 0, 0, 0.8)',
            display: isImageModalOpen ? 'flex' : 'none',
            justifyContent: 'center',
            alignItems: 'center',
            zIndex: 999,
          }}

        >
          <div className='document-img-modal position-relative'>
            <S3ProductFormulationImage
              image={image}
              src={Images.ImageFile}
              className="document-image-new"

            />
            <button
              onClick={closeImageModal}
            > <img src={Images.CloseWhiteIcon} alt="" /></button>
          </div>
        </div>
      )}
    </>
  );
};

export interface UploadedDocumentViewPropInterface {
  existingDocuments: ProductFormulationLogsFileInterface[] | null;
  newDocuments?: any[];
  removeDocument: Function;
  disabled: boolean;
  deletedIds?: number[];
  isName?:boolean;
  userName?:string;
  isURL?: boolean;
  weblink?: string;
}

export const UploadedDocumentView = (props: UploadedDocumentViewPropInterface) => {
  const {
    existingDocuments,
    newDocuments,
    removeDocument,
    disabled,
    deletedIds,
      } = props;
    return (
    <>
      <div className="docUpload">
        {existingDocuments &&
          existingDocuments.length > 0 &&
          existingDocuments.map((file: any, key: number) => {
            if (deletedIds && deletedIds.includes(file.id)) {
              return null;
            }
                        return (
              <UploadedDocFile
                onDelete={(e: any) => {
                  e.preventDefault();
                  removeDocument(file.id)
                }}
                fileName={file.file}
                image={file}
                type={'existing'}
                key={key}
                disabled={disabled}
                fileType={file.file}
                              />
            );
          })}
        {newDocuments &&
          newDocuments.length > 0 &&
          newDocuments.map((file: File, key: number) => (
              <UploadedDocFile
                onDelete={(e: any) => {
                  e.preventDefault();
                  removeDocument(key, true);
                }}
                fileName={file.name}
                type={'new'}
                image={file}
                key={key}
                disabled={disabled}
                fileType={file.type}
                              />
))}
      </div>
    </>
  );
};



export const UploadedDocFile_table = (props: any) => {
  let { onDelete, fileName, fileType, disabled, image, type, isName, file_name, userName, createdAt, isURL, weblink } = props;
  fileName = fileName;
  disabled = disabled;
  onDelete = onDelete;
  image = image;
  type = type;
  fileType = fileType == null ? '' : fileType.split('/').join('.').split('.');
  fileType = fileType[fileType.length - 1];
  
  const fileExtension = fileName.split('.').pop();
  const [isImageModalOpen, setIsImageModalOpen] = useState(false);
  const [previewImage, setPreviewImage] = useState<string | null>(null);
  const [isDocsModalOpen, setIsDocsModalOpen] = useState(false);
  const [previewDocs, setPreviewDocs] = useState<string | null>(null);
  const [isURLModalOpen, setIsURLModalOpen] = useState(false);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);

  const handleImageClick = (image: any) => {
    if (['png', 'jpg', 'jpeg', 'jfif', 'webp'].includes(fileType)) {
      setPreviewImage(image);
      setIsImageModalOpen(true);

    }
  };

  const handleDocsClick = (doc: any) => {  
    if (['doc', 'odt', 'docx', 'pdf', 'rtf', 'txt', 'xls', 'xlsx'].includes(fileType)) {
      setPreviewDocs(doc);
      setIsDocsModalOpen(true);
    }
  };

  const handleUrlClick = (url: any) => {  
      setPreviewUrl(url);
      setIsURLModalOpen(true);
      console.log("true", url);
      
  };

  const closeImageModal = () => {
    setIsImageModalOpen(false);
    setPreviewImage(null);
    setIsDocsModalOpen(false);
    setPreviewDocs(null);
    setIsURLModalOpen(false)
    setPreviewUrl(null)
    
  };
  return (
    <>
      {<div className="doc_wrap">
        <div className= {`${isName ? "docUploadInner_new" : "docUploadInner" } `}>
          <div className="table_docImg docImg">
            {!disabled && (
              <button className="removeBox removeBox-table" onClick={onDelete}>
                <img src={Images.CrossGraySvg} alt="" />
              </button>
            )}
            {   
              // Check if the fileType is one of these image types
              ['png', 'jpg', 'jpeg', 'jfif', 'webp'].includes(fileType) ? (
                <>
                  {
                    isURL?(<img
                      src={Images.Web}
                      className="table_image document-image"
                      alt=""
                      onClick={() => handleUrlClick(weblink)}
                    />):
                  type === 'existing' ? (
                    // Render an S3ProductFormulationImage component
                    <S3ProductFormulationImage
                      image={image}
                      src={Images.ImageFile}
                      className="table_image document-image cursor-pointer"
                      onClick={() => {
                        handleImageClick(image);
                      }}
                    />
                  ) : (
                    // Otherwise, render a ProductFormulationImage component
                    <ProductFormulationImage
                      src={image ? URL.createObjectURL(image) : ''}
                      className="table_image document-image "
                    />
                  )}
                </>
              ) : (
                <>
                  {
                    // If it's not an image type
                    isURL?(<img
                      src={Images.Web}
                      className="table_image document-image"
                      alt=""
                      onClick={() => handleUrlClick(weblink)}
                    />):
                    type === 'existing' ?
                      (
                        <>
                            { // Check if it's a video type
                              ['mp4', 'mov', 'webm', 'quicktime'].includes(fileType) ? (
                                <ReactPlayer
                                  url={`${image.file.includes('https://') || image.file.includes('http://') ? image.file
                                    : process.env.S3_BASE_URL + '/productFormulationLog/files/' +
                                    image.user_product_formulation_log_id + '/' + image.file}`}
                                  controls={true}
                                  width={'100%'}
                                  height={'auto'}
                                />
                              ) :
                                // implement  download link for other file types
                                // <a href={`${image.file.includes('https://') || image.file.includes('http://') ? image.file
                                //   : process.env.S3_BASE_URL + '/productFormulationLog/files/' +
                                //   image.user_product_formulation_log_id + '/' + image.file}`} download={fileName}
                                //   target="">
                                  <img
                                    src={['wmv', 'mpg', 'mp2', 'mpe', 'mpv'].includes(fileType) ?
                                      Images.VideoFileSvg : fileType === 'pdf' ? Images.PdfFileSvg : Images.DocFileSvg}
                                    className="table_image document-image"
                                    alt=""
                                    onClick={()=>handleDocsClick(image)}
                                  />
                                // </a>
                            }

                        </>
                      )
                      :
                      (
                        <>
                          { // Check if it's a video type on upload document
                            ['mp4', 'mov', 'webm', 'quicktime'].includes(fileExtension) ? (
                              <ReactPlayer
                                url={image ? URL.createObjectURL(image) : ''}
                                controls={true}
                                width={'100%'}
                                height={'auto'}
                              />
                            ) : ['url'].includes(fileType) ? (
                              (<img
                                src={Images.Web}
                                className="table_image document-image"
                                alt=""
                                onClick={() => handleUrlClick(weblink)}
                              />)
                            ) :
                              // implement  download link for other file types on upload document
                              <a href={image ? URL.createObjectURL(image) : ''} download={fileName}
                                target="">
                                <img
                                  src={['mp4', 'mov', 'quicktime', 'wmv', 'webm', '', 'mpg', 'mp2', 'mpge', 'mpe', 'mpv'].includes(fileExtension) ?
                                    Images.VideoFileSvg : fileType === 'pdf' ? Images.PdfFileSvg : Images.DocFileSvg}
                                  className="table_image document-image"
                                  alt=""
                                />
                              </a>
                          }

                        </>
                      )
                  }
               </>
            )}
          </div>
          {/* <span className={`${isName ? "" : "file-name" }`}>{isName ? `` : fileName}</span>
          {
            isName ? (
              <>
              <div className='docsName'>
                <span className={`${type !== "existing" ? "spna_new" : ""}`}>{file_name ? file_name : type == "new" ? fileName : ""}</span>
                <span>{userName ? userName : ""}</span>
                <span>{createdAt? createdAt : ""}</span>
              </div>
              </>
            ): null
          } */}
        </div>
      </div>
      }
      {isImageModalOpen && previewImage && (
        <div
          className="image-modal"
          style={{
            width: '100%',
            height: '100vh',
            padding: '30px',
            position: 'fixed',
            top: '0',
            left: '0',
            right: '0',
            bottom: '0',
            background: 'rgba(0, 0, 0, 0.8)',
            display: isImageModalOpen ? 'flex' : 'none',
            justifyContent: 'center',
            alignItems: 'center',
            zIndex: 999,
          }}
          onClick={closeImageModal}

        >
          <div className='document-img-modal position-relative'>
            <S3ProductFormulationImage
              image={image}
              src={Images.ImageFile}
              className="document-image-new"

            />
            <button
              onClick={closeImageModal}
            > <img src={Images.CloseWhiteIcon} alt="" /></button>
          </div>
        </div>
      )}

      {isDocsModalOpen && previewDocs && (
        <div
          className="image-modal"
          style={{
            width: '100%',
            height: '100vh',
            padding: '30px',
            position: 'fixed',
            top: '0',
            left: '0',
            right: '0',
            bottom: '0',
            background: 'rgba(0, 0, 0, 0.8)',
            display: isDocsModalOpen ? 'flex' : 'none',
            justifyContent: 'center',
            alignItems: 'center',
            zIndex: 999,
          }}
          // onClick={closeImageModal}
        >


          <div className='docs-modal' style={{position:"relative"}}>
            <iframe className={fileType}  width="100%" height="700" frameBorder="0" src={`https://docs.google.com/gview?url=${image.file.includes('https://') || image.file.includes('http://') ? image.file
                    : process.env.S3_BASE_URL + '/productFormulationLog/files/' +
                  image.user_product_formulation_log_id + '/' + image.file}&embedded=true`}>
            </iframe>
            <button style={{position:"absolute", zIndex:99, border:"1px solid", top: '8px', left: '8px', borderRadius: '4px'}}>
              <a href={`${image.file.includes('https://') || image.file.includes('http://') ? image.file
                : process.env.S3_BASE_URL + '/productFormulationLog/files/' +
                image.user_product_formulation_log_id + '/' + image.file}`} download={fileName}
                target="">
                  Download
              </a>

            </button>
            <div className='document-img-modal docs-close'>
              <button
                onClick={closeImageModal}
              > <img src={Images.CloseWhiteIcon} alt="" /></button>
          </div>

          </div>

          {/* <div className='document-img-modal position-relative'>
            <S3ProductFormulationImage
              image={image}
              src={Images.ImageFile}
              className="document-image-new"

            />
            <button
              onClick={closeImageModal}
            > <img src={Images.CloseWhiteIcon} alt="" /></button>
          </div> */}
        </div>
      )}

      {isURLModalOpen && previewUrl && (
        <div
        className="image-modal"
        style={{
          width: '100%',
          height: '100vh',
          padding: '30px',
          position: 'fixed',
          top: '0',
          left: '0',
          right: '0',
          bottom: '0',
          background: 'rgba(0, 0, 0, 0.8)',
          display: isURLModalOpen ? 'flex' : 'none',
          justifyContent: 'center',
          alignItems: 'center',
          zIndex: 999,
        }}
      >


        <div className='docs-modal' style={{position:"relative"}}>
          <iframe className={fileType}  width="100%" height="700" frameBorder="0" src={previewUrl}>
          </iframe>          
          <div className='document-img-modal docs-close'>
            <button
              onClick={closeImageModal}
            > <img src={Images.CloseWhiteIcon} alt="" /></button>
        </div>

        </div>
      </div>
      )}
    </>
  );
};


export const UploadedDocumentView_table = (props: UploadedDocumentViewPropInterface) => {
  const {
    existingDocuments,
    newDocuments,
    removeDocument,
    disabled,
    deletedIds,
    isName,
    userName,
    isURL,
    weblink
  } = props;
  
  const FormatDate = (date:string|null)=>{
    return moment(date).format("l")
  }
  return (
    <>
      <div className="docUpload_table docUpload ">
        {existingDocuments &&
          existingDocuments.length > 0 &&
          existingDocuments.map((file: any, key: number) => {
            if (deletedIds && deletedIds.includes(file.id)) {
              return null;
            }
            const date = FormatDate(file?.updated_at);
            return (
              <UploadedDocFile_table
                onDelete={(e: any) => {
                  e.preventDefault();
                  removeDocument(file.id)
                }}
                fileName={file.file}
                image={file}
                type={'existing'}
                key={key}
                disabled={disabled}
                fileType={file.file}
                file_name={file?.file_name}
                isName={isName}
                userName={userName}
                createdAt={date}
                isURL={isURL}
                weblink={weblink}
              />
            );
          })}
        {newDocuments &&
          newDocuments.length > 0 &&
          newDocuments.map((file: any, key: number) =>{
            
            const date = FormatDate(file?.lastModifiedDate);
            return (
              <UploadedDocFile_table
                onDelete={(e: any) => {
                  e.preventDefault();
                  removeDocument(file.type=='url'?file:key, true);
                }}
                fileName={file.name}
                type={'new'}
                image={file}
                key={key}
                disabled={disabled}
                fileType={file.type}
                userName={userName}
                isName={isName}
                createdAt={date}
              />

            )
          } 
          )}
      </div>
    </>
  );
};


export const ProductFormulationLogs = () => {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const params = useParams();
  const productId = +params?.productId;
  const productFormulationId = +params?.productFormulationId;
  const windowHistory = window.history;
  const [state, setState] = useState<ProductFormulationStateInterface>(
    DefaultProductFormulationState
  );
  const location = useLocation();
  const findLocation = location.state as LocationState ;
  const [grp, setGrp] = useState<any>(null);
  const [alertShow, setAlertShow] = useState<boolean>(true);


  const searchProductFormulationList = useAppSelector(
    (state) => state.searchReplacement.productFormulationList
  );
  const sensoryEvaluationData = useAppSelector((state) => state.productKpis.sensoryKPIData);
  const productFormulationTrialList = useAppSelector(
    (state) => state.productKpis.productSensoryTrialList
  );

  const productKPIList: ProductKPIs[] | any = useAppSelector(
    (state) => state.productKpis.productKpiData
  );
  const productTeamMemberList = useAppSelector(
    (state) => state.productTeamMembers.teamMemberData
  );
  const { alerts } = useAppSelector((state: any) => state.alerts);


  const [userProductadditiveIds, setAdditiveIds] = useState<any>(
    setAdditiveIdsFunc(grp)
  );

  const formulationData = {
    groupIds: {},
    additivePlantReplacementIds: {},
    userProductadditiveIds: userProductadditiveIds,
  };


  const [kpiDataProp, setkpiDataProp] = useState<any>({
    preparedByUserId: 0,
    conductedByUserId: 0,
    preparationSteps: '',
    objective: '',
    inference: '',
    approvedByUserId: 0,
    formulationResult: 0,
    isControlFormulation:0,
    preparedByUserIdError: '',
    conductedByUserIdError: '',
    preparationStepsError: '',
    objectiveError: '',
    inferenceError: '',
    approvedByUserIdError: '',
    formulationResultError: '',
    kpis: [],
    kpisError: '',
    workFlowStatus: ''
  });

  const handleSelectProp = (e: ReactSelectInterface) => {
    const { name, value } = e.target;
    setkpiDataProp({ ...kpiDataProp, [name]: value });
  };
  const handleEditorTextProp = (e: ReactSelectInterface , name:string) => {
    const value = e;
    setkpiDataProp({ ...kpiDataProp, [name]: value });
  };
  const resetSelectError = (name: string) => {
    setkpiDataProp((prevState: any) => ({ ...prevState, [`${name}Error`]: `` }));
  };
  const checkValidation = (name: string) => {
    if (!kpiDataProp[name] || kpiDataProp[name] === '') {
      setkpiDataProp((prevState: any) => ({
        ...prevState,
        [`${name}Error`]: `kpi.${name}Error`,
      }));
    }
  };
  const {
    productFormulationLogData,
    searchReplacementList,
    replacementGroupList,
    productFormulationDatas
  } = useAppSelector((state) => state.searchReplacement);
  const getformulationLogsTest = useAppSelector((state) => state.searchReplacement.dualTriangleTest );
  const {
    formulationDataForProduct, kpis
  } = useAppSelector((state) => state.searchReplacement.productFormulationDatas);
  const productData = useAppSelector((state) => state.product.product);
  const productFormulationActivityLogsData = useAppSelector((state) => state.searchReplacement.productFormulationActivityLogs
  );

  const { activeProductFormulationsTabMenu } = useAppSelector((state) => state.tabMenu);

  const replacementTags = useAppSelector(
    (state) => state.product.productFormulationTags
  );
  const productKPIs = useAppSelector((state) => state.productKpis.kpiListing);
  const replacementData: any = FilterReplacementListData(searchReplacementList);

  useEffect(() => {
    async function GetData() {
      await dispatch(startAnimation());
      await dispatch(getProductCategories());
      await handleGetFormulationIngredientDetailsByProductId();
      await dispatch(getProductKpi());
       if (activeProductFormulationsTabMenu === 'sensory-evaluations') {
        await handleGetSensoryEvaluationsProductId();
      } else if (activeProductFormulationsTabMenu === 'update-formulation') {
        await handleEditFormulation();
      } else if (activeProductFormulationsTabMenu === 'add-logs') {
        await handleGetProductFormulationLogs();
      } else if (activeProductFormulationsTabMenu === 'activity-logs') {
        await handleGetProductFormulationActivityLogs();
      }
      await dispatch(stopAnimation());
    }
    GetData();
  }, [activeProductFormulationsTabMenu]);

  async function handleGetFormulationIngredientDetailsByProductId() {
    await dispatch(GetProductFormulations(productId));
    await dispatch(getRefreshProduct(productId));
    await dispatch(GetPlantReplacementGroups(productId));
  }

  async function handleGetSensoryEvaluationsProductId() {
    await dispatch(getSensoryEvaluationKPIByProductId(productId));
    await dispatch(getTrialByFormulationId(productFormulationId));
    await dispatch(GetDualTriangleLogTest(productId,productFormulationId)); 
    await dispatch(getUsers());
  }

  async function handleEditFormulation() {
    await dispatch(getProductTeamMembersByProductId(productId));
    await dispatch(GetProductFormulationById(productFormulationId));
    await dispatch(getKPIByProductId(productId));
  }

  async function handleGetProductFormulationLogs() {
    await dispatch(GetProductFormulationLog(productId, productFormulationId));
    await dispatch(GetProductFormulationLogTags(productId));
  }

  async function handleGetProductFormulationActivityLogs() {
    await dispatch(GetProductFormulationActivityLogs(productId, productFormulationId));
  }

  useEffect(() => {
    if (formulationDataForProduct) {
      setGrp(formulationDataForProduct);
      const {
        approved_by_user_id,
        conducted_by_user_id,
        formulation_result,
        prepration_steps,
        prepared_by_user_id,
        is_control_formulation,
        objective,
        inference,
        workflow_status,
        servingSize
      } = formulationDataForProduct;
      setkpiDataProp({
        ...kpiDataProp,
        approvedByUserId: approved_by_user_id,
        conductedByUserId: conducted_by_user_id,
        formulationResult: formulation_result,
        preparationSteps: prepration_steps,
        objective: objective,
        inference: inference,
        workFlowStatus: workflow_status,
        preparedByUserId: prepared_by_user_id,
        isControlFormulation: is_control_formulation,
        servingSize:  servingSize,
        kpis:
          kpis &&
          kpis.map((val: any) => {
            return {
              label: val.name,
              id: val.id,
              value: val.user_product_kpi_lookup_id,
              isQuantify: val.is_quantify,
              lookupValue: val.user_product_kpi_lookup_value === null ? '' : val.user_product_kpi_lookup_value,
              lookupResult: val.user_product_kpi_lookup_result === null ? '' : val.user_product_kpi_lookup_result,
              observationLog: val.observation_log === null ? '' : val.observation_log,
              is_tested_in_external_lab: val.is_tested_in_external_lab,
              user_product_kpi_id: val.user_product_kpi_id?val.user_product_kpi_id : val.productkpiId,
              user_product_variant_id: val.user_product_variant_id
            };
          }),
      });
    }
  }, [formulationDataForProduct, kpis])


  useEffect(() => {
    const newData = searchProductFormulationList;
    let dataNotFound = false;
    if (newData.length > 0) {
      newData.map((data: any) => {
        if (data.formulationId === productFormulationId) {
          dataNotFound = false;
          setState((prevState) => ({
            ...prevState,
            productFormulationData: data,
          }));
        }
      });
    }
    if (dataNotFound && productData) {
      dispatch(
        pushAlertMessage({
          message: 'product.productReplacementAdditiveId',
          type: 'error',
        })
      );
      navigate('/', { replace: true });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchProductFormulationList]);

  useEffect(() => {
    const isLength = alerts.filter((obj: any) => obj.type === 'error').length > 0
    if (isLength) {
      setAlertShow(false);
    } else {
      setAlertShow(true);
    }

  }, [alerts.length])

  const handleIsestedByExternalLabCheckbox = (e: React.ChangeEvent<HTMLInputElement>, index: number) => {
    const { name, checked } = e.target;
    const cloned: any = [...kpiDataProp.kpis];
    if (checked) {
      cloned[index] = {
        ...cloned[index],
        [name]: "y",
      };
    } else {
      cloned[index] = {
        ...cloned[index],
        [name]: "n",
      };
    }
    setkpiDataProp({
      ...kpiDataProp,
      kpis: cloned,
    });
  }
  
  const handledeleteProductFormulationKPI = async (e: React.MouseEvent<HTMLIFrameElement>, index: number) => {
    dispatch(
      openDialog({
        config: CONFIRMATION_BOX,
        options: {
          confirmationText: `Are you sure you want to delete?`,
          submit: async () => {
            dispatch(closeDialog());
            const cloned: any = [...kpiDataProp.kpis];
            const id: number = cloned[index].id;
            await dispatch(startAnimation());
            await dispatch(deleteProductFormulationKPI(productId, productFormulationId, id, async (response: any) => {
              console.log(response)
              cloned.splice(index, 1);
              setkpiDataProp({
                ...kpiDataProp,
                kpis: cloned,
              });
            }));
            await dispatch(stopAnimation());
          },
        },
      })
    );
  };


  const handleSelectKPI = (e: React.ChangeEvent<HTMLInputElement>, index: number) => {
    const { name, value } = e.target;
    const cloned = [...kpiDataProp.kpis];
    if (name === 'lookupValue') {
      cloned[index] = {
        ...cloned[index],
        [name]: value,
        kpiValueError: '',
      };
    }
    else if (name === 'lookupResult') {
      cloned[index] = {
        ...cloned[index],
        [name]: value,
        kpiResultError: ''
      };
    } else if (name === 'observationLog') {
      cloned[index] = {
        ...cloned[index],
        [name]: value,
        kpiObservationError: ''
      };
    }

    if (name === 'value') {
      const selectedProductKPI = productKPIList.find((innerVal: any) => innerVal.productKPIDetails.id === value);

      if (selectedProductKPI && selectedProductKPI.productKPIDetails.is_quantify) {
        cloned[index].isQuantify = true;
        cloned[index].lookupResult = null;
      } else {
        cloned[index].isQuantify = false;
        cloned[index].lookupValue = null;
      }
    }
    setkpiDataProp({
      ...kpiDataProp,
      kpis: cloned,
    });
  };

  useEffect(() => {
    if (productFormulationLogData) {
      setState((prevState) => ({
        ...prevState,
        productFormulationLogId: productFormulationLogData?.id
          ? productFormulationLogData.id
          : null,
      }));
    }

    if (productFormulationLogData && productFormulationLogData?.id) {
      const {
        id,
        comment,
        productFormulationLogsFiles,
        productFormulationLogsTags,
      } = productFormulationLogData;
      let tags: string[] = [];
      if (productFormulationLogsTags && productFormulationLogsTags.length > 0) {
        tags = productFormulationLogsTags.map((tag) => tag.tag);
      }
      setState((prevState) => ({
        ...prevState,
        comment,
        existingDocuments: productFormulationLogsFiles ?? [],
        commentError: '',
        commentState: 'existing',
        tags,
        newDocuments: [],
        existingDocumentDeletedIds: [],
        documentsError: '',
        productFormulationLogId: id,
        editForm: false,
      }));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [productFormulationLogData]);

  if (isNaN(productId)) {
    return (
      <NavigateWithToaster
        message={'product.invalidId'}
        type={'error'}
        to={'/'}
        replace={true}
      />
    );
  }

  if (isNaN(productFormulationId)) {
    return (
      <NavigateWithToaster
        message={'product.productFormulationId'}
        type={'error'}
        to={'/'}
        replace={true}
      />
    );
  }

  const handleErrorKpis = () => {
    let hasError = false;
    let errorMessage = false;
    let kpiError = false
    const updatedKpis = kpiDataProp.kpis.map((kpi: any) => {
      let updatedKpi = { ...kpi };
      // if (updatedKpi.lookupValue === '') {
      //   updatedKpi.kpiValueError = true;
      //   hasError = true;
      //   kpiError = true
      // }
      if (updatedKpi.lookupResult === '') {
        updatedKpi.kpiResultError = true;
        hasError = true;
        kpiError = true
      }
      if ((updatedKpi.observationLog === '') && updatedKpi.isQuantify) {
        updatedKpi.kpiObservationError = true;
        hasError = true;
        kpiError = true
      }
      return updatedKpi;
    });
    if (!kpiDataProp.objective || kpiDataProp.objective.trim().length < 20) {
      setkpiDataProp((prevState: any) => ({
        ...prevState,
        objectiveError: 'objective.length',
      }));
      hasError = true;
      errorMessage = true
    }
    if (!kpiDataProp.inference) {
      setkpiDataProp((prevState: any) => ({
        ...prevState,
        inferenceError: 'inference.length',
      }));
      hasError = true;
      errorMessage = true
    }
    if (hasError && alertShow) {
      if (errorMessage && !kpiError) {
        dispatch(
          pushAlertMessage({
            type: 'error',
            message:
              'Please Fill required fields ',
          }))
      } else if (kpiError && !errorMessage) {
        window.scrollTo(0, document.body.scrollHeight / 2.5);
        dispatch(
          pushAlertMessage({
            type: 'error',
            message:
              'Please Fill required fields.',
          }))
      } else if (kpiError && errorMessage) {
        window.scrollTo(0, document.body.scrollHeight / 2.5);
        dispatch(
          pushAlertMessage({
            type: 'error',
            message:
              'Please Fill required fields.',
          }))
      }
    }
    setkpiDataProp((prevState: any) => ({
      ...prevState,
      kpis: updatedKpis,
    }));
    return !hasError;
  };
  const handleFocus = (index: number, field: string) => {
    let hasError = false;
    const updatedKpis = kpiDataProp.kpis.map((kpi: any, i: number) => {
      let updatedKpi = { ...kpi };
      // if (updatedKpi.lookupValue === '' && i == index) {
      //   updatedKpi.kpiValueError = true;
      //   hasError = true;
      // }
      if (updatedKpi.lookupResult === '' && i == index) {
        updatedKpi.kpiResultError = true;
        hasError = true;
      }
      if ((updatedKpi.observationLog === '' && i == index) && updatedKpi.isQuantify) {
        updatedKpi.kpiObservationError = true;
        hasError = true;
      }
      return updatedKpi;
    });
    setkpiDataProp((prevState: any) => ({
      ...prevState,
      kpis: updatedKpis,
    }));
    return !hasError;
  }
  const handleBlur = (index: number, field: string) => {
    let hasError = false;
    const updatedKpis = kpiDataProp.kpis.map((kpi: any, i: number) => {
      let updatedKpi = { ...kpi };
      // if (updatedKpi.lookupValue === '' && i == index) {
      //   updatedKpi.kpiValueError = true;
      //   hasError = true;
      // }
      if (updatedKpi.lookupResult === '' && i == index) {
        updatedKpi.kpiResultError = true;
        hasError = true;
      }
      if ((updatedKpi.observationLog === '' && i == index) && updatedKpi.isQuantify) {
        updatedKpi.kpiObservationError = true;
        hasError = true;
      }
      return updatedKpi;
    });
    setkpiDataProp((prevState: any) => ({
      ...prevState,
      kpis: updatedKpis,
    }));
    return !hasError;
  }
  const handleCommentChange = (comment: any) => {
    setState((prevState) => ({ ...prevState, comment: comment }));
  };


  const toggleValue = (name: string) => {
    setState((prevState) => ({ ...prevState, [name]: !state[name] }));
  };

  const changeEvent = (event: ReactMultiSelectInterface) => {
    const { value } = event.target;
    const trimValue = value.length > 0 ? value.map((obj: any) => obj?.replace(/^\s+/g, '')) : [];
    setState((prevProps) => ({ ...prevProps, tags: trimValue }));
  };

  const handleSubmit = async (event: React.MouseEvent<HTMLButtonElement>) => {
    event.preventDefault();
    const {
      tags,
      comment,
      newDocuments,
      productFormulationLogId,
      existingDocumentDeletedIds,
    } = state;
    const formData = new FormData();
    const filterComment = comment ?? '';
    formData.append(`tags`, tags.join(','));
    newDocuments &&
      _.map(newDocuments, async (imageFile: File, index: number) => {
        formData.append(`file${index + 1}`, imageFile);
      });
    formData.append('comment', filterComment);

    if (existingDocumentDeletedIds.length) {
      formData.append('fileIds', existingDocumentDeletedIds.join(','));
    }
    await setState((prevState) => ({ ...prevState, loading: true }));
    if (productFormulationLogId) {
      await dispatch(
        UpdateProductFormulationLog(
          productId,
          productFormulationId,
          productFormulationLogId,
          formData,
          async () => {
            await dispatch(
              GetProductFormulationLog(productId, productFormulationId)
            );
            setState((prevState) => ({ ...prevState, editForm: false }));
            scrollTo(0, 0);
          }
        )
      );
    } else {
      await dispatch(
        AddProductFormulationLog(
          productId,
          productFormulationId,
          formData,
          async ({ id }: any) => {
            scrollTo(0, 0);
            await dispatch(
              GetProductFormulationLog(productId, productFormulationId)
            );
            setState((prevState) => ({
              ...prevState,
              editForm: false,
              productFormulationLogId: id,
            }));
          }
        )
      );
    }
    await setState((prevState) => ({ ...prevState, loading: false }));
  };

  const RemoveDocument = (key: number, newDocument?: boolean) => {
    if (newDocument) {
      const newDocuments = [
        ...state.newDocuments
          .slice(0, key)
          .concat(...state.newDocuments.slice(key + 1)),
      ];
      setState((prevState) => ({
        ...prevState,
        newDocuments: newDocuments,
        documentsError: '',
      }));
    } else {
      const existingDocuments = [
        ...state.existingDocuments
          .slice(0, key)
          .concat(...state.existingDocuments.slice(key + 1)),
      ];
      setState((prevState) => ({
        ...prevState,
        existingDocuments: existingDocuments,
        existingDocumentDeletedIds: [...state.existingDocumentDeletedIds, key],
      }));
    }
  };

  const handleDocument = (files: File[]) => {
    if (files && files.length > 0) {
      const maxSize = 400 * 1024 * 1024;
      const fileData = _.map(files, (file) => file);
      const fileName = fileData[0]?.name;
      const fileVideo = fileName && fileName.split('.');
      const fileExtension = fileVideo && fileVideo[fileVideo.length - 1];
      const fixSizeExceeded = fileData.find((data) => data.size > 10 * 1024000);
      const fixSizeExceededVideo = fileData.find((data) => data.size > maxSize);
      if (fixSizeExceeded && !['mp4', 'mov', 'quicktime', 'wmv', 'webm', 'mpg', 'mp2', 'mpge', 'mpe', 'mpv'].includes(fileExtension)) {
        dispatch(
          pushAlertMessage({
            message: 'documentUpload.exceedSizeLimit10mb',
            type: 'error',
          })
        );
        return;
      } else if (['mp4', 'mov', 'quicktime', 'wmv', 'webm', 'mpg', 'mp2', 'mpge', 'mpe', 'mpv'].includes(fileExtension) && fixSizeExceededVideo) {
        dispatch(
          pushAlertMessage({
            message: 'documentUpload.exceedSizeLimit400mb',
            type: 'error',
          })
        );
        return;
      }
      if (['png', 'jpg', 'jpeg', 'jfif', 'webp'].includes(fileExtension) && (files && files.length <= 1)) {
        openCropper(files[0]);
      } else {
        setState((prevState) => ({
          ...prevState,
          newDocuments: [...prevState.newDocuments, ...fileData],
          documentsError: '',
        }));
      }
    }
  };
  const openCropper = (file: File) => {
    dispatch(
      openDialog({
        config: CROP_IMAGE,
        options: {
          image: file,
          aspectRatio: 1,
          enableZoom: true,
          submit: setProductFormualationImage,
        },
      })
    );
  };

  const setProductFormualationImage = (file: File) => {
    const converFile = [file];
    setState((prevState) => ({
      ...prevState,
      newDocuments: [...prevState.newDocuments, ...converFile],
      documentsError: '',
    }));
  };

  const prepardListOption = Array.from(
    new Set(productTeamMemberList.map((val) => val.user_id))
  ).map((outerVal) => {
    const theOne: any = productTeamMemberList.find(
      (innerVal) => innerVal.user_id === outerVal
    );
    return {
      label: `${theOne.first_name} ${theOne.last_name || ''}`,
      value: theOne.id,
    };
  });
  const KPIListOptions: any = Array.from(
    new Set(productKPIList.map((val: any) => val.productKPIDetails.id))
  ).map((outerVal) => {
    const theOne = productKPIList.find(
      (innerVal: any) => innerVal.productKPIDetails.id === outerVal
    );
    return {
      label: theOne.productKPIDetails.name,
      value: theOne.productKPIDetails.id,
    };
  });

  const handleUpdate = async () => {
    if (handleErrorKpis()) {
      const {
        approvedByUserId,
        conductedByUserId,
        formulationResult,
        preparationSteps,
        objective,
        inference,
        isControlFormulation,
        preparedByUserId,
        kpis,
        servingSize
      } = kpiDataProp;

      const { comment } = state
      const update = {
        formulationId: grp.formulation_id,
        approvedByUserId,
        conductedByUserId,
        formulationResult,
        preparationSteps,
        objective,
        inference,
        isControlFormulation,
        formulationData,
        preparedByUserId,
        formulationName: grp.formulation_name,
        comment,
        servingSize,
        formulationKPIData: kpis.map((val: any) => {
          return {
            id: val.id,
            user_product_kpi_lookup_id: val.value,
            user_product_kpi_id: val.user_product_kpi_id?val.user_product_kpi_id : val.productkpiId,
            kpi_name:val.label,
            user_product_kpi_lookup_value: val.lookupValue,
            user_product_kpi_lookup_result: val.lookupResult,
            observation_log: val.observationLog,
            is_tested_in_external_lab: val.is_tested_in_external_lab
          };
        })
      }
      // setReplacementGroupData(updatedData);
      await dispatch(startAnimation());
      await dispatch(
        UpdateProductFormulation(
          productId,
          grp.formulation_id,
          update
        )
      )
      await dispatch(stopAnimation());
    }
  };
  const closeDialogBox = () => {
    dispatch(closeDialog());
  };

  const openProductFormualtionTestModal = (type:string) => {
    dispatch(
      openDialog({
        config: ADD_DUAL_TRIANGLE_TRIAL_FORMULATION,
        options: {
           type,
           formulationId:productFormulationId,
           foodCategoryId: (productData && productData.food_category_id) || null,
          submit: async (testData: {name: string; formulationIds: string[]}) => {
            const data ={
              Name:testData.name,
              Type:type,
              formulationIds: testData.formulationIds
            }
            await dispatch(startAnimation());
            await dispatch(
              AddDualTrailFormulationLogTest(
                productId,
                productFormulationId,
                data
              )
            )
            await dispatch(GetDualTriangleLogTest(productId,productFormulationId))
            await dispatch(stopAnimation());
            closeDialogBox();
          },
        },
      })
    );
  };
  
  const navigateBack = () => {
    dispatch(setDefaultProductFormulationLog());
    if (windowHistory.state && windowHistory.state.idx > 0 && (findLocation && findLocation?.redirect !== null && ['report'].includes(findLocation.redirect))) {
      navigate('/reports',{state:{reportTypeFilters:findLocation.reportTypeFilters,redirect:'productFormulationLog'} })
    }else if(windowHistory.state && windowHistory.state.idx > 0){
      navigate(-1, { replace: true }); 
    } else {
      navigate(`/productDetail/${params.productId}`, { replace: true });
    }
  };

  const documentUploaded =
    state.existingDocuments.length + state.newDocuments.length > 0;
  const { productFormulationData } = state;

  const calculateTable = () => {
    let data1 = [], data2 = [];
    if (productFormulationData && productFormulationData.isReplacementGroupExist) {
      data1 = productFormulationData.formulationData
        .map((formulationDt: any) => {
          const groupIndex = replacementGroupList.findIndex(
            (item: any) => item.groupId === formulationDt.groupId
          );
          const gData: any = replacementGroupList[groupIndex];
          return groupIndex > -1
            ? {
              groupName: formulationDt.replacementGroupName,
              groupPercentage: !!formulationDt.weight ? formulationDt.weight : formulationDt.percentage,
              measurement_type: formulationDt.measurement_type,
              groupId: gData.groupId,
              data: replacementData.reduce((acc, rData) => {
                const rgData: any = (gData?.groupData || []).find(
                  ({ additivesPlantReplacementId }) =>
                    additivesPlantReplacementId ===
                    rData.additives_plant_replacement_id
                );
                return rgData ? [...acc, { ...rData, ...rgData, formulationName: formulationDt.formulationName, weight: formulationDt.weight, measurement_type: formulationDt.measurement_type }] : acc;
                // return rgData ? [...acc, { ...rData, ...rgData, formulationName: formulationDt.formulationName, percentage: formulationDt.percentage, weight: formulationDt.weight, measurement_type: formulationDt.measurement_type}] : acc;
              }, []),
            }
            : null;
        })
        .filter((val: any) => val)
        .map((val: any) => {
          const groupData = {
            groupName: val.groupName,
            groupId: val.groupId,
          };
          return val.data.length === 0
            ? val.measurement_type === 'weight'
              ? [{ measurement_type: val.measurement_type || null, weight: val.groupPercentage, ...groupData }, ...val.data]
              : [{ measurement_type: val.measurement_type || null, percentage: val.groupPercentage, ...groupData }, ...val.data]
            : val.data;
        });


    }
    if (productFormulationData &&
      productFormulationData.isReplacementExist) {
      data2 = replacementData
        .reduce((acc: any, rData: any) => {
          const rgData: any = (
            productFormulationData?.formulationData || []
          ).find(
            ({ additivePlantReplacementId }) =>
              additivePlantReplacementId ===
              rData.additives_plant_replacement_id
          );

          return rgData
            ? [...acc, { ...rData, ...rgData }]
            : acc;
        }, [])
    }
    let additiveData = [];
    if (
      productFormulationData &&
      productFormulationData.formulationData.length
    ) {
      additiveData = productFormulationData.formulationData
        .filter((data: any) => data?.productAdditives?.id)
        .map((data: any) => {
          return {
            plantName: data.additiveName,
            plantForm: data.plantForm ?? 'N/A',
            percentage: data.weight === null ? data.percentage : "0.0",
            weight: data.weight || "0",
            measurement_type: data.measurement_type || null,
            lab_sample_price: data.lab_sample_price || null           
          };
        });
    }
    
    let nutrionalData = [];
    if(productFormulationData && productFormulationData.formulationData &&  productFormulationData.formulationData[0] &&  productFormulationData.formulationData[0]?.nutrional_data){
      nutrionalData = productFormulationData.formulationData[0]?.nutrional_data;
    }
    let baseFormulationData = [];
    if (productFormulationData && productFormulationData.isBaseFormulationExist) {
      baseFormulationData = productFormulationData.formulationData
        .filter((data: any) => !data.isBaseformulation && data.baseProductFormulationId)
        .map((data: any) => {
          return {
            groupId: data.formulationId,
            groupName: data.baseFormulationName,
            percentage: data.weight === null ? data.percentage : "0.0",
            weight: data.weight || "0",
            measurement_type: data.measurement_type || null
          }
        })
    }
    let data = [...Array.prototype.concat.apply([], data1), ...data2, ...additiveData, ...baseFormulationData];
      data?.sort((a, b) => {
      const typeComparison = b?.measurement_type.localeCompare(a?.measurement_type);
      if (typeComparison === 0) {
          return parseFloat(b?.weight) - parseFloat(a?.weight);
      }
       return typeComparison;
      });
  
    const totalWeight = data.reduce((total, item) => {
      if (item.measurement_type === "weight" && item.weight) {
        return total + parseFloat(item.weight);
      }
      return total;
    }, 0);
    const totalPrice = data.reduce((total, item) => {
      if (item.lab_sample_price) {
        return total + parseFloat(item.lab_sample_price);
      }
      return total;
    }, 0);
    const servingSize = 100;
    return data.length === 0 ? null : <>
      <div className='d-flex justify-content-between'>
        <h4>Formulation Ingredient Details</h4>
        {/* <h5 className={`${productFormulationData?.worksFlowStatus === 'Approved'
          || productFormulationData?.worksFlowStatus === 'documentation_complete' ||
          productFormulationData?.worksFlowStatus === 'trial_complete' ? 'detail-approved-workflow' :
          productFormulationData?.worksFlowStatus === 'Rejected' ? 'detail-reject-workflow' : 'detail-workflow'
          }`}>{productFormulationData.worksFlowStatus}</h5> */}
      </div>
      <div className="addTables table-responsive">
        {/* <div className="primary-box"> */}
        <table className="table withoutStrips">
          <thead>
            <tr>
              <th>S.no</th>
              <th>Ingredients</th>
              <th>{productFormulationData?.toggle ? "Weight" : "% Range"}</th>
              <th>Cost</th>
            </tr>
          </thead>

          <tbody>
          {
            data.map((val, index) => {
              const lengthOfNumberAfterFixedSplit = val?.percentage && val?.percentage.toString().split('.').length;

              if (lengthOfNumberAfterFixedSplit === 1 && val?.percentage) {
                val.percentage = parseInt(val.percentage).toFixed(1);
              }


              if (val?.extractionSample) {
                const extractionSample = val.extractionSample.find(sample => sample.lab_sample_id === val.labSampleId);
                const nutritionalData = extractionSample?.labSamples?.[0]?.lab_samples_validation?.observation_inputs?.nutritional;
                const weight = val?.weight;

              }

              return (
                <tr key={index}>
                  <td>{index + 1}</td>
                  <td>
                    {val?.groupId ? `${val?.groupName} ${val?.name ? val?.name : ''}` : val?.plantName}
                  </td>
                  <td>
                    {productFormulationData?.toggle ? Number(val?.weight).toFixed(3) : val?.percentage}
                  </td>
                  <td>{val?.lab_sample_price?val?.lab_sample_price:null}
                  </td>

                </tr>
              );
            })
          }

            {
              productFormulationData?.toggle ?
                <tr>
                  <td></td>
                  <td><b>Total </b> </td>
                  <td>{totalWeight.toFixed(3)}</td>
                  <td>{totalPrice.toFixed(3)}</td>
                  <td></td>
                </tr> : ''
            }
          </tbody>
        </table>
      </div>
      <div className='d-flex justify-content-between'>
        <h4><br></br>Nutrional Information Table</h4>
      </div>
      <div className="addTables table-responsive">
        <table className="table withoutStrips">
          <thead>
            <tr>
              <th> </th>
              <th>100 g</th>
              <th>Serving size : ({productFormulationData?.servingSize}g)</th>
              <th>(%) Daily Value</th>
            </tr>
          </thead>

          <tbody> { nutrionalData.map((nturionDt: any) => {
            console.log(nturionDt)
            return (
                  <tr>
                  <td>{nturionDt.name}</td>
                  <td>{nturionDt.value/100} </td>
                  <td>{(nturionDt.value*productFormulationData?.servingSize)}</td>
                  <td>
                      {nturionDt.value>0?['proteins', 'saturatedFats', 'cholesterol','fiber','carbohydrates','addedSugars','sodium'].includes(nturionDt.column)?(100*(productFormulationData?.servingSize/nturionDt.value)).toFixed(3):"":""}
                  </td>
                </tr> 
            );
           } )
          }
                
          </tbody>
        </table>
      </div>
    </>
  }

  const renderTab = () => {
    if (activeProductFormulationsTabMenu === 'formulation-ingredients') {
      return calculateTable();
    } else if (activeProductFormulationsTabMenu === 'sensory-evaluations') {
      return (
      <>
      {sensoryEvaluationData && sensoryEvaluationData.length > 0
        ?
        <SensoryTable data={sensoryEvaluationData as any} 
        // foodCategoryId={productData?.food_category_id}
        >
        </SensoryTable>
        :
        <div className='mx-auto text-center'>
          No Sensory Evaluation found!
        </div>}
      <SensoryTrialTable workFlowStatus={kpiDataProp.workFlowStatus} productFormulationTrialList={productFormulationTrialList} formulationId={productFormulationId} />
      {productFormulationTrialList && productFormulationTrialList.length > 0
        ?
        <>
        <ApexChart productFormulationTrialList={productFormulationTrialList} />
        </>
        :
        ''}
          <DualTrialFormulationLogTable handleModal={openProductFormualtionTestModal} tableData={getformulationLogsTest} />
          <TriangleTrialFormulationLogTable handleModal={openProductFormualtionTestModal} tableData={getformulationLogsTest}/>
          <HedonicFormulationLogTestTable handleModal={openProductFormualtionTestModal} tableData={getformulationLogsTest}  productId={productId}/>
      </>
      );
    } else if (activeProductFormulationsTabMenu === 'update-formulation') {
      return <EditProductFormulation
      state={state}
      kpiDataProp={kpiDataProp}
      prepardListOption={prepardListOption}
      checkValidation={checkValidation}
      handleFocus={handleFocus}
      resetSelectError={resetSelectError}
      handleErrorKpis={handleErrorKpis}
      handleSelectProp={handleSelectProp}
      handleUpdate={handleUpdate}
      handleSelectKPI={handleSelectKPI}
      handleIsestedByExternalLabCheckbox={handleIsestedByExternalLabCheckbox}
      KPIListOptions={KPIListOptions}
      handledeleteProductFormulationKPI={handledeleteProductFormulationKPI}
      handleBlur={handleBlur}
      productKPIList={productKPIList}
      handleEditorTextProp={handleEditorTextProp}
    />;
    } else if (activeProductFormulationsTabMenu === 'add-logs') {
      return <ProductFormulationLogTab
      state={state}
      handleCommentChange={handleCommentChange}
      documentUploaded={documentUploaded}
      RemoveDocument={RemoveDocument}
      handleDocument={handleDocument}
      changeEvent={changeEvent}
      replacementTags={replacementTags}
      handleSubmit={handleSubmit}
      toggleValue={toggleValue}
    />;
    } else if (activeProductFormulationsTabMenu === 'activity-logs') {
      return <ProductFormulationAcitvityLogs productFormulationActivityLogsData={productFormulationActivityLogsData} />;
    }

  };

  return (
    <>
      <section className="main-section">
        <div className="container-fluid">
          <div className="d-flex mb-4">
            <div  className="backBtn hover-effect" onClick={() => { navigateBack(); 
            // dispatch(setProductTabMenu('product-ingredients')); 
            dispatch(setProductTabMenu('project-report')); 
            dispatch(setProductFormulationsTabMenu('formulation-ingredients'));
             
             }}>
            <i className="fa-solid fa-angle-left me-2" />
              Back
            </div>
          </div>
          <div className="inner-section color-red">
            <ProductDetailComponent
              disabled={state.loading}
              encryptedProductId={params.productId ?? ''}
              showButtons={false}
              productId={productId}
            />
          </div>
          <div className="inner-section">
            <div className="d-flex">
              <div className="nav flex-column nav-pills" id="v-pills-tab" role="tablist" aria-orientation="vertical">
              {PRODUCT_FORMULATION_TAB_MENU.length > 0 && PRODUCT_FORMULATION_TAB_MENU.map(({ ID, LABEL }) => {
                  return (
                    <button
                      key={ID}
                      className={`nav-link ${activeProductFormulationsTabMenu === ID ? 'active' : ''}`}
                      id={`v-pills-${ID}-tab`}
                      data-bs-toggle="pill"
                      data-bs-target={`#v-pills-${ID}`}
                      type="button" role="tab"
                      aria-controls="v-pills-ingredients" aria-selected="true"
                      onClick={() => dispatch(setProductFormulationsTabMenu(ID))}>
                      <span>{LABEL}</span>
                      <img src={Images.ArrowWhiteSvg} alt="" />
                    </button>
                  )
                })}
                {/* <button className="nav-link active" id="v-pills-formulation-ingredients-tab" data-bs-toggle="pill" data-bs-target="#v-pills-formulation-ingredients" type="button" role="tab" aria-controls="v-pills-formulation-ingredients" aria-selected="true" onClick={handleGetFormulationIngredientDetailsByProductId}><span>Ingredients</span> <img src={Images.ArrowWhiteSvg} alt="" /></button>
                <button className="nav-link" id="v-pills-sensory-evaluation-table-tab" data-bs-toggle="pill" data-bs-target="#v-pills-sensory-evaluation-table" type="button" role="tab" aria-controls="v-pills-sensory-evaluation-table" aria-selected="false" onClick={handleGetSensoryEvaluationsProductId}><span>Sensory Evaluations</span> <img src={Images.ArrowWhiteSvg} alt="" /></button>
                <button className="nav-link" id="v-pills-edit-formulations-tab" data-bs-toggle="pill" data-bs-target="#v-pills-edit-formulations" type="button" role="tab" aria-controls="v-pills-edit-formulations" aria-selected="false" onClick={handleEditFormulation}><span>Update</span> <img src={Images.ArrowWhiteSvg} alt="" /></button>
                <button className="nav-link" id="v-pills-add-logs-tab" data-bs-toggle="pill" data-bs-target="#v-pills-add-logs" type="button" role="tab" aria-controls="v-pills-add-logs" aria-selected="false" onClick={handleGetProductFormulationLogs}><span>{state.productFormulationLogId && state.productFormulationData ? 'Edit Logs' : 'Add Logs'}</span> <img src={Images.ArrowWhiteSvg} alt="" /></button>
                <button className="nav-link" id="v-pills-activity-logs-tab" data-bs-toggle="pill" data-bs-target="#v-pills-activity-logs" type="button" role="tab" aria-controls="v-pills-activity-logs" aria-selected="false" onClick={handleGetProductFormulationActivityLogs}><span>Activity Logs</span> <img src={Images.ArrowWhiteSvg} alt="" /></button> */}
              </div>

              <div className="tab-content" id="v-pills-tabContent">
                <div className={'tab-pane fade show active'} id={`v-pills-${activeProductFormulationsTabMenu}`} role="tabpanel" aria-labelledby={`v-pills-${activeProductFormulationsTabMenu}-tab`} tabIndex={0}>
                <div className="additivesList">
                  {renderTab()}
                </div>
                </div>
                {/* <div className="tab-pane fade show active" id="v-pills-formulation-ingredients" role="tabpanel" aria-labelledby="v-pills-formulation-ingredients-tab" tabIndex={0}>
                  <div className="additivesList">
                    {calculateTable()}
                  </div>
                </div>
                <div className="tab-pane fade" id="v-pills-sensory-evaluation-table" role="tabpanel" aria-labelledby="v-pills-sensory-evaluation-table-tab" tabIndex={0}>
                  <div className="additivesList">
                    {sensoryEvaluationData && sensoryEvaluationData.length
                      ?
                      <SensoryTable data={sensoryEvaluationData as any}></SensoryTable>
                      :
                      <div className='mx-auto text-center'>
                        No Sensory Evaluation found!
                      </div>}
                    <SensoryTrialTable workFlowStatus={kpiDataProp.workFlowStatus} productFormulationTrialList={productFormulationTrialList} formulationId={productFormulationId} />
                    {productFormulationTrialList && productFormulationTrialList.length > 0
                      ?
                      <ApexChart productFormulationTrialList={productFormulationTrialList} />
                      :
                      ''}
                  </div>
                </div>
                <div className="tab-pane fade" id="v-pills-edit-formulations" role="tabpanel" aria-labelledby="v-pills-edit-formulations-tab" tabIndex={0}>
                  <EditProductFormulation
                    state={state}
                    kpiDataProp={kpiDataProp}
                    prepardListOption={prepardListOption}
                    checkValidation={checkValidation}
                    handleFocus={handleFocus}
                    resetSelectError={resetSelectError}
                    handleErrorKpis={handleErrorKpis}
                    handleSelectProp={handleSelectProp}
                    handleUpdate={handleUpdate}
                    handleSelectKPI={handleSelectKPI}
                    handleIsestedByExternalLabCheckbox={handleIsestedByExternalLabCheckbox}
                    KPIListOptions={KPIListOptions}
                    handledeleteProductFormulationKPI={handledeleteProductFormulationKPI}
                    handleBlur={handleBlur}
                  />
                </div>
                <div className="tab-pane fade" id="v-pills-add-logs" role="tabpanel" aria-labelledby="v-pills-add-logs-tab" tabIndex={0}>
                  <ProductFormulationLogTab
                    state={state}
                    handleCommentChange={handleCommentChange}
                    documentUploaded={documentUploaded}
                    RemoveDocument={RemoveDocument}
                    handleDocument={handleDocument}
                    changeEvent={changeEvent}
                    replacementTags={replacementTags}
                    handleSubmit={handleSubmit}
                    toggleValue={toggleValue}
                  />
                </div>

                <ProductFormulationAcitvityLogs productFormulationActivityLogsData={productFormulationActivityLogsData} /> */}

              </div>
            </div>
          </div>


          {/* {productFormulationData &&
            productFormulationData.isNonReplacedAdditiveExist && (
            <>
            </>
          )} */}


        </div>
      </section>
    </>
  );
};