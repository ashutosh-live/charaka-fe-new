import React, { useEffect, useState } from "react";
import Select, { ReactSelectInterface } from "../../components/Select";
import _ from "lodash";
import { useAppDispatch, useAppSelector } from "../../hooks";
import { createProduct, getProductCategories, pushAlertMessage } from "../../slices";
import { useLocation, useNavigate} from "react-router-dom";
import * as Images from '../../assets/images';
import { encrypt, GetCategoryOption, LoaderButtonIcon, MessageAlertDiv } from "../../helper";
import { Tooltip } from "@mui/material";

interface productStateType {
    image_files: File[];
    image_files_error: string;
    product_name: string;
    product_name_error: string;
    product_category_id: string;
    product_category_id_error: string;
    product_description: string;
    product_description_error: string;
    loading: boolean;
    defaultImage:  number;
}

export const AddProduct = () => {

    const location = useLocation();
    const dispatch = useAppDispatch();
    const navigate = useNavigate();

    const [state, setState] = useState<productStateType>({
        image_files: [],
        defaultImage: 0,
        image_files_error: "",
        product_name: "",
        product_name_error: "",
        product_category_id: "",
        product_category_id_error: "",
        product_description: "",
        product_description_error: "",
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
            if ([...state.image_files, ...fileData].length > 10) {
                let remainingCount = (10 - state.image_files.length);
                const remainingFiles = fileData.filter((data, index)=> index < remainingCount );
                dispatch(pushAlertMessage({ message: "imageUpload.limit10", type: "error" }));
                setState(prevState => ({...prevState, image_files: [...prevState.image_files, ...remainingFiles], image_files_error: ""}));
            } else {
                setState(prevState => ({...prevState, image_files: [...prevState.image_files, ...fileData], image_files_error: ""}));
            }
        }
        event.target.files = null;
    };

    const removeImage = (key: number) => {
        if(state.defaultImage == key){
            setState(prevState => ({...prevState, defaultImage: 0}));
        }
        const image_files = [...state.image_files.slice(0, key).concat(...state.image_files.slice(key + 1))];
        setState(prevState => ({...prevState, image_files: image_files}));
    }

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
        const { name, value } = e.target;
        setState(prevState => ({...prevState, [name]: value, [`${name}_error`]: ""}))
    }

    const handleSelect = (e: ReactSelectInterface ) => {
        const { name, value } = e.target;
        setState(prevState => ({...prevState, [name]: value, [`${name}_error`]: ""}))
    }

    const checkValidation = (e: React.FocusEvent<HTMLInputElement | HTMLTextAreaElement>) => {
        const {name, value} = e.target;
        if (!value || value.length === 0) {
            setState(prevState => ({...prevState, [`${name}_error`]: `${name}.required`}));
        }
    }

    const resetErrorMessage = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
        const {name} = e.target;
        setState(prevState => ({...prevState, [`${name}_error`]: ""}))
    }

    const resetSelectError = (name: string) => {
        setState(prevState => ({...prevState, [`${name}_error`]: ``}));
    }

    const checkSelectValidation = (name: string) => {
        if (!state[name] || state[name] === "") {
            setState(prevState => ({...prevState, [`${name}_error`]: `${name}.required`}));
        }
    }

    const handleSubmit = async (event: React.MouseEvent<HTMLButtonElement>) => {
        event.preventDefault();
        if(validate()){
            const { image_files, product_name, product_category_id, product_description } = state;
            let formData = new FormData();
            formData.append('product_name', product_name.trim());
            formData.append('product_category_id', product_category_id);
            formData.append('product_description', product_description.trim());
            image_files && _.map(image_files, async(imageFile: File, index: number)=>{
                if(index === state.defaultImage){
                    formData.append(`default_image`, imageFile);
                } else {
                    formData.append(`images${index+1}`, imageFile);
                }
            });
            await setState(prevState => ({...prevState, loading: true}));
            await dispatch(createProduct(formData, (status, response) => {
                if(!status){
                    response.errors && _.map(response.errors, (error)=>{
                        setState(prevState=> ({...prevState, [`${error.param}_error`]: error.msg}));
                    });
                } else {
                    let encryptId = encrypt(response.data.id);
                    navigate(`/uploadLabel/${encryptId}`);
                }
            }));
            await setState(prevState => ({...prevState, loading: false}));
        }
    }

    const markDefaultImage = (id: number) =>{
        setState(prevState => ({...prevState, defaultImage: id}));
    }

    const validate = () => {
        let error = false;
        setState(prevState => ({...prevState,
            product_name_error: "", product_category_id_error: "", product_description_error: "",image_files_error: ""
        }));
        if (state.product_name.trim() === "") {
            setState(prevState => ({...prevState, product_name_error: 'product_name.required'}));
            error = true;
        }
        if (state.product_category_id === ""){
            setState(prevState => ({...prevState, product_category_id_error: 'product_category_id.required'}));
            error = true;
        }
        if (state.product_description.trim() === ""){
            setState(prevState => ({...prevState, product_description_error: 'product_description.required'}));
            error = true;
        }
        if (!state.image_files?.length){
            setState(prevState => ({...prevState, image_files_error: 'imageFile.required'}));
            error = true;
        }
        return !error;
    }

    const { image_files } = state;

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
                                        !(image_files && image_files.length !== 0) ?
                                            <>
                                                <label className={`multipleUpload uploadSec ${state.image_files_error ? "error" : ""} uploadBtn1 cursor-pointer`} htmlFor="formFile">
                                                    <img className="dummy" src={Images.DummySvg} alt=""/>
                                                    <div>
                                                        <span className="mt-2">UPLOAD PHOTOS</span>
                                                    </div>
                                                </label>
                                                <MessageAlertDiv message={state.image_files_error} type={"error"}/>
                                            </>
                                            :
                                            <div className="multipleUpload">
                                                <div className="row">
                                                    {
                                                        image_files && _.map(image_files, (image, key) =>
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
                                                        (image_files.length < 10 && !state.loading) &&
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
                                                       className={`form-control ${state.product_name_error ? "error" : ""}`}
                                                       name="product_name"
                                                       required={true}
                                                       maxLength={50}
                                                       disabled={state.loading}
                                                       onFocus={resetErrorMessage}
                                                       onBlur={checkValidation}
                                                       onChange={handleChange}
                                                       value={state.product_name}/>
                                                <MessageAlertDiv message={state.product_name_error} type={"error"}/>
                                            </div>
                                        </div>

                                        <div className="col-sm-6">
                                            <div className="form-outline mb-4 formInput">
                                                <label className="form-label" htmlFor="form2Example1">
                                                    Product Category
                                                    <b className="text-danger m-lg-1">*</b>
                                                </label>
                                                <Select value={state.product_category_id}
                                                        placeholder={"Select Product Category"}
                                                        name="product_category_id"
                                                        onChange={handleSelect}
                                                        required={true}
                                                        disabled={state.loading}
                                                        options={productCategoryOptions}
                                                        onFocus={()=> resetSelectError("product_category_id")}
                                                        onBlur={()=> checkSelectValidation("product_category_id")}
                                                        className={`single-form-select ${state.product_category_id_error ? "error" : ""}`}/>
                                                <MessageAlertDiv message={state.product_category_id_error} type={"error"}/>
                                            </div>
                                        </div>

                                        <div className="col-sm-12">
                                            <div className="form-outline mb-4 formInput">
                                                <label className="form-label" htmlFor="form2Example1">
                                                    Product Description
                                                    <b className="text-danger m-lg-1">*</b>
                                                </label>
                                                <textarea name="product_description"
                                                          className={`form-control ${state.product_description_error ? "error" : ""}`}
                                                          placeholder="Add Description"
                                                          onChange={handleChange}
                                                          disabled={state.loading}
                                                          onFocus={resetErrorMessage}
                                                          onBlur={checkValidation}
                                                          maxLength={5000}
                                                          value={state.product_description}
                                                          rows={5}/>
                                                <MessageAlertDiv message={state.product_description_error} type={"error"}/>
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
