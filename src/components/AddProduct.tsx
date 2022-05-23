import React, {useState} from "react";
import Select from "./Select";
import Dummy from '../images/dummy.svg';
import ChevronLeft from '../images/Chevron_LEft.svg';
import UploadedImage from '../images/upload.svg';

interface OptionType {
    label: string;
    value: string | number;
} 

interface productStateType {
    imageFile: File | null;
    productCategory: string;
    productCategoryOptions: OptionType[];
}

const AddProduct = () => {

    const [state, setState] = useState<productStateType>({
        imageFile: null,
        productCategory: "",
        productCategoryOptions: [{label: "Select Product Category", value: ""}, {label: "One", value: 1}, {label: "Two", value: 2}, {label: "Three", value: 3}],
    });

    const uploadImage = (e: React.ChangeEvent<HTMLInputElement>) => {
        const {files} = e.target;
        if (files) {
            setState(prevState => ({...prevState, imageFile: files[0]}))
        }
    };

    const handleSelect = (e: React.ChangeEvent<HTMLSelectElement>) => {
        const {name, value} = e.target;
        setState(prevState => ({...prevState, [name]: value}))
    }

    const { imageFile } = state;

    return (
        <>
            <section className="main-section">
                <div className="container">
                    <div className="inner-section">
                        <div className="d-flex w-100 mb-5 flex-wrap heading">
                            <h2>
                                <a href="/dashboard">
                                    <img src={ChevronLeft} className="me-3" />
                                </a> Add Product
                            </h2>
                        </div>

                        <div className="row">
                            <div className="col-sm-3 uploadImage">
                                <div className="uploadImageInner">
                                    <img src={Dummy} />
                                    <span>UPLOAD PHOTO</span>
                                    <img id="frame" src={imageFile ? URL.createObjectURL(imageFile) : ""}
                                         className="img-fluid"/>
                                </div>

                                <input className="form-control"
                                       type="file"
                                       id="formFile"
                                       onChange={uploadImage}/>

                                <label className="uploadBtn" htmlFor="formFile">
                                    Upload Product Photo
                                    <img src={UploadedImage} />
                                </label>
                            </div>

                            <div className="col-sm-9 form-section-outer">
                                <form className="row">
                                    <div className="col-sm-5">
                                        <div className="form-outline mb-4 formInput">

                                            <label className="form-label" htmlFor="form2Example1">
                                                Email address
                                            </label>

                                            <input type="email"
                                                   id="form2Example1"
                                                   placeholder="Enter Email Address"
                                                   className="form-control"/>
                                        </div>

                                        <div className="form-outline mb-4 formInput">
                                            <label className="form-label" htmlFor="form2Example1">
                                                Product Category
                                            </label>

                                            <Select selected={state.productCategory}
                                                    name="productCategory"
                                                    onChange={handleSelect}
                                                    options={state.productCategoryOptions}
                                                    className="form-select"/>
                                        </div>
                                    </div>

                                    <div className="col-sm-7">
                                        <div className="form-outline mb-4 formInput">
                                            <label className="form-label"
                                                   htmlFor="form2Example1">
                                                Product Description
                                            </label>
                                            <textarea className="form-control"
                                                      id="exampleFormControlTextarea1"
                                                      rows={5}>
                                            </textarea>
                                        </div>
                                    </div>


                                    <div
                                        className="col-sm-12 mt-5 d-flex justify-content-end w-100 align-items-center flex-wrap">
                                        <button className="btn-primary disabledBtn">Next</button>
                                        {/*<button className="btn-primary  ms-3 mb-2">Update</button>*/}
                                        {/*<button className="btn-outline ms-3 ">Edit Additives</button> */}
                                    </div>
                                </form>
                            </div>
                        </div>


                    </div>
                </div>
            </section>
        </>
    )
}


export default AddProduct;