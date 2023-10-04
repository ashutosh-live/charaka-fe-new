import WebcamCapture from "../Webcam";
import * as Images from '../../assets/images';
import React, {useEffect, useState} from "react";
import { closeDialog, openDialog, pushAlertMessage } from "../../slices";
import { CROP_IMAGE, IDENTIFY_INGREDIENTS } from "../DialogComponents";
import { useAppDispatch } from "../../hooks";
import { getOcrData } from "../../services/ocr";
import { convertOcrValue, convertToBase64, dataUrlToFile, ImageWithUrl, LoaderButtonIcon, MessageAlertDiv, S3ProductImage } from "../../helper";
import _ from 'lodash';

interface CaptureImageInterface {
    identifyIngredientFunc: (paramsData: FormData) => void;
    identifyIngredient: boolean;
    disabled?: boolean;
    defaultImage: string | null;
    show: boolean;
    productId: number;
}

interface CaptureImageStateInterface {
    ingredientImage: File | string | null;
    ingredients: string[];
    loading: boolean;
    imageChanged: boolean;
    errorMessage: string;
    ocrData: string[];
}

export const CaptureImage = (props: CaptureImageInterface) => {
    const dispatch = useAppDispatch();
    const {defaultImage, show, disabled, identifyIngredient, productId, identifyIngredientFunc} = props;

    const [state, setState] = useState<CaptureImageStateInterface>({
        ingredientImage: defaultImage,
        ingredients: [],
        loading: false,
        imageChanged: false,
        errorMessage: "",
        ocrData: []
    });


    useEffect(()=>{
        setState(prevState => ({...prevState, ingredientImage: defaultImage}));
    },[defaultImage])

    useEffect(()=>{
        if(!show){
            setState(prevState => ({
                ...prevState,
                ingredientImage: null,
                ingredients: [],
                loading: false,
                imageChanged: false,
                errorMessage: ""
            }));
        }
    },[show])

    const IdentifyIngredient = async () => {
        if(state.ocrData.length > 0){
            await openAddIngredientModal(state.ocrData);
        } else if(state.imageChanged === false){
            await setState(prevState => ({...prevState, errorMessage: "change.uploadImage" }));
        } else if (state.ingredientImage) {
            let ocrData: string[] = [];
            let ocrData1: string[] = [];
            let ocrData2: string[] = [];
            try {
                const loadImageData: any = await convertToBase64(state.ingredientImage);
                if(loadImageData){
                    await setState(prevState => ({...prevState, loading: true }));
                    const text = await getOcrData(loadImageData);
                    if(text){
                        ocrData1 = convertOcrValue(text.text, ["INGREDIENTS","INGREDIENT","CONTAINS", ":"], /ingredient/, /\.\n/);
                        ocrData2 = convertOcrValue(text.text, ["INGREDIENTS","INGREDIENT","CONTAINS", ":"], /contains/, /\.\n/);
                        ocrData = _.uniq([...ocrData1, ...ocrData2]);
                    }
                    await setState(prevState => ({...prevState, loading: false, ocrData: ocrData }));
                }
            } catch (e) {
                console.log(e, "error");
            }
            if(ocrData && ocrData.length > 0){
                await openAddIngredientModal(ocrData);
            } else {
                dispatch(pushAlertMessage({type: 'error', message: 'ocr.failed'}))
            }
            await setState(prevState => ({...prevState, loading: false }));
        }
    }


    const openAddIngredientModal = (tags: string[]) => {
        dispatch(openDialog({
            config: IDENTIFY_INGREDIENTS,
            options: {
                submit: UploadIngredient,
                defaultTags: tags,
                existingTags: []
            }
        }));
    }

    const UploadIngredient = async (ingredients: string[]) => {
        await dispatch(closeDialog());
        await setState(prevState => ({...prevState, loading: true }));
        let formData = new FormData();
        if(state.ingredientImage){
            formData.append("label_image", state.ingredientImage);
        }
        formData.append(`ingredients`, ingredients.join(","));
        formData.append("addIngredient", "false");
        formData.append('app_name', 'charaka');
        formData.append('flag_name', 'additivePlantReplacementTagging');
        await identifyIngredientFunc(formData);
        await setState(prevState => ({...prevState, loading: false, imageChanged: false, ocrData: [] }));
    }

    const openCropper = (file: File) => {
        dispatch(openDialog({
            config: CROP_IMAGE,
            options: {
                image: file,
                enableZoom: true,
                submit: setNewImage,
            }
        }));
    }

    const scanImage = (imageSrc: any) => {
        if(imageSrc){
            const file = dataUrlToFile(imageSrc, `scan-image.png`);
            openCropper(file);
        }
    }

    const setNewImage = (ingredientImage: File | null) => {
        setState(prevState => ({...prevState, ingredientImage: ingredientImage, imageChanged: true, ocrData: []}));
    }

    const resetScan = () => {
        setState(prevState => ({...prevState, ingredientImage: null}));
    }

    const disabledAll = disabled || state.loading;

    if (state.ingredientImage) {
        return(
            <>
                <label>Label Preview</label>
                <div className="labelPreview">
                    {
                        (typeof(state.ingredientImage) === "string") ?
                            <S3ProductImage productId={productId} src={state.ingredientImage} className="upload-label-image"/>
                            :
                            <ImageWithUrl src={URL.createObjectURL(state.ingredientImage)} className="upload-label-image"/>
                    }
                </div>
                <div className="d-flex justify-content-center flex-wrap align-items-center mt-5 labelBTn">
                    <button className="btn-outline" disabled={disabledAll} onClick={() => resetScan()}>
                        Scan Again
                    </button>
                    {
                        state.imageChanged &&
                        <button className="btn-primary" onClick={IdentifyIngredient} disabled={disabledAll}>
                            {state.ocrData.length > 0 ? "Save Ingredients": "Identify Ingredients"}
                            <LoaderButtonIcon loading={state.loading}/>
                        </button>
                    }
                    <MessageAlertDiv message={state.errorMessage} type={"error"} />
                </div>
            </>
        )
    }

    return (
        <>
            <label>Label Preview</label>
            <div className="labelPreview">
                <WebcamCapture height={300}
                               disabled={disabledAll}
                               show={show}
                               width={"90%"}
                               captureImage={scanImage}
                               className={"btn-outline scanBtn"}
                               icon={<img className="me-2" src={Images.CameraSvg} alt=""/>}/>
            </div>
        </>
    )
}


