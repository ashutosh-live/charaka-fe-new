import React, { useEffect, useState } from "react";
import Select from "../../components/Select";
import _ from "lodash";
import { useAppDispatch, useAppSelector } from "../../hooks";
import {createProduct, getProductCategories, pushAlertMessage} from "../../slices";
import {useLocation, useNavigate} from "react-router-dom";
import * as Images from '../../assets/images';
import {GetCategoryOption, LoaderButtonIcon, MessageAlertDiv} from "../../helper";
import {Tooltip} from "@mui/material";

interface OptionType {
    label: string;
    value: string | number;
}

interface productStateType {
    imageFiles: File[];
    imageFilesError: string;
    productName: string;
    productNameError: string;
    productCategory: string;
    productCategoryError: string;
    productDescription: string;
    productDescriptionError: string;
    loading: boolean;
    defaultImage:  number;
}

export const AddProduct = () => {

    const location = useLocation();
    const dispatch = useAppDispatch();
    const navigate = useNavigate();

    const [state, setState] = useState<productStateType>({
        imageFiles: [],
        defaultImage: 0,
        imageFilesError: "",
        productName: "",
        productNameError: "",
        productCategory: "",
        productCategoryError: "",
        productDescription: "",
        productDescriptionError: "",
        loading: false
    });


    useEffect(() => {
        async function GetData() {
            await dispatch(getProductCategories());
        }
        GetData();
    }, [])
    const productCategories = useAppSelector((state) => state.productCategories.data);
    const productCategoryOptions = GetCategoryOption(productCategories);

    const uploadImage = (event: React.ChangeEvent<HTMLInputElement>) => {
        const {files} = event.target;
        if (files) {
            let fileData = _.map(files, (file) => file);
            let fixSizeExceeded = fileData.find((data)=> data.size > 20*1024000);
            if(fixSizeExceeded){
                dispatch(pushAlertMessage({ message: "imageUpload.exceedSizeLimit20mb", type: "error" }));
                return;
            }
            if ([...state.imageFiles, ...fileData].length > 10) {
                let remainingCount = (10 - state.imageFiles.length);
                const remainingFiles = fileData.filter((data, index)=> index < remainingCount );
                dispatch(pushAlertMessage({ message: "imageUpload.limit10", type: "error" }));
                setState(prevState => ({...prevState, imageFiles: [...prevState.imageFiles, ...remainingFiles], imageFilesError: ""}));
            } else {
                setState(prevState => ({...prevState, imageFiles: [...prevState.imageFiles, ...fileData], imageFilesError: ""}));
            }
        }
        event.target.files = null;
    };

    const removeImage = (key: number) => {
        if(state.defaultImage == key){
            setState(prevState => ({...prevState, defaultImage: 0}));
        }
        const imageFiles = [...state.imageFiles.slice(0, key).concat(...state.imageFiles.slice(key + 1))];
        setState(prevState => ({...prevState, imageFiles: imageFiles}));
    }

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
        const { name, value, pattern } = e.target;
        console.log(e.target, "target")
        if(!pattern || new RegExp(pattern).test(value)){
            setState(prevState => ({...prevState, [name]: value, [`${name}Error`]: ""}))
        }

    }

    const checkSelectClose = (name: string) => {
    }

    const checkValidation = (e: React.FocusEvent<HTMLInputElement>) => {
        const {name, value} = e.target;
        console.log(e.target, "target")
        if (!value || value.length === 0) {
            setState(prevState => ({...prevState, [`${name}Error`]: `${name}.required`}));
        }
    }


    const resetErrorMessage = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
        const {name} = e.target;
        setState(prevState => ({...prevState, [`${name}Error`]: ""}))
    }

    const handleSubmit = async (event: React.MouseEvent<HTMLButtonElement>) => {
        event.preventDefault();
        if(validate()){
            const { imageFiles, productName, productCategory, productDescription } = state;
            let formData = new FormData();
            formData.append('product_name', productName.trim());
            formData.append('product_category_id', productCategory);
            formData.append('product_description', productDescription.trim());
            imageFiles && _.map(imageFiles, async(imageFile: File, index: number)=>{
                if(index === state.defaultImage){
                    formData.append(`default_image`, imageFile);
                } else {
                    formData.append(`images${index+1}`, imageFile);
                }
            });
            await setState(prevState => ({...prevState, loading: true}));
            await dispatch(createProduct(formData, (id) => navigate(`/uploadLabel/${id}`)));
            await setState(prevState => ({...prevState, loading: false}));
        }
    }

    const markDefaultImage = (id: number) =>{
        setState(prevState => ({...prevState, defaultImage: id}));
    }

    const validate = () => {
        let error = false;
        setState(prevState => ({...prevState,
            productNameError: "", productCategoryError: "", productDescriptionError: "",imageFilesError: ""
        }));
        if (state.productName.trim() === "") {
            setState(prevState => ({...prevState, productNameError: 'productName.required'}));
            error = true;
        }
        if (state.productCategory === ""){
            setState(prevState => ({...prevState, productCategoryError: 'productCategory.required'}));
            error = true;
        }
        if (state.productDescription.trim() === ""){
            setState(prevState => ({...prevState, productDescriptionError: 'productDescription.required'}));
            error = true;
        }
        if (!state.imageFiles?.length){
            setState(prevState => ({...prevState, imageFilesError: 'imageFile.required'}));
            error = true;
        }
        return !error;
    }

    const { imageFiles } = state;

    return (
        <>
            <section className="main-section">
                <div className="container">
                    <div className="inner-section">
                        <div className="d-flex w-100 mb-3 flex-wrap heading">
                            <h2>Add Product</h2>
                        </div>

                        <form id={"login-form"} role="form">
                            <div className="row">
                                <div className="col-sm-5 uploadImage uploadImage1">
                                    <input className="form-control"
                                           type="file"
                                           value=""
                                           accept={"image/png, image/jpg, image/jpeg, image/tif"}
                                           multiple={true}
                                           disabled={state.loading}
                                           id="formFile"
                                           onChange={uploadImage}/>
                                    {
                                        !(imageFiles && imageFiles.length !== 0) ?
                                            <>
                                                <label className={`multipleUpload uploadSec ${state.imageFilesError ? "error" : ""} uploadBtn1 cursor-pointer`} htmlFor="formFile">
                                                    <img className="dummy" src={Images.DummySvg} alt=""/>
                                                    <div>
                                                        <span className="mt-2">UPLOAD PHOTOS</span>
                                                    </div>
                                                </label>
                                                <MessageAlertDiv message={state.imageFilesError} type={"error"}/>
                                            </>
                                            :
                                            <div className="multipleUpload">
                                                <div className="row">
                                                    {
                                                        imageFiles && _.map(imageFiles, (image, key) =>
                                                            <div className="col-sm-4" key={key}>
                                                                <div className="multiImg">
                                                                    <img className="fullImg"
                                                                         src={image ? URL.createObjectURL(image) : ""}/>
                                                                         {
                                                                             !state.loading &&
                                                                             <>
                                                                                 {
                                                                                     state.defaultImage == key ?
                                                                                         <label className="markDefaultBtn default-marked">
                                                                                                 <img src={Images.StarGreenSvg}/>
                                                                                         </label>
                                                                                         :
                                                                                         <Tooltip title="Mark default Image">
                                                                                             <label className="markDefaultBtn" onClick={() => markDefaultImage(key)}>
                                                                                                     <img src={Images.StarOutlineSvg}/>
                                                                                             </label>
                                                                                         </Tooltip>
                                                                                 }
                                                                                 <Tooltip title="Delete Image">
                                                                                    <label className="removeBtn" onClick={() => removeImage(key)}>
                                                                                            <img src={Images.CloseImageIcon}/>
                                                                                    </label>
                                                                                 </Tooltip>
                                                                             </>
                                                                         }
                                                                </div>
                                                            </div>
                                                        )
                                                    }
                                                    {
                                                        (imageFiles.length < 10 && !state.loading) &&
                                                        <div className="col-sm-4">
                                                            <div className="multiImg">
                                                                <div className="d-flex align-items-center justify-content-center flex-column">
                                                                    <Tooltip title="Upload Images">
                                                                        <label className="uploadBtn1 cursor-pointer" htmlFor="formFile">
                                                                            <img className="dummy" src={Images.DummySvg}/>
                                                                            <div><span className="mt-2">Add More</span></div>
                                                                        </label>
                                                                    </Tooltip>
                                                                </div>
                                                            </div>
                                                        </div>
                                                    }
                                                </div>
                                            </div>
                                    }
                                    <MessageAlertDiv message={"uploadFile.limit.files10.size20mb"} className={"font-12px"} type={"success"}/>
                                </div>

                                <div className="col-sm-7 form-section-outer1">
                                    <div className="row">
                                        <div className="col-sm-6">
                                            <div className="form-outline mb-4 formInput">
                                                <label className="form-label">
                                                    Product Name
                                                    <b className="text-danger m-lg-1">*</b>
                                                </label>
                                                <input type="text"
                                                       placeholder="Enter Product Name"
                                                       className={`form-control ${state.productNameError ? "error" : ""}`}
                                                       name="productName"
                                                       required={true}
                                                       maxLength={50}
                                                       disabled={state.loading}
                                                       onFocus={resetErrorMessage}
                                                       onBlur={checkValidation}
                                                       onChange={handleChange}
                                                       value={state.productName}/>
                                                <MessageAlertDiv message={state.productNameError} type={"error"}/>
                                            </div>
                                        </div>

                                        <div className="col-sm-6">
                                            <div className="form-outline mb-4 formInput">
                                                <label className="form-label" htmlFor="form2Example1">
                                                    Product Category
                                                    <b className="text-danger m-lg-1">*</b>
                                                </label>
                                                <Select value={state.productCategory}
                                                        placeholder={"Select Product Category"}
                                                        name="productCategory"
                                                        onChange={handleChange}
                                                        required={true}
                                                        disabled={state.loading}
                                                        options={productCategoryOptions}
                                                        className={`form-select ${state.productCategoryError ? "error" : ""}`}/>
                                                <MessageAlertDiv message={state.productCategoryError} type={"error"}/>
                                            </div>
                                        </div>

                                        <div className="col-sm-12">
                                            <div className="form-outline mb-4 formInput">
                                                <label className="form-label" htmlFor="form2Example1">
                                                    Product Description
                                                    <b className="text-danger m-lg-1">*</b>
                                                </label>
                                                <textarea name="productDescription"
                                                          className={`form-control ${state.productDescriptionError ? "error" : ""}`}
                                                          placeholder="Add Description"
                                                          onChange={handleChange}
                                                          disabled={state.loading}
                                                          onFocus={resetErrorMessage}
                                                          onBlur={checkValidation}
                                                          maxLength={5000}
                                                          value={state.productDescription}
                                                          rows={5}/>
                                                 <MessageAlertDiv message={state.productDescriptionError} type={"error"}/>
                                            </div>
                                        </div>

                                        <div className="col-sm-12 mt-2 d-flex justify-content-end w-100 align-items-center flex-wrap">
                                            <button className="btn-primary"
                                                    type={'submit'}
                                                    disabled={state.loading}
                                                    onClick={handleSubmit}>
                                                Next
                                                <LoaderButtonIcon loading={state.loading}/>
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </form>
                    </div>
                </div>
            </section>
        </>
    )
}
