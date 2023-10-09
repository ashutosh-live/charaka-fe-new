import React, {useEffect, useState} from "react";
import * as Images from '../../assets/images';
import { ImageWithUrl, LoaderButtonIcon, MessageAlertDiv, S3ProductImage,convertOcrValue, convertToBase64 } from "../../helper";
import { closeDialog, openDialog, pushAlertMessage } from "../../slices";
import { CROP_IMAGE, IDENTIFY_INGREDIENTS } from "../DialogComponents";
import { useAppDispatch } from "../../hooks";
import { getOcrData } from "../../services/ocr";
import _ from 'lodash';

interface UploadLabelStateInterface {
    ingredientImage: File | string | null;
    ingredients: string[];
    loading: boolean;
    imageChanged: boolean;
    errorMessage: string;
    ocrData: string[];
}

interface UploadImageInterface {
    identifyIngredientFunc: (paramsData: FormData) => void;
    identifyIngredient: boolean;
    disabled?: boolean;
    defaultImage: string | null;
    show: boolean;
    productId: number;
}

export const UploadImage = (props: UploadImageInterface) => {
    const dispatch = useAppDispatch();
    const { disabled, identifyIngredient, identifyIngredientFunc, defaultImage, show, productId } = props;

    const [state, setState] = useState<UploadLabelStateInterface>({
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

    const IdentifyIngredient = async () =>{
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

    const UploadIngredient = async (ingredients: string[]) => {
        await dispatch(closeDialog());
        await setState(prevState => ({...prevState, loading: true,  }));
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

    const uploadImage = (e: React.ChangeEvent<HTMLInputElement>) => {
        const {files} = e.target;
        if (files && files[0]) {
            openCropper(files[0]);
        }
    }

    const setNewImage = (files: File) =>{
        setState(prevState => ({...prevState, ingredientImage: files, imageChanged: true, ocrData: []}));
    }

    const resetImage = () =>{
        setState(prevState => ({...prevState, ingredientImage: null, errorMessage: "" }));
    }

    const disabledAll = disabled || state.loading;

    return (
        <>
            {
                state.ingredientImage ?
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
                            <button className="btn-outline mr-0-imp" disabled={disabledAll} onClick={() => resetImage()}>
                                Upload Again
                            </button>
                            {
                                state.imageChanged &&
                                <button className="btn-primary mr-0-imp" disabled={disabledAll} onClick={IdentifyIngredient}>
                                    {state.ocrData.length > 0 && state.loading ? "Save Ingredients": "Identify Ingredients"}
                                    <LoaderButtonIcon loading={state.loading}/>
                                </button>
                            }
                            <MessageAlertDiv message={state.errorMessage} type={"error"} />
                        </div>
                    </>
                    :
                    <>
                        <input type="file"
                               multiple={false}
                               disabled={disabledAll}
                               accept={"image/png, image/jpg, image/jpeg, image/webp"}
                               id="formFile"
                               style={{display: 'none'}}
                               onChange={uploadImage}/>
                        <div className="uploadSec">
                            <div
                                className="d-flex justify-content-center flex-wrap align-items-center mt-5 labelBTn">
                                <label className="uploadBtn1 cursor-pointer" htmlFor="formFile">
                                    <img className="dummy" src={Images.DummySvg} alt=""/>
                                    <div><strong className="mt-2 d-inline-block">Click Here to Upload Label Image </strong></div>
                                    <div><span>Extensions allowed are png, jpeg and webp.</span></div>
                                </label>
                            </div>
                        </div>
                    </>
            }
        </>
    )
}
