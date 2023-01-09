import React, { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { useAppDispatch, useAppSelector } from '../../hooks';
import {
  AddProductFormulationLog,
  getProductCategories,
  GetProductFormulationLog,
  GetProductFormulationLogTags,
  ProductFormulationLogsFileInterface,
  pushAlertMessage,
  setDefaultProductFormulationLog,
  startAnimation,
  stopAnimation,
  UpdateProductFormulationLog,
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
import {
  MultipleSelectTag,
  ReactMultiSelectInterface,
} from '../../components/Select';

interface IObjectKeys {
  [key: string]: any;
}

interface ProductFormulationStateInterface extends IObjectKeys {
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

export const ProductFormulationLogs = () => {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const params = useParams();
  const productId = +decrypt(params.productId);
  const productFormulationId = +params.productFormulationId;
  const windowHistory = window.history;
  const [state, setState] = useState<ProductFormulationStateInterface>(
    DefaultProductFormulationState
  );
  const searchProductFormulationList = useAppSelector(
    (state) => state.searchReplacement.productFormulationList
  );
  const {
    productFormulationLogData,
    searchReplacementList,
    replacementGroupList,
  } = useAppSelector((state) => state.searchReplacement);
  const productData = useAppSelector((state) => state.product.product);

  const replacementTags = useAppSelector(
    (state) => state.product.productFormulationTags
  );

  const replacementData: any = FilterReplacementListData(searchReplacementList);

  useEffect(() => {
    async function GetData() {
      await dispatch(startAnimation());
      await dispatch(getProductCategories());
      await dispatch(GetProductFormulationLog(productId, productFormulationId));
      await dispatch(GetProductFormulationLogTags(productId));
      await dispatch(stopAnimation());
    }
    GetData();
  }, []);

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
  const handleCommentChange = (comment: any) => {
    setState((prevState) => ({ ...prevState, comment: comment }));
  };

  const resetErrorMessage = () => {
    setState((prevState) => ({ ...prevState, commentError: '' }));
  };

  const checkValidationError = () => {
    let comment = state.comment;
    comment = comment.replace(/\n/g, '');
    comment = comment.split('<br>').join('');
    comment = comment.split('&nbsp;').join('');
    comment = comment.replace(/ style="[^"]*"/g, '');
    comment = comment.split('<p></p>').join('');
    comment = comment.split('<div></div>').join('');
    comment = comment.split('<pre></pre>').join('');
    comment = comment.split('<div></div>').join('');
    comment = comment.split('<h1></h1>').join('');
    comment = comment.split('<h2></h2>').join('');
    comment = comment.split('<h3></h3>').join('');
    comment = comment.split('<h4></h4>').join('');
    comment = comment.split('<h5></h5>').join('');
    comment = comment.split('<h6></h6>').join('');

    let error = false;
    if (comment.trim().length === 0) {
      setState((prevState) => ({
        ...prevState,
        commentError: 'comment.required',
      }));
      error = true;
    }
    return error;
  };

  const toggleValue = (name: string) => {
    setState((prevState) => ({ ...prevState, [name]: !state[name] }));
  };

  const changeEvent = (event: ReactMultiSelectInterface) => {
    const { value } = event.target;
    setState((prevProps) => ({ ...prevProps, tags: value }));
  };

  const handleSubmit = async (event: React.MouseEvent<HTMLButtonElement>) => {
    event.preventDefault();
    if (!checkValidationError()) {
      const {
        tags,
        comment,
        newDocuments,
        productFormulationLogId,
        existingDocumentDeletedIds,
      } = state;
      const formData = new FormData();
      formData.append(`tags`, tags.join(','));
      newDocuments &&
        _.map(newDocuments, async (imageFile: File, index: number) => {
          formData.append(`file${index + 1}`, imageFile);
        });
      formData.append('comment', comment);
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
    }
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
      const fileData = _.map(files, (file) => file);
      const fixSizeExceeded = fileData.find((data) => data.size > 10 * 1024000);
      if (fixSizeExceeded) {
        dispatch(
          pushAlertMessage({
            message: 'documentUpload.exceedSizeLimit10mb',
            type: 'error',
          })
        );
        return;
      }
      setState((prevState) => ({
        ...prevState,
        newDocuments: [...prevState.newDocuments, ...fileData],
        documentsError: '',
      }));
    }
  };

  const navigateBack = () => {
    dispatch(setDefaultProductFormulationLog());
    if (windowHistory.state && windowHistory.state.idx > 0) {
      navigate(-1, { replace: true });
    } else {
      navigate(`/productDetail/${params.productId}`, { replace: true });
    }
  };

  const documentUploaded =
    state.existingDocuments.length + state.newDocuments.length > 0;
  const { productFormulationData } = state;

  interface UploadedDocumentViewPropInterface {
    existingDocuments: ProductFormulationLogsFileInterface[] | null;
    newDocuments?: any[];
    removeDocument: Function;
    disabled: boolean;
    deletedIds?: number[];
  }

  const UploadedDocumentView = (props: UploadedDocumentViewPropInterface) => {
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
                  onDelete={() => removeDocument(file.id)}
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
                onDelete={() => removeDocument(key, true)}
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

  const UploadedDocFile = (props: any) => {
    let { onDelete, fileName, fileType, disabled, image, type } = props;
    fileName = fileName;
    disabled = disabled;
    onDelete = onDelete;
    image = image;
    type = type;
    fileType = fileType.split('/').join('.').split('.');
    fileType = fileType[fileType.length - 1];
    return (
      <div className="docUploadInner">
        <div className="docImg">
          {!disabled && (
            <button className="removeBox" onClick={onDelete}>
              <img src={Images.CrossGraySvg} alt="" />
            </button>
          )}
          {['png', 'jpg', 'jpeg', 'webp'].includes(fileType) ? (
            <>
              {type === 'existing' ? (
                <S3ProductFormulationImage
                  image={image}
                  src={Images.ImageFile}
                  className="document-image"
                />
              ) : (
                <ProductFormulationImage
                  src={image ? URL.createObjectURL(image) : ''}
                  className="document-image"
                />
              )}
            </>
          ) : (
            <img
              src={fileType === 'pdf' ? Images.PdfFileSvg : Images.DocFileSvg}
              className="document-image"
              alt=""
            />
          )}
        </div>
        <span className="file-name">{fileName}</span>
      </div>
    );
  };
  console.log(productFormulationData);
  return (
    <>
      <section className="main-section">
        <div className="container">
          <div className="d-flex mb-4">
            <Link
              to="#"
              className="backBtn hover-effect"
              onClick={() => navigateBack()}
            >
              <i className="fa-solid fa-angle-left me-2" />
              Back
            </Link>
          </div>
          <div className="inner-section">
            <ProductDetailComponent
              disabled={state.loading}
              encryptedProductId={params.productId ?? ''}
              showButtons={false}
              productId={productId}
            />

            <div className="additivesList addLOgs">
              {productFormulationData &&
                productFormulationData.formulationName && (
                  <h3>{productFormulationData.formulationName}</h3>
                )}
              {productFormulationData &&
                productFormulationData.isReplacementGroupExist &&
                productFormulationData.formulationData.map(
                  (formulationDt: any) => {
                    const groupIndex = replacementGroupList.findIndex(
                      (item) => item.groupId === formulationDt.groupId
                    );

                    const gData = replacementGroupList[groupIndex];
                    return (
                      groupIndex > -1 && (
                        <>
                          <div className="heading-small-New">
                            <div className="firstHead">
                              <strong>Group Name :</strong>
                              <span>{formulationDt.replacementGroupName}</span>
                            </div>
                            <div className="secHead">
                              <strong>Percentage: </strong>
                              <span>{formulationDt.percentage}%</span>
                            </div>
                          </div>
                          <div
                            className="smallBOx smallBOx-inner"
                            key={formulationDt.groupId}
                          >
                            <div className="prdcttext custom-3Col">
                              {replacementData
                                .reduce((acc, rData) => {
                                  const rgData = (gData?.groupData || []).find(
                                    ({ additivesPlantReplacementId }) =>
                                      additivesPlantReplacementId ===
                                      rData.additives_plant_replacement_id
                                  );

                                  return rgData
                                    ? [...acc, { ...rData, ...rgData }]
                                    : acc;
                                }, [])
                                .map((data, key) => (
                                  <div
                                    className="smallBOx smallBOx-inner"
                                    key={key}
                                  >
                                    <div className="prdctImg">
                                      <S3PlantImage
                                        image={data.plantImage}
                                        src={Images.DefaultProduct}
                                        alt=""
                                      />
                                    </div>
                                    <div className="prdcttext">
                                      <h6>{data.plantName}</h6>
                                      <span>
                                        <strong>Part of Plant: </strong>
                                        {data.plantParts ?? 'N/A'}
                                      </span>
                                      <span>
                                        <strong>Form: </strong>
                                        {data.plantForm ?? 'N/A'}
                                      </span>
                                      <span>
                                        <strong>Functionalities: </strong>
                                        {data.functionalities ?? 'N/A'}
                                      </span>
                                      <span>
                                        <strong>Percentage: </strong>
                                        {`${data.percentage}%`}
                                      </span>
                                    </div>
                                  </div>
                                ))}
                            </div>
                          </div>
                        </>
                      )
                    );
                  }
                )}

              {productFormulationData &&
                productFormulationData.isReplacementExist && (
                  <>
                    <div className="heading-small-New">
                      <div className="firstHead">
                        <strong>Replacements :</strong>
                      </div>
                    </div>

                    <div className="smallBOx">
                      <div className="prdcttext custom-3Col">
                        {replacementData
                          .reduce((acc, rData) => {
                            const rgData = (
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
                          .map((data: any) => {
                            return (
                              <div
                                className="smallBOx smallBOx-inner"
                                key={data.additives_plant_replacement_id}
                              >
                                <div className="prdctImg">
                                  <S3PlantImage
                                    image={data.plantImage}
                                    src={Images.DefaultProduct}
                                    alt=""
                                  />
                                </div>
                                <div className="prdcttext">
                                  <h6>{data.plantName}</h6>
                                  <span>
                                    <strong>Part of Plant: </strong>
                                    {data.plantParts ?? 'N/A'}
                                  </span>
                                  <span>
                                    <strong>Form: </strong>
                                    {data.plantForm ?? 'N/A'}
                                  </span>
                                  <span>
                                    <strong>Functionalities: </strong>
                                    {data.functionalities ?? 'N/A'}
                                  </span>
                                  <span>
                                    <strong>Percentage: </strong>
                                    {`${data.percentage}%`}
                                  </span>
                                </div>
                              </div>
                            );
                          })}
                      </div>
                    </div>
                  </>
                )}

              {productFormulationData &&
                productFormulationData.isNonReplacedAdditiveExist && (
                  <>
                    <div className="heading-small-New">
                      <div className="firstHead">
                        <strong>Non-Replaced Indregients :</strong>
                      </div>
                    </div>
                    <div className="smallBOx">
                      <div className="prdcttext custom-3Col">
                        {productFormulationData.formulationData.map(
                          (data: any) => {
                            return (
                              data.userProductAdditiveIds > 0 && (
                                <div
                                  className="smallBOx smallBOx-inner"
                                  key={data.userProductAdditiveIds}
                                >
                                  <div className="prdcttext">
                                    <h6>{data.additiveName}</h6>

                                    <span>
                                      <strong>Food Category: </strong>
                                      {data.additiveFoodCategoryName ?? 'N/A'}
                                    </span>
                                    <span>
                                      <strong>Functionality: </strong>
                                      {data.additiveFunctionalityName ?? 'N/A'}
                                    </span>
                                    <span>
                                      <strong>Percentage: </strong>
                                      {`${data.percentage}%`}
                                    </span>
                                  </div>
                                </div>
                              )
                            );
                          }
                        )}
                      </div>
                    </div>
                  </>
                )}

              <h4>
                {state.productFormulationLogId && state.productFormulationData
                  ? 'Edit Logs'
                  : 'Add Logs'}
              </h4>

              {state.editForm ? (
                <>
                  <div className="addTables">
                    <div className="form-outline mb-4 position-relative">
                      <label htmlFor="comments">Comments</label>

                      {!state.loading ? (
                        <TinyMCEEditor
                          value={state.comment}
                          init={{
                            height: 250,
                            menubar: false,
                            branding: false,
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
                                  element.style.borderColor = 'red';
                                }
                              });
                            },
                          }}
                          className={`error`}
                          onFocus={resetErrorMessage}
                          onBlur={checkValidationError}
                          onEditorChange={handleCommentChange}
                        />
                      ) : (
                        <>
                          <ReadOnlyEditor value={state.comment} />
                        </>
                      )}

                      <MessageAlertDiv
                        message={state.commentError}
                        type={'error'}
                      />
                    </div>

                    <div className="row docS">
                      {documentUploaded && (
                        <div className="col-sm-7">
                          <label htmlFor="Documents">Documents/Images</label>

                          <UploadedDocumentView
                            existingDocuments={state.existingDocuments}
                            newDocuments={state.newDocuments}
                            disabled={state.loading}
                            deletedIds={state.existingDocumentDeletedIds}
                            removeDocument={RemoveDocument}
                          />
                        </div>
                      )}

                      {!state.loading && (
                        <div className={'col-sm-5'}>
                          <div className="form-outline mb-4 position-relative">
                            {!documentUploaded && (
                              <label htmlFor="Documents">
                                Documents/Images
                              </label>
                            )}
                            <div className="dragAndDrop w-100">
                              <FileUploader
                                handleChange={handleDocument}
                                name="file"
                                multiple={true}
                                className="form-control"
                                id="formFile"
                                types={[
                                  'doc',
                                  'docx',
                                  'odt',
                                  'pdf',
                                  'rtf',
                                  'txt',
                                  'xls',
                                  'xlsx',
                                  'jpg',
                                  'jpeg',
                                  'png',
                                  'webp',
                                ]}
                              >
                                <label
                                  className="cursor-pointer  combineDocument uploadSec cursor-pointer"
                                  htmlFor="formFile"
                                >
                                  <img
                                    className="dummy"
                                    src={Images.DocumentCombo}
                                    alt=""
                                  />
                                  <div>
                                    <div className="mt-2">
                                      Drag and drop documents or images
                                    </div>
                                    <div>
                                      <span className="">
                                        Extensions allowed are doc, docx, odt,
                                        pdf, rtf, txt, xls, xlsx, jpg, jpeg, png
                                        and webp.
                                      </span>
                                    </div>
                                  </div>
                                </label>
                              </FileUploader>
                            </div>
                          </div>
                        </div>
                      )}
                    </div>

                    <div className="form-outline mb-4 formInput">
                      <label className="form-label" htmlFor="form2Example1">
                        Tags
                      </label>
                      <div className="form-group Tag">
                        <MultipleSelectTag
                          disabled={state.loading}
                          placeholder={'Add Tags'}
                          name={'tag'}
                          className={'multi-select-tag'}
                          onChange={changeEvent}
                          value={state.tags}
                          options={replacementTags ?? []}
                        />
                      </div>
                    </div>

                    <div className="d-flex d-flex justify-content-end align-items-center flex-wrap">
                      <button
                        className="btn-primary ms-3"
                        disabled={state.loading}
                        onClick={handleSubmit}
                      >
                        {state.productFormulationLogId ? 'Update' : 'Submit'}
                        <LoaderButtonIcon loading={state.loading} />
                      </button>
                    </div>
                  </div>
                </>
              ) : (
                <>
                  <div className="addTables addLogs">
                    <div className="commentSec">
                      Comments
                      <span
                        className="EditICOn cursor-pointer"
                        onClick={() => toggleValue('editForm')}
                        aria-hidden="true"
                      >
                        Edit
                        <img
                          src={Images.EditGreenSvg}
                          className="edit-comment"
                          alt=""
                        />
                      </span>
                    </div>

                    <ReadOnlyEditor value={state.comment} />
                    <label htmlFor="Documents">Documents/Images</label>
                    {state.existingDocuments &&
                    state.existingDocuments.length ? (
                      <UploadedDocumentView
                        existingDocuments={state.existingDocuments}
                        disabled={true}
                        removeDocument={RemoveDocument}
                      />
                    ) : (
                      <div className={'mt-2 mb-4'}>No Document Available.</div>
                    )}

                    <label htmlFor="tags">Tags</label>

                    {state.tags && state.tags.length ? (
                      <ul className="ulTags">
                        {state.tags.map((ingredient: string, key: number) => (
                          <li key={key}>{ingredient}</li>
                        ))}
                      </ul>
                    ) : (
                      <div className={'mt-2'}>No Tags Available.</div>
                    )}
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      </section>
    </>
  );
};
