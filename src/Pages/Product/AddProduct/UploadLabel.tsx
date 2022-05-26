import React, {useState} from "react";
import Slider from "react-slick";
import "../../../assets/css/slick-theme.css";
import "../../../assets/css/slick.css";
import { openDialog, closeDialog, getIngredients } from "../../../slices";
import { useAppDispatch } from "../../../hooks";
import {
    SHARE_PRODUCT,
    DELETE_PRODUCT,
    CONFIRMATION_BOX
} from "../../../components/DialogComponents";
import { TagInput } from "../../../helper";
import { IngredientList } from "./IngredientList";
import _ from "lodash";
import { UploadImage } from "./UploadImage";
import {Link} from "react-router-dom";
import * as Images from "../../../assets/images/Images";
import WebcamCapture from "../../../components/Webcam";
import {CaptureImage} from "./CaptureImage";


const sliderSetting = {
    slidesToShow: 1,
    slidesToScroll: 1,
    arrows: false,
    dots: true
}

const LABEL_TYPE = {
    UPLOAD: "UPLOAD",
    SCAN: "SCAN",
    ADD_MANUAL: "ADD_MANUAL",
}

interface UploadLabelStateInterface {
    productName: string;
    labelType: string;
    identifyIngredient: boolean;
    ingredientImage: File | null;
    imageSrc: any;
    manualIngredients: string[];
}

export const UploadLabel = () => {
    const dispatch = useAppDispatch();


    const [state, setState] = useState<UploadLabelStateInterface>({
        productName: "", labelType: LABEL_TYPE.UPLOAD, identifyIngredient: false,
        ingredientImage: null,
        imageSrc: null,
        manualIngredients: []
    });

    const uploadImage = (e: React.ChangeEvent<HTMLInputElement>) => {
        const {files} = e.target;
        if (files && files[0]) {
            setState(prevState => ({...prevState, ingredientImage: files[0], identifyIngredient: false}));
        } else {
            setState(prevState => ({...prevState, identifyIngredient: false}));
        }
    }

    const scanImage = (imageSrc: any) => {
        setState(prevState => ({...prevState, imageSrc: imageSrc}));
    }


    // const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    //     const {name, value} = e.target;
    //     setState(prevState => ({...prevState, [name]: value}))
    // }
    //
    // const handleSubmit = (event: React.MouseEvent<>) => {
    //     event.preventDefault();
    // }

    const openSharedProductModal = () => {
        dispatch(openDialog({
            config: SHARE_PRODUCT,
            options: {submit: () => closeDialogBox()}
        }));
     }

    const openDeleteProductModal = () => {
        dispatch(openDialog({
            config: DELETE_PRODUCT,
            options: {submit: () => closeDialogBox()}
        }));
    }

    const openConfirmationDialog = (labelType: string) => {
        dispatch(openDialog({
            config: CONFIRMATION_BOX,
            options: {
                confirmationText: "Your previously added ingredients data will be lost if you continue",
                submit: ()=> setLabelType(labelType, true)
            }
        }));
    }

    const closeDialogBox = () => {
        dispatch(closeDialog());
    }

    const IdentifyIngredientFunc = async () => {
        if (state.manualIngredients.length > 0) {
            await dispatch(getIngredients(state.manualIngredients));
            setState(prevState => ({ ...prevState, identifyIngredient: true }));
        }
    }

    const ResetImageFunc = () =>{
        setState(prevState => ({...prevState, identifyIngredient: false, ingredientImage: null }));
    }

    const ResetScanImageFunc = () =>{
        setState(prevState => ({...prevState, imageSrc: null, identifyIngredient: false }));
    }

    const setLabelType = (labelType: string, showAlert: boolean) =>{
        if(state.identifyIngredient && !showAlert){
            openConfirmationDialog(labelType);
        } else {
            closeDialogBox();
            setState(prevState => ({...prevState, labelType: labelType, ingredientImage: null, identifyIngredient: false}));
        }
    }

    const handleOnChange = (data: string[]) => {
        setState({ ...state, manualIngredients: data })
    }

    return (
        <>
            <section className="main-section">
                <div className="container">
                    <div className="inner-section">
                        <div className="d-flex w-100 mb-5 flex-wrap heading">
                            <h2>
                                <a href="#">
                                    <img src={Images.ChevronLeftSvg} className="me-3"/>
                                </a>
                                Upload Label
                            </h2>
                        </div>


                        <div className="row">
                            <div className="col-sm-2 productImg">
                                <div className="upImg">
                                    <Slider {...sliderSetting} className="slider">
                                        <div>
                                            <img src="images/banana.jpg"/>
                                        </div>
                                    </Slider>
                                </div>
                            </div>

                            <div className="col-sm-10 productDetail">
                                <h4>Product Name</h4>
                                <span>Dessert</span>
                                <p>
                                    Sit non adipiscing aenean condimentum aliquet pharetra. Vulputate lorem cras varius
                                    posuere amet, id enim. Sed purus proin sit nibh velit eleifend leo. Venenatis nibh a
                                    id tempus duis sapien.
                                </p>
                                <div className="productBtnOuter">
                                    <Link to='/editProduct' className="productBtn transparent" >
                                        Edit Product <img src={Images.EditSvg} alt=""/>
                                    </Link>
                                    <button className="productBtn transparent" onClick={() => openDeleteProductModal()}>
                                        Delete Product <img src={Images.DeleteBlackSvg} alt=""/>
                                    </button>
                                    <button className="productBtn transparent" onClick={() => openSharedProductModal()}>
                                        Share Product <img src={Images.ShareSvg} alt=""/>
                                    </button>
                                </div>
                            </div>
                        </div>

                        <hr className="mt-5"/>
                        <div className="row">
                            <div className="col-sm-7 uiTabs">
                                <div className="tabsInner">
                                    <div className="mb-3 d-flex align-items-baseline">
                                        <img src={Images.InfoIconSvg} className="me-2"/>
                                        Please use any of the below method to start finding replacements
                                    </div>
                                    <ul className="nav nav-tabs">
                                        <li className="nav-item" role="presentation">
                                            <a onClick={()=> setLabelType(LABEL_TYPE.UPLOAD, false)}
                                               className={`${ state.labelType === LABEL_TYPE.UPLOAD ? 'disabled' : ''}`}>
                                                <button className={`nav-link ${ state.labelType === LABEL_TYPE.UPLOAD ? 'active' : ''}`}>
                                                    <div className="img-section">
                                                        <img className="darkImg"
                                                             src={Images.UploadLabelGreenSvg}
                                                             alt=""/>
                                                        <img className="lightImg"
                                                             src={Images.UploadLabelLightSvg}
                                                             alt=""/>
                                                    </div>
                                                    <span>
                                                        <img src={Images.DownloadBlackSvg} alt=""/>
                                                        Upload Label
                                                    </span>
                                                </button>
                                            </a>
                                        </li>
                                        <li className="nav-item" role="presentation">
                                            <a onClick={()=> setLabelType(LABEL_TYPE.SCAN, false)}
                                               className={`${ state.labelType === LABEL_TYPE.SCAN ? 'disabled' : ''}`}>
                                                <button className={`nav-link ${ state.labelType === LABEL_TYPE.SCAN ? 'active' : ''}`}>
                                                    <div className="img-section">
                                                        <img className="darkImg" src={Images.ScanSvg}/>
                                                        <img className="lightImg" src={Images.ScanLightSvg}/>
                                                    </div>
                                                    <span>
                                                        <img src={Images.ScanBlackSvg}/> Scan Label
                                                    </span>
                                                </button>
                                            </a>                            
                                        </li>
                                        <li className="nav-item" role="presentation">
                                            <a onClick={()=> setLabelType(LABEL_TYPE.ADD_MANUAL, false)}
                                               className={`${ state.labelType === LABEL_TYPE.ADD_MANUAL ? 'disabled' : ''}`}>
                                                <button className={`nav-link ${ state.labelType === LABEL_TYPE.ADD_MANUAL ? 'active' : ''}`}>
                                                    <div className="img-section">
                                                        <img className="darkImg" src={Images.ManualSvg} alt=""/>
                                                        <img className="lightImg" src={Images.ManualLightSvg} alt=""/>
                                                    </div>
                                                    <span>
                                                        <img src={Images.PlusSvg} /> Add Manual
                                                    </span>
                                                </button>
                                            </a>
                                        </li>
                                    </ul>
                                </div>
                            </div>

                            <div className="col-sm-5 TabsContent">
                                <div className="tab-content">
                                    <div className={`tab-pane ${ state.labelType === LABEL_TYPE.UPLOAD ? 'd-block' : ''}`}>
                                        <UploadImage identifyIngredient={state.identifyIngredient}
                                                     uploadImage={uploadImage}
                                                     identifyIngredientFunc={IdentifyIngredientFunc}
                                                     resetImage={ResetImageFunc}
                                                     ingredientImage={state.ingredientImage}/>
                                    </div>

                                    <div className={`tab-pane ${ state.labelType === LABEL_TYPE.SCAN ? 'd-block' : ''}`}>
                                        <CaptureImage scanImage={scanImage}
                                                      imageSrc={state.imageSrc}
                                                      resetScan={ResetScanImageFunc}
                                                      identifyIngredientFunc={IdentifyIngredientFunc}
                                                      identifyIngredient={state.identifyIngredient}/>
                                    </div>
                                    <div className={`tab-pane ${ state.labelType === LABEL_TYPE.ADD_MANUAL ? 'd-block' : ''}`}>
                                        <label>Ingredients preview</label>

                                        <div className="form-group Tag">
                                            <TagInput className="form-control"
                                                onChange={handleOnChange}
                                                tags={state.manualIngredients} />
                                        </div>

                                        <div className="d-flex justify-content-center flex-wrap align-items-center mt-5 labelBTn">
                                            {
                                                state.identifyIngredient ?
                                                <button className="btn-primary" onClick={IdentifyIngredientFunc}>Update</button>
                                                :
                                                <button className="btn-primary" onClick={IdentifyIngredientFunc}>Submit</button>
                                            }
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {
                            (state.identifyIngredient) &&
                            <IngredientList title="Ingredients List"/>
                        }

                    </div>
                </div>
            </section>
        </>
    )
}
