import React, { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useAppDispatch, useAppSelector } from "../../hooks";
import {
    AddReplacementLog,
    getProduct,
    getProductCategories,
    GetReplacementLog, GetReplacementLogTags,
    ProductReplacementLogsFileInterface,
    pushAlertMessage,
    setDefaultReplacementLog,
    startAnimation,
    stopAnimation,
    UpdateReplacementLog
} from "../../slices";
import { ProductDetailComponent } from "../../components/Product";
import {
    decryptNumber,
    FilterReplacementListData,
    LoaderButtonIcon,
    MessageAlertDiv,
    NavigateWithToaster,
    ReplacementImage,
    S3PlantImage,
    S3ReplacementImage,
} from "../../helper";
import * as Images from "../../assets/images";
import { FileUploader } from "react-drag-drop-files";
import _ from "lodash";
import TinyMCEEditor, { ReadOnlyEditor } from "../../components/Editor";
import ReactHtmlParser from 'html-react-parser'
import {MultipleSelectTag, ReactMultiSelectInterface} from "../../components/Select";

interface IObjectKeys {
    [key: string]: any;
}

interface ProductAddtiveReplacementStateInterface extends IObjectKeys {
    loading: boolean;
    comment: string;
    commentError: string;
    commentState: string;
    tags: string[];
    newDocuments: File[];
    existingDocuments: ProductReplacementLogsFileInterface[];
    existingDocumentDeletedIds: number[];
    documentsError: string;
    editForm: boolean;
    replacementData: any;
    replacementLogId: null | number;
}

const DefaultProductAddtiveReplacementState: ProductAddtiveReplacementStateInterface = {
    loading: false,
    comment: "",
    commentError: "",
    commentState: "new",
    tags: [],
    newDocuments: [],
    existingDocuments: [],
    existingDocumentDeletedIds: [],
    documentsError: "",
    editForm: true,
    replacementLogId: null,
    replacementData: null
}

export const ProductAdditiveReplacementLogs = () => {
    const dispatch = useAppDispatch();
    const navigate = useNavigate();
    const params = useParams();
    const productId = decryptNumber(params.product_id);
    const windowHistory = window.history;
    if (isNaN(productId)) {
        return (<NavigateWithToaster message={"product.invalidId"} type={'error'} to={'/'} replace={true}/>);
    }
    const productReplacementAdditiveId = decryptNumber(params.product_replacement_additive_id);
    if (isNaN(productReplacementAdditiveId)) {
        return (<NavigateWithToaster message={"product.productReplacementAdditiveId"} type={'error'} to={'/'} replace={true}/>);
    }

    const [state, setState] = useState<ProductAddtiveReplacementStateInterface>(DefaultProductAddtiveReplacementState);
    const searchReplacementListData = useAppSelector((state) => state.searchReplacement.searchReplacementList);
    const replacementLogData = useAppSelector((state) => state.searchReplacement.replacementLogData);
    const productData = useAppSelector((state) => state.product.product);
    const replacementTags = useAppSelector((state) => state.product.replacementTags);

    useEffect(() => {
        async function GetData() {
            await dispatch(startAnimation());
            await dispatch(getProductCategories());
            await dispatch(getProduct(productId, () => navigate('/', {replace: true})));
            await dispatch(GetReplacementLogTags(productId));
            await dispatch(stopAnimation());
        }
        GetData();
    }, []);


    useEffect(() => {
        if(state.replacementLogId){
            dispatch(GetReplacementLog(productId, productReplacementAdditiveId, state.replacementLogId));
        } else {
            dispatch(setDefaultReplacementLog());
        }
    },[state.replacementLogId]);

    useEffect(() => {
        if(replacementLogData && state.replacementLogId){
            const { id, comment, productReplacementLogsFiles, productReplacementLogsTags } = replacementLogData;
            let tags: string[] = [];
            if(productReplacementLogsTags && productReplacementLogsTags.length > 0){
                tags = productReplacementLogsTags.map((tag)=> tag.tag);
            }
            setState(prevState => ({...prevState,
                comment, existingDocuments: productReplacementLogsFiles ?? [], commentError: "", commentState: "existing",
                tags, newDocuments: [], existingDocumentDeletedIds: [], documentsError: "", replacementLogId: id, editForm: false
            }));
        }
    }, [replacementLogData]);

    useEffect(()=>{
        const newData = FilterReplacementListData(searchReplacementListData);
        let dataNotFound: boolean = true;
        if(newData.length > 0){
            newData.map((data)=>{
                if(data.user_product_additive_replacement_id === productReplacementAdditiveId){
                    dataNotFound = false;
                    setState(prevState => ({...prevState, replacementData: data, replacementLogId: data.replacement_log_id}));
                }
            })
        }
        if(dataNotFound && productData){
            dispatch(pushAlertMessage({message: "product.productReplacementAdditiveId", type: 'error'}))
            navigate('/',{replace: true});
        }
    },[searchReplacementListData]);


    const handleCommentChange = (comment: any) => {
        setState(prevState => ({...prevState, comment: comment}))
    }

    const resetErrorMessage = () => {
        setState(prevState => ({...prevState, commentError: ""}))
    }

    const checkValidationError = () => {
        let comment = state.comment;
        comment = comment.replace(/\n/g, "");
        comment = comment.split("<br>").join("");
        comment = comment.split("&nbsp;").join("");
        comment = comment.replace(/ style="[^"]*"/g, '');
        comment = comment.split("<p></p>").join("");
        comment = comment.split("<div></div>").join("");
        comment = comment.split("<pre></pre>").join("");
        comment = comment.split("<div></div>").join("");
        comment = comment.split("<h1></h1>").join("");
        comment = comment.split("<h2></h2>").join("");
        comment = comment.split("<h3></h3>").join("");
        comment = comment.split("<h4></h4>").join("");
        comment = comment.split("<h5></h5>").join("");
        comment = comment.split("<h6></h6>").join("");

        let error = false;
        if (comment.trim().length === 0) {
            setState(prevState => ({...prevState, commentError: "comment.required"}));
            error = true;
        }
        return error;
    }

    const toggleValue = (name: string) => {
        setState(prevState => ({...prevState, [name]: !state[name]}));
    }

    const changeEvent = (event: ReactMultiSelectInterface) =>{
        const  { value } = event.target;
        setState(prevProps => ({...prevProps, tags: value}));
    }

    const handleSubmit = async (event: React.MouseEvent<HTMLButtonElement>) => {
        event.preventDefault();
        if (!checkValidationError()) {
            const { tags, comment, newDocuments, replacementLogId, existingDocumentDeletedIds } = state;
            let formData = new FormData();
            formData.append(`tags`, tags.join(","));
            newDocuments && _.map(newDocuments, async (imageFile: File, index: number) => {
                formData.append(`file${index + 1}`, imageFile);
            });
            formData.append("comment", comment);
            if(existingDocumentDeletedIds.length){
                formData.append("fileIds", existingDocumentDeletedIds.join(","));
            }
            await setState(prevState => ({...prevState, loading: true}));
            if(replacementLogId){
                await dispatch(UpdateReplacementLog(productId, productReplacementAdditiveId, replacementLogId, formData, async () => {
                    await dispatch(GetReplacementLog(productId, productReplacementAdditiveId, replacementLogId));
                    setState(prevState => ({...prevState, editForm: false}));
                    scrollTo(0,0);
                }));
            } else {
                await dispatch(AddReplacementLog(productId, productReplacementAdditiveId, formData, async ({id}: any) => {
                    scrollTo(0,0);
                    setState(prevState => ({...prevState, editForm: false, replacementLogId: id}));
                }));
            }
            await setState(prevState => ({...prevState, loading: false}));
        }
    }

    const RemoveDocument = (key: number, newDocument?: boolean) => {
        if (newDocument) {
            const newDocuments = [...state.newDocuments.slice(0, key).concat(...state.newDocuments.slice(key + 1))];
            setState(prevState => ({...prevState, newDocuments: newDocuments, documentsError: ""}));
        } else {
            const existingDocuments = [...state.existingDocuments.slice(0, key).concat(...state.existingDocuments.slice(key + 1))];
            setState(prevState => ({
                ...prevState, existingDocuments: existingDocuments,
                existingDocumentDeletedIds: [...state.existingDocumentDeletedIds, key]
            }));
        }
    }

    const handleDocument = (files: File[]) => {
        if (files && files.length > 0) {
            let fileData = _.map(files, (file) => file);
            let fixSizeExceeded = fileData.find((data) => data.size > 10 * 1024000);
            if (fixSizeExceeded) {
                dispatch(pushAlertMessage({message: "documentUpload.exceedSizeLimit10mb", type: "error"}));
                return;
            }
            setState(prevState => ({
                ...prevState,
                newDocuments: [...prevState.newDocuments, ...fileData],
                documentsError: ""
            }));
        }
    };

    const navigateBack = () => {
        if (windowHistory.state && windowHistory.state.idx > 0) {
            navigate(-1, {replace: true});
        } else {
            navigate(`/productDetail/${params.product_id}`, {replace: true});
        }
    }



    const documentUploaded = (state.existingDocuments.length + state.newDocuments.length) > 0;
    const { replacementData } = state;

    return (
        <>
            <section className="main-section">
                <div className="container">
                    <div className="d-flex mb-4">
                        <a href="#" className="backBtn color-black" onClick={()=> navigateBack()}><i className="fa-solid fa-angle-left me-2"/>
                            Back
                        </a>
                    </div>
                    <div className="inner-section">
                        <ProductDetailComponent disabled={state.loading}
                                                encryptedProductId={params.product_id ?? ""}
                                                showButtons={false}
                                                productId={productId}/>

                        <div className="additivesList  addLOgs">
                            <h4>Replacement</h4>
                            {
                                replacementData &&
                                <div className="smallBOx">
                                    <div className="prdctImg">
                                        <S3PlantImage image={replacementData.plantImage}
                                                      src={Images.DefaultProduct}
                                                      alt=""/>
                                    </div>
                                    <div className="prdcttext">
                                        <h6>{replacementData.plantName}</h6>
                                        <span><strong>Part of Plant:  </strong>{replacementData.plantParts}</span>
                                        <span><strong>Form:  </strong>{replacementData.plantForm}</span>
                                        <span><strong>Functionalities:  </strong>{replacementData.functionalities  ?? "N/A"}</span>
                                    </div>
                                </div>
                            }
                            <h4>{(state.replacementLogId && state.replacementData) ? "Edit Logs" : "Add Logs"}</h4>

                            {
                                state.editForm ?
                                    <>
                                        <div className="addTables">
                                            <div className="form-outline mb-4 position-relative">
                                                <label>
                                                    Comments
                                                </label>

                                                {
                                                    !state.loading ?
                                                        <TinyMCEEditor value={state.comment}
                                                                       init={{
                                                                           height: 250,
                                                                           menubar: false,
                                                                           branding: false,
                                                                           setup: (editor: any) => {
                                                                               editor.on("focus", function (e: any) {
                                                                                   const element = editor.getContainer();
                                                                                   if (element) {
                                                                                       element.style.borderColor = "#eee";
                                                                                   }
                                                                               });
                                                                               editor.on("blur", function (e: any) {
                                                                                   const element = editor.getContainer();
                                                                                   if (element) {
                                                                                       element.style.borderColor = "red";
                                                                                   }
                                                                               });
                                                                           }
                                                                       }}
                                                                       className={`error`}
                                                                       onFocus={resetErrorMessage}
                                                                       onBlur={checkValidationError}
                                                                       onEditorChange={handleCommentChange}/>
                                                        :
                                                        <>
                                                            {ReactHtmlParser(state.comment)}
                                                        </>
                                                }

                                                <MessageAlertDiv message={state.commentError} type={"error"}/>
                                            </div>

                                            <div className="row docS">
                                                {
                                                    documentUploaded &&
                                                    <div className="col-sm-7">
                                                        <label>
                                                            Documents/Images
                                                        </label>

                                                        <UploadedDocumentView existingDocuments={state.existingDocuments}
                                                                              newDocuments={state.newDocuments}
                                                                              disabled={state.loading}
                                                                              deletedIds={state.existingDocumentDeletedIds}
                                                                              removeDocument={RemoveDocument}/>
                                                    </div>
                                                }

                                                {
                                                    !state.loading &&
                                                    <div className={"col-sm-5"}>
                                                        <div className="form-outline mb-4 position-relative">
                                                            {!documentUploaded && <label>Documents/Images</label>}
                                                            <div className="dragAndDrop w-100">
                                                                <FileUploader handleChange={handleDocument}
                                                                              name="file"
                                                                              multiple={true}
                                                                              className="form-control"
                                                                              id="formFile"
                                                                              types={["doc", "docx", "odt", "pdf", "rtf", "txt", "xls", "xlsx", "jpg", "jpeg", "png", "webp"]}>
                                                                    <label className="cursor-pointer  combineDocument uploadSec cursor-pointer"
                                                                           htmlFor="formFile">
                                                                        <img className="dummy"
                                                                             src={Images.DocumentCombo}
                                                                             alt=""/>
                                                                        <div>
                                                                            <div className="mt-2">
                                                                                Drag and drop documents or images
                                                                            </div>
                                                                            <div>
                                                                                <span className="">
                                                                                Extensions allowed are doc, docx, odt, pdf, rtf, txt, xls, xlsx, jpg, jpeg, png and webp.
                                                                                </span>
                                                                            </div>
                                                                        </div>
                                                                    </label>
                                                                </FileUploader>
                                                            </div>
                                                        </div>
                                                    </div>
                                                }
                                            </div>

                                            <div className="form-outline mb-4 formInput">
                                                <label className="form-label" htmlFor="form2Example1">
                                                    Tags
                                                </label>
                                                <div className="form-group Tag">
                                                    <MultipleSelectTag disabled={state.loading}
                                                                       placeholder={"Add Tags"}
                                                                       name={'tag'}
                                                                       className={"multi-select-tag"}
                                                                       onChange={changeEvent}
                                                                       value={state.tags}
                                                                       options={replacementTags ?? []}/>
                                                </div>
                                            </div>

                                            <div className="d-flex d-flex justify-content-end align-items-center flex-wrap">
                                                <button className="btn-primary ms-3"
                                                        disabled={state.loading || !state.comment}
                                                        onClick={handleSubmit}>
                                                    {state.replacementLogId ? "Update" : "Submit"}
                                                    <LoaderButtonIcon loading={state.loading} />
                                                </button>
                                            </div>
                                        </div>
                                    </>
                                    :
                                    <>
                                        <div className="addTables addLogs">
                                            <div className="commentSec">
                                                Comments
                                                <span className="EditICOn cursor-pointer" onClick={() => toggleValue("editForm")}>Edit
                                                    <img src={Images.EditGreenSvg} className="edit-comment" alt=""/>
                                                </span>
                                            </div>

                                            <ReadOnlyEditor value={state.comment}/>
                                            <label>
                                                Documents/Images
                                            </label>
                                            {
                                                state.existingDocuments && state.existingDocuments.length ?
                                                    <UploadedDocumentView existingDocuments={state.existingDocuments}
                                                                          disabled={true}
                                                                          removeDocument={RemoveDocument}/>
                                                    :
                                                    <div className={"mt-2 mb-4"}>
                                                        No Document Available.
                                                    </div>

                                            }

                                            <label>
                                                Tags
                                            </label>

                                            {
                                                state.tags && state.tags.length ?
                                                    <ul className="ulTags">
                                                        {
                                                            state.tags.map((ingredient: string, key: number) => (
                                                                <li key={key}>{ingredient}</li>))
                                                        }
                                                    </ul>
                                                    :
                                                    <div className={"mt-2"}>
                                                        No Tags Available.
                                                    </div>
                                            }
                                        </div>
                                    </>
                            }

                        </div>
                    </div>
                </div>
            </section>
        </>
    )
}

interface UploadedDocumentViewPropInterface {
    existingDocuments: ProductReplacementLogsFileInterface[] | null;
    newDocuments?: any[];
    removeDocument: Function;
    disabled: boolean;
    deletedIds?: number[];
}

const UploadedDocumentView = (props: UploadedDocumentViewPropInterface) => {
    const {existingDocuments, newDocuments, removeDocument, disabled, deletedIds} = props;
    return (
        <>
            <div className="docUpload">
                {existingDocuments && existingDocuments.length > 0 && existingDocuments.map((file: any, key: number) => {
                        if(deletedIds && deletedIds.includes(file.id)){
                            return null;
                        }
                        return(
                            <UploadedDocFile onDelete={() => removeDocument(file.id)}
                                             fileName={file.file}
                                             image={file}
                                             type={"existing"}
                                             key={key}
                                             disabled={disabled}
                                             fileType={file.file}/>)
                    }
                )}
                {newDocuments && newDocuments.length > 0 && newDocuments.map((file: File, key: number) => (
                    <UploadedDocFile onDelete={() => removeDocument(key, true)}
                                     fileName={file.name}
                                     type={"new"}
                                     image={file}
                                     key={key}
                                     disabled={disabled}
                                     fileType={file.type}/>))}
            </div>
        </>
    )
}


const UploadedDocFile = (props: any) => {
    let {onDelete, fileName, fileType, disabled, image, type} = props;
    fileType = fileType.split("/").join(".").split(".");
    fileType = fileType[fileType.length - 1];
    return (
        <div className="docUploadInner">
            <div className="docImg">
                {
                    !disabled &&
                    <button className="removeBox" onClick={onDelete}>
                        <img src={Images.CrossGraySvg}/>
                    </button>
                }
                {
                    ["png", "jpg", "jpeg", "webp"].includes(fileType) ?
                        <>
                            {
                                type === "existing" ?
                                    <S3ReplacementImage image={image} src={Images.ImageFile} className="document-image"/>
                                    :
                                    <ReplacementImage src={image ? URL.createObjectURL(image) : ""} className="document-image"/>
                            }
                        </>
                        :
                        <img src={fileType === "pdf" ? Images.PdfFileSvg : Images.DocFileSvg} className="document-image"/>
                }
            </div>
            <span className="file-name">{fileName}</span>
        </div>
    )
}