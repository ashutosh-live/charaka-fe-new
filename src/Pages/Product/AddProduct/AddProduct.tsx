import React, {useEffect, useState} from "react";
import Select from "../../../components/Select";
import _ from "lodash";
import { useAppDispatch, useAppSelector } from "../../../hooks";
import { createProduct, getProductCategories } from "../../../slices";
import { convertError } from "../../../utils";
import { useNavigate } from "react-router-dom";
import * as Images from '../../../assets/images/Images';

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
    productCategoryOptions: OptionType[];
    loading: boolean;
}

export const AddProduct = () => {

    const dispatch = useAppDispatch();
    const navigate = useNavigate();

    const [state, setState] = useState<productStateType>({
        imageFiles: [],
        imageFilesError: "",
        productName: "",
        productNameError: "",
        productCategory: "",
        productCategoryError: "",
        productDescription: "",
        productDescriptionError: "",
        productCategoryOptions: [
            {label: "Select Product Category", value: ""}
        ],
        loading: false
    });


    useEffect(() => {
        async function GetData() {
            await dispatch(getProductCategories());
        }
        GetData();
    }, [])
    const productCategories = useAppSelector((state) => state.productCategories.data);
    const productCategoryOptions = productCategories && _.map(productCategories, (category, index)=>({label: category.name, value: category.id}));


    const uploadImage = (event: React.ChangeEvent<HTMLInputElement>) => {
        const {files} = event.target;
        if (files) {
            let fileData = _.map(files, (file) => file);
            if ([...state.imageFiles, ...fileData].length > 10) {
                alert("You cannot upload more than 10 files")
            } else {
                setState(prevState => ({...prevState, imageFiles: [...prevState.imageFiles, ...fileData], imageFilesError: ""}));
            }
        }
        event.target.files = null;
    };

    const removeImage = (key: number) => {
        const imageFiles = [...state.imageFiles.slice(0, key).concat(...state.imageFiles.slice(key + 1))];
        setState(prevState => ({...prevState, imageFiles: imageFiles}));
    }

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
        const {name, value} = e.target;
        setState(prevState => ({...prevState, [name]: value, [`${name}Error`]: ""}))
    }

    const resetErrorMessage = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
        const {name} = e.target;
        setState(prevState => ({...prevState, [`${name}Error`]: ""}))
    }

    const handleSubmit = async (event: React.MouseEvent<HTMLButtonElement>) => {
        event.preventDefault();
        if(validate()){

            let formData = new FormData();
            formData.append('product_name', state.productName);
            formData.append('product_category_id', state.productCategory);
            formData.append('product_description', state.productDescription);
            formData.append('image1', state.imageFiles[0]);
            await setState(prevState => ({...prevState, loading: true}));
            await dispatch(createProduct(formData, () => navigate('/uploadLabel', {replace: true})));
            await setState(prevState => ({...prevState, loading: false}));
        }
    }


    const validate = () => {
        let error = false;
        setState(prevState => ({...prevState,
            productNameError: "", productCategoryError: "", productDescriptionError: "",imageFilesError: ""
        }));
        if (state.productName.length === 0) {
            setState(prevState => ({...prevState, productNameError: convertError('productName.required')}));
            error = true;
        }
        if (state.productCategory === ""){
            setState(prevState => ({...prevState, productCategoryError: convertError('productCategory.required')}));
            error = true;
        }
        if (state.productDescription === ""){
            setState(prevState => ({...prevState, productDescriptionError: convertError('productDescription.required')}));
            error = true;
        }
        if (!state.imageFiles?.length){
            setState(prevState => ({...prevState, imageFilesError: convertError('imageFiles.required')}));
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
                                <div className="col-sm-5 uploadImage uploadImage1 uploadImageFixWidth">
                                    <input className="form-control"
                                           type="file"
                                           value=""
                                           multiple={true}
                                           id="formFile"
                                           onChange={uploadImage}/>

                                    {
                                        !(imageFiles && imageFiles.length !== 0) ?
                                            <>
                                                <div className={`multipleUpload uploadSec ${state.imageFilesError ? "error" : ""}`}>
                                                    <label className="uploadBtn1 cursor-pointer" htmlFor="formFile">
                                                        <img className="dummy" src={Images.DummySvg} alt=""/>
                                                        <div>
                                                            <span className="mt-2">UPLOAD PHOTOS</span>
                                                        </div>
                                                    </label>
                                                </div>
                                                <MessageDiv message={state.imageFilesError} type={"error"}/>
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
                                                                    <label className="removeBtn"
                                                                           onClick={() => removeImage(key)}>
                                                                        <img src={Images.CloseImageIcon}/>
                                                                    </label>
                                                                </div>
                                                            </div>
                                                        )
                                                    }
                                                    {
                                                        imageFiles.length < 10 &&
                                                        <div className="col-sm-4">
                                                            <div className="multiImg">
                                                                <div
                                                                    className="d-flex align-items-center justify-content-center flex-column">
                                                                    <label className="uploadBtn1 cursor-pointer"
                                                                           htmlFor="formFile">
                                                                        <img className="dummy" src={Images.DummySvg}/>
                                                                        <div>
                                                                            <span className="mt-2">Add More</span>
                                                                        </div>
                                                                    </label>
                                                                </div>
                                                            </div>
                                                        </div>
                                                    }
                                                </div>
                                            </div>
                                    }
                                </div>

                                <div className="col-sm-7 form-section-outer1">
                                    <div className="row">
                                        <div className="col-sm-6">
                                            <div className="form-outline mb-4 formInput">
                                                <label className="form-label">
                                                    Product Name
                                                </label>
                                                <input type="text"
                                                       placeholder="Enter Product Name"
                                                       className={`form-control ${state.productNameError ? "error" : ""}`}
                                                       name="productName"
                                                       required={true}
                                                       onFocus={resetErrorMessage}
                                                       onChange={handleChange}
                                                       value={state.productName}/>
                                                <MessageDiv message={state.productNameError} type={"error"}/>
                                            </div>
                                        </div>

                                        <div className="col-sm-6">
                                            <div className="form-outline mb-4 formInput">
                                                <label className="form-label" htmlFor="form2Example1">
                                                    Product Category
                                                </label>
                                                <Select selected={state.productCategory}
                                                        name="productCategory"
                                                        onChange={handleChange}
                                                        required={true}
                                                        options={[...state.productCategoryOptions, ...productCategoryOptions]}
                                                        className={`form-select ${state.productCategoryError ? "error" : ""}`}/>
                                                <MessageDiv message={state.productCategoryError} type={"error"}/>
                                            </div>
                                        </div>

                                        <div className="col-sm-12">
                                            <div className="form-outline mb-4 formInput">
                                                <label className="form-label" htmlFor="form2Example1">
                                                    Product Description
                                                </label>
                                                <textarea name="productDescription"
                                                          className={`form-control ${state.productDescriptionError ? "error" : ""}`}
                                                          placeholder="Add Description`"
                                                          onChange={handleChange}
                                                          onFocus={resetErrorMessage}
                                                          value={state.productDescription}
                                                          rows={5}/>
                                                 <MessageDiv message={state.productDescriptionError} type={"error"}/>
                                            </div>
                                        </div>

                                        <div
                                            className="col-sm-12 mt-2 d-flex justify-content-end w-100 align-items-center flex-wrap">
                                            <button className="btn-primary"
                                                    type={'submit'}
                                                    disabled={state.loading}
                                                    onClick={handleSubmit}>
                                                Next
                                                {state.loading && <i className="fa fa-refresh fa-spin ms-2" />}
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


type MessageType = 'error' | 'success';
type ErrorDivType = {
    message: string;
    type: MessageType;
}

const MessageDiv = ({ message, type }: ErrorDivType) =>{
        return(
            <p className={`mt-1 ms-3 text-${type == "error"? 'danger' : 'success'}`}>
                {message}
            </p>
        )
}
