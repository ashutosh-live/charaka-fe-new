import React, {useState} from "react";
import Select from "../../../components/Select";
import _ from "lodash";
import {Link} from "react-router-dom";

interface OptionType {
    label: string;
    value: string | number;
}

interface productStateType {
    imageFiles: File[];
    productName: string;
    productCategory: string;
    productDescription: string;
    productCategoryOptions: OptionType[];
}

export const EditProduct = () => {

    const [state, setState] = useState<productStateType>({
        imageFiles: [],
        productCategory: "",
        productName: "",
        productDescription: "",
        productCategoryOptions: [
            {label: "Select Product Category", value: ""},
            {label: "One", value: 1},
            {label: "Two", value: 2},
            {label: "Three", value: 3}
        ],
    });

    const uploadImage = (e: React.ChangeEvent<HTMLInputElement>) => {
        const {files} = e.target;
        if (files) {
            console.log(files, "filess")
            setState(prevState => ({...prevState, imageFiles: {...prevState.imageFiles, ...files}}))
        }
    };

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
        const {name, value} = e.target;
        setState(prevState => ({...prevState, [name]: value}))
    }

    const handleSubmit = (event: React.MouseEvent<HTMLButtonElement>) => {
        event.preventDefault();
    }

    const { imageFiles } = state;

    return (
        <>
           <section className="main-section">
                <div className="container">
                    <div className="inner-section">
                        <div className="d-flex w-100 mb-3 flex-wrap heading">
                            <h2>
                                <a href="#">
                                    <img src="images/Chevron_LEft.svg" className="me-3"/>
                                </a>
                                Edit Product
                            </h2>
                        </div>


                            <form id={"login-form"} role="form">


                            <div className="row">
                                <div className="col-sm-5 uploadImage">
                                    <div className="multipleUpload uploadSec">
                                        {
                                            imageFiles && _.map(imageFiles, (image, key) => <img key={key} id="frame" src={image ? URL.createObjectURL(image) : ""} className="img-fluid"/>)
                                        }

                                        <input className="form-control"
                                               type="file"
                                               multiple={true}
                                               id="formFile"
                                               onChange={uploadImage}/>


                                        <label className="uploadBtn1" htmlFor="formFile">
                                            <img className="dummy" src="images/dummy.svg" alt=""/>
                                            UPLOAD PHOTOS
                                        </label>

                                        <span>

                                    </span>


                                    </div>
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
                                                       className="form-control"
                                                       name="productName"
                                                       required={true}
                                                       onChange={handleChange}
                                                       value={state.productName}/>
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
                                                        options={state.productCategoryOptions}
                                                        className="form-select"/>
                                            </div>
                                        </div>
                                        <div className="col-sm-12">
                                            <div className="form-outline mb-4 formInput">
                                                <label className="form-label" htmlFor="form2Example1">
                                                    Product Description
                                                </label>
                                                <textarea className="form-control"
                                                          placeholder="Add Description`"
                                                          name="productDescription"
                                                          value={state.productDescription}
                                                          onChange={handleChange}
                                                          rows={5}/>
                                            </div>
                                        </div>


                                        <div className="col-sm-12 mt-2 d-flex justify-content-end w-100 align-items-center flex-wrap">
                                            <Link to={'/uploadLabel'} className="btn-primary  ms-3 mb-2">
                                                Update
                                            </Link>
                                            <Link to={'/uploadLabel'} className="btn-outline  ms-3 mb-2">
                                                Edit Ingredients
                                            </Link>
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
