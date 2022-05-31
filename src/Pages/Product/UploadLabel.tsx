import React, {useEffect, useState} from "react";
import Slider from "react-slick";
import "../../assets/css/slick-theme.css";
import "../../assets/css/slick.css";
import {
    openDialog,
    closeDialog,
    getIngredients,
    getProduct,
    getProductCategories,
    UserProductPhotosInterface, deleteProduct
} from "../../slices";
import {useAppDispatch, useAppSelector} from "../../hooks";
import {
    SHARE_PRODUCT,
    DELETE_PRODUCT,
    CONFIRMATION_BOX
} from "../../components/DialogComponents";
import _ from "lodash";
import {Link, useNavigate, useParams} from "react-router-dom";
import {GetCateoryName, ImageWithUrl, LoaderButtonIcon, MessageAlertDiv, S3ProductImage, TagInput} from "../../helper";
import { IngredientList, UploadImage, CaptureImage } from "../../components/Product";
import * as Images from "../../assets/images";
import {convertError} from "../../utils";
import {Tooltip} from "@mui/material";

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
    productCategory: string;
    productDescription: string;
    labelType: string;
    identifyIngredient: boolean;
    ingredientImage: File | null;
    imageSrc: any;
    manualIngredients: string[];
    manualIngredientsCopy: string[];
    existingIngredients: string[];
    loading: boolean;
    manualIngredientError: string;
    existingImages: UserProductPhotosInterface[];
}

export const UploadLabel = () => {
    const dispatch = useAppDispatch();
    const navigate = useNavigate();
    const params = useParams();

    const [state, setState] = useState<UploadLabelStateInterface>({
        productName: "",
        productCategory: "",
        productDescription: "",
        labelType: LABEL_TYPE.UPLOAD,
        identifyIngredient: false,
        ingredientImage: null,
        imageSrc: null,
        manualIngredients: [],
        manualIngredientsCopy: [],
        existingIngredients: [],
        loading: false,
        manualIngredientError: "",
        existingImages: []
    });

    const productData = useAppSelector((state) => state.product.product);
    const productCategories = useAppSelector((state) => state.productCategories.data);
    const { ingredients } = useAppSelector((state) => state.ingredients);

    useEffect(() => {
        async function GetData() {
            const { id } = params;
            await dispatch(getProductCategories());
            await dispatch(getProduct(id, () => navigate('/', {replace: true})));
        }
        GetData();
    }, []);

    useEffect(() => {
        setProductData();
    }, [productData]);

    useEffect(() => {
        setIngredientData();
    }, [ingredients]);

    const setIngredientData = () => {
        if(ingredients?.length > 0) {
            let existingIngredients = ingredients.map(additive => additive.additive_name);
            setState(prevState => ({...prevState, existingIngredients: existingIngredients}));
        } else {
            setState(prevState => ({...prevState, existingIngredients: []}));
        }
    }

    const setProductData = () => {
        if(productData){
            const {product_name, product_category_id, description, product_photos, product_additives} = productData;
            let existingImages = [] as UserProductPhotosInterface[];
            product_photos && _.map(product_photos, (data, index: number)=>{
                existingImages.push(data);
            });
            setState(prevState => ({...prevState,
                productName: product_name, productCategory: GetCateoryName(product_category_id, productCategories),
                productDescription: description, existingImages: existingImages
            }));
            if(product_additives && product_additives.length > 0) {
                let existingIngredients = product_additives.map(additive => additive.additive_name);
                setState(prevState => ({...prevState, labelType: LABEL_TYPE.ADD_MANUAL, identifyIngredient: true, existingIngredients: existingIngredients}));
            }
        }
    }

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

    const openDeleteProductModal = (id: number | string | undefined) => {
        dispatch(openDialog({
            config: CONFIRMATION_BOX,
            options: {
                confirmationText: "Are you sure you want to delete this product?",
                submit: ()=> softDeleteProduct(id)
            }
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
        if(state.manualIngredientsCopy == state.manualIngredients){
            setState(prevState => ({ ...prevState, manualIngredientError: convertError('manualIngredientTags.same') }));
        } else  if (state.manualIngredients.length > 0) {
            const { id } = params;
            setState(prevState => ({ ...prevState, loading: true }));
            await dispatch(getIngredients(id, state.manualIngredients, state.identifyIngredient, ()=>{
                setState(prevState => ({ ...prevState, identifyIngredient: true, loading: false, manualIngredientsCopy: state.manualIngredients }));
            }));
            setState(prevState => ({ ...prevState, loading: false }));
        } else {
            setState(prevState => ({ ...prevState, manualIngredientError: convertError('manualIngredientTags.required') }));
            setTimeout(()=>{
                setState(prevState => ({ ...prevState, manualIngredientError: prevState.manualIngredientError == convertError('manualIngredientTags.required') ? "" :  prevState.manualIngredientError }));
            }, 3000)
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
        setState(prevState => ({...prevState, manualIngredients: data }));
    }

    const softDeleteProduct = (id: number | string | undefined) =>{
        dispatch(deleteProduct({id: id}, () => navigate('/products', {replace: true})));
        dispatch(closeDialog());
    }

    const resetManualIngredientError = () => {
        setState(prevState => ({...prevState, manualIngredientError: "" }));
    }

    return (
        <>
            <section className="main-section">
                <div className="container">
                    <div className="inner-section">
                        <div className="d-flex w-100 mb-5 flex-wrap heading">
                            <h2>
                                <Link to={'/products'} >
                                    <img src={Images.ChevronLeftSvg} className="me-3"/>
                                </Link>
                                Upload Label
                            </h2>
                        </div>


                        <div className="row">
                            <div className="col-sm-2 productImg">
                                <div className="upImg">
                                    <Slider {...sliderSetting} className="slider">
                                        {
                                            state.existingImages && _.map(state.existingImages, (image, key) => (
                                                <div key={key} className="upload-label-images">
                                                    <ImageWithUrl src={image.photo_path} className="wh-176"/>
                                                    {
                                                        image.default_image &&
                                                        <label className={`markDefaultBtn "default-marked"`}>
                                                            <Tooltip title="Default Image">
                                                                <img src={Images.StarGreenSvg}/>
                                                            </Tooltip>
                                                        </label>
                                                    }
                                                </div>
                                            ))
                                        }
                                    </Slider>
                                </div>
                            </div>

                            <div className="col-sm-10 productDetail">
                                <h4>{state.productName}</h4>
                                <span>{state.productCategory}</span>
                                <p>
                                    {state.productDescription}
                                </p>
                                <div className="productBtnOuter">
                                    <Link to={`/editProduct/${params.id}`}
                                          className={`productBtn transparent ${state.loading ? 'disabled' : ''}`}>
                                        Edit Product
                                        <img src={Images.EditSvg} alt=""/>
                                    </Link>
                                    <button className="productBtn transparent"
                                            disabled={state.loading}
                                            onClick={() => openDeleteProductModal(params.id)}>
                                        Delete Product <img src={Images.DeleteBlackSvg} alt=""/>
                                    </button>
                                    <button className="productBtn transparent"
                                            disabled={state.loading}
                                            onClick={() => openSharedProductModal()}>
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
                                               className={`${ state.labelType === LABEL_TYPE.UPLOAD || state.loading ? 'disabled' : ''}`}>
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
                                               className={`${ state.labelType === LABEL_TYPE.SCAN || state.loading ? 'disabled' : ''}`}>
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
                                               className={`${ state.labelType === LABEL_TYPE.ADD_MANUAL || state.loading ? 'disabled' : ''}`}>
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
                                                     disabled={state.loading}
                                                     identifyIngredientFunc={IdentifyIngredientFunc}
                                                     resetImage={ResetImageFunc}
                                                     ingredientImage={state.ingredientImage}/>
                                    </div>

                                    <div className={`tab-pane ${ state.labelType === LABEL_TYPE.SCAN ? 'd-block' : ''}`}>
                                        <CaptureImage scanImage={scanImage}
                                                      show={state.labelType === LABEL_TYPE.SCAN} 
                                                      imageSrc={state.imageSrc}
                                                      disabled={state.loading}
                                                      resetScan={ResetScanImageFunc}
                                                      identifyIngredientFunc={IdentifyIngredientFunc}
                                                      identifyIngredient={state.identifyIngredient}/>
                                    </div>
                                    <div className={`tab-pane ${ state.labelType === LABEL_TYPE.ADD_MANUAL ? 'd-block' : ''}`}>
                                        <label>Ingredients preview</label>

                                        <div className="form-group Tag">
                                            <TagInput className={`form-control ${state.manualIngredientError ? 'error' : ''}`}
                                                      onChange={handleOnChange}
                                                      disabled={state.loading}
                                                      existingTags={state.existingIngredients}
                                                      onFocusEvent={resetManualIngredientError}
                                                      tags={state.manualIngredients} />
                                            <MessageAlertDiv message={state.manualIngredientError} type={'error'} />
                                        </div>

                                        <div className="d-flex justify-content-center flex-wrap align-items-center mt-5 labelBTn">
                                            <button className="btn-primary" onClick={IdentifyIngredientFunc}>
                                                {state.identifyIngredient ? 'Update' : 'Submit' }
                                                <LoaderButtonIcon loading={state.loading}/>
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {
                            (state.identifyIngredient) &&
                            <IngredientList title="Ingredients List" 
                                            searchAvailable={true} 
                                            productId={params.id}/>
                        }

                    </div>
                </div>
            </section>
        </>
    )
}
