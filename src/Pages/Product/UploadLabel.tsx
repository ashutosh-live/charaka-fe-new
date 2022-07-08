import React, { useEffect, useState } from "react";
import "../../assets/css/slick-theme.css";
import "../../assets/css/slick.css";
import {
    openDialog,
    closeDialog,
    saveIngredients,
    getProduct,
    getProductCategories,
    startAnimation,
    stopAnimation, pushAlertMessage
} from "../../slices";
import {useAppDispatch, useAppSelector} from "../../hooks";
import { CONFIRMATION_BOX } from "../../components/DialogComponents";
import {Link, useNavigate, useParams} from "react-router-dom";
import {
    IngredientList,
    UploadImage,
    CaptureImage,
    ProductDetailComponent,
    ManualIngredient
} from "../../components/Product";
import * as Images from "../../assets/images";
import {decryptNumber, NavigateWithToaster} from "../../helper";

const LABEL_TYPE = {
    UPLOAD: "UPLOAD",
    SCAN: "SCAN",
    ADD_MANUAL: "ADD_MANUAL",
}

interface UploadLabelStateInterface {
    labelType: string;
    identifyIngredient: boolean;
    existingIngredients: string[];
    loading: boolean;
    labelImagePath: string | null;
}

export const UploadLabel = () => {
    const dispatch = useAppDispatch();
    const navigate = useNavigate();
    const params = useParams();
    const productId = decryptNumber(params.product_id);
    if(isNaN(productId)){
        return(<NavigateWithToaster  message={"product.invalidId"} type={'error'} to={'/'} replace={true}/>);
    }

    const [state, setState] = useState<UploadLabelStateInterface>({
        labelType: LABEL_TYPE.UPLOAD,
        identifyIngredient: false,
        existingIngredients: [],
        loading: false,
        labelImagePath: ""
    });

    const currentUser  = useAppSelector((state) => state.auth.userDetails);
    const productData = useAppSelector((state) => state.product.product);
    const { ingredients } = useAppSelector((state) => state.ingredients);

    useEffect(() => {
        async function GetData() {
            await dispatch(startAnimation());
            await dispatch(getProductCategories());
            await dispatch(getProduct(productId, () => navigate('/', {replace: true})));
            await dispatch(stopAnimation());
        }
        GetData();
    }, []);

    useEffect(() => {
        setProductData();
    }, [productData]);

    useEffect(() => {
        if (productData && productData.id === productId) {
            if(currentUser && currentUser.id !== productData.user_id){
                navigate(`/productDetail/${params.product_id}`, {replace: true});
            }
        }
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
            const { product_additives, label_image_path } = productData;
            if(product_additives && product_additives.length > 0) {
                let existingIngredients = product_additives.map(additive => additive.additive_name);
                setState(prevState => ({...prevState,
                    identifyIngredient: true, existingIngredients: existingIngredients,
                    labelImagePath: label_image_path,
                    labelType: label_image_path ? LABEL_TYPE.UPLOAD : LABEL_TYPE.ADD_MANUAL,
                }));
            }
        }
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

    const IdentifyIngredientFunc = async (paramsData: FormData, callBack?: VoidFunction) => {
        setState(prevState => ({ ...prevState, loading: true }));
        await dispatch(saveIngredients(productId, paramsData, false, ()=>{
            setState(prevState => ({ ...prevState, identifyIngredient: true, loading: false }));
            callBack && callBack();
        }));
        setState(prevState => ({ ...prevState, loading: false }));
    }

    const setLabelType = (labelType: string, showAlert: boolean) =>{
        if(state.identifyIngredient && !showAlert){
            openConfirmationDialog(labelType);
        } else {
            closeDialogBox();
            setState(prevState => ({...prevState,
                labelType: labelType, identifyIngredient: false,
                existingIngredients: [], labelImagePath: ""
            }));
        }
    }

    return (
        <>
            <section className="main-section">
                <div className="container">
                    <div className="inner-section">
                        <div className="d-flex w-100 mb-5 flex-wrap heading">
                            <h2>
                                <Link to={`/editProduct/${params.product_id}`}
                                      state={{fromUploadLabelScreen: true}}>
                                    <img src={Images.ChevronLeftSvg} className="me-3"/>
                                </Link>
                                Upload Label
                            </h2>
                        </div>

                        <ProductDetailComponent disabled={state.loading}
                                                encryptedProductId={params.product_id ?? ""}
                                                showButtons={true}
                                                productId={productId}/>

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
                                        <UploadImage show={state.labelType === LABEL_TYPE.UPLOAD}
                                                     identifyIngredientFunc={IdentifyIngredientFunc}
                                                     defaultImage={state.labelImagePath}
                                                     disabled={state.loading}
                                                     productId={productId}
                                                     identifyIngredient={state.identifyIngredient}/>
                                    </div>

                                    <div className={`tab-pane ${ state.labelType === LABEL_TYPE.SCAN ? 'd-block' : ''}`}>
                                        <CaptureImage show={state.labelType === LABEL_TYPE.SCAN} 
                                                      disabled={state.loading}
                                                      defaultImage={state.labelImagePath}
                                                      productId={productId}
                                                      identifyIngredientFunc={IdentifyIngredientFunc}
                                                      identifyIngredient={state.identifyIngredient}/>
                                    </div>
                                    <div className={`tab-pane ${ state.labelType === LABEL_TYPE.ADD_MANUAL ? 'd-block' : ''}`}>
                                        <ManualIngredient show={state.labelType === LABEL_TYPE.ADD_MANUAL}
                                                          identifyIngredientFunc={IdentifyIngredientFunc}
                                                          disabled={state.loading}
                                                          existingIngredients={state.existingIngredients}
                                                          identifyIngredient={state.identifyIngredient}/>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {
                            (state.identifyIngredient) &&
                            <IngredientList title="Ingredients List"
                                            className="additivesList"
                                            searchAvailable={true}
                                            productId={productId}/>
                        }

                    </div>
                </div>
            </section>
        </>
    )
}
