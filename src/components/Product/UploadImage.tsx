import React, {useEffect, useState} from "react";
import * as Images from '../../assets/images';
import { createWorker } from 'tesseract.js';
import {ImageWithUrl, LoaderButtonIcon, MessageAlertDiv, S3ProductImage} from "../../helper";
import { closeDialog, openDialog, pushAlertMessage } from "../../slices";
import { IDENTIFY_INGREDIENTS } from "../DialogComponents";
import {useAppDispatch} from "../../hooks";
import {convertOcrValue} from "../../helper/ocr";
import {useParams} from "react-router-dom";

interface  UploadLabelStateInterface {
    ingredientImage: File | string | null;
    ingredients: string[];
    loading: boolean;
    ingredientsError: string;
    identifyIngredient: boolean;
    imageChanged: boolean;
    errorMessage: string;
}

interface UploadImageInterface {
    identifyIngredientFunc: (paramsData: FormData) => void;
    identifyIngredient: boolean;
    disabled?: boolean;
    defaultImage: string | null;
    show: boolean;
}

export const UploadImage = (props: UploadImageInterface) => {
    const dispatch = useAppDispatch();
    const params = useParams();
    const { disabled, identifyIngredientFunc, defaultImage, show } = props;

    const [state, setState] = useState<UploadLabelStateInterface>({
        ingredientImage: defaultImage,
        ingredients: [],
        loading: false,
        ingredientsError: "",
        identifyIngredient: !!defaultImage,
        imageChanged: false,
        errorMessage: ""
    });


    useEffect(()=>{
        setState(prevState => ({...prevState, ingredientImage: defaultImage, identifyIngredient: !!defaultImage}));
    },[defaultImage])

    useEffect(()=>{
        if(!show){
            setState(prevState => ({
                    ...prevState,
                    ingredientImage: null,
                    ingredients: [],
                    loading: false,
                    ingredientsError: "",
                    identifyIngredient: false,
                    imageChanged: false,
                    errorMessage: ""
                }));
        }
    },[show])

    const worker = createWorker({logger: m => console.log(m)});

    const IdentifyIngredient = async () =>{
        if(state.imageChanged === false){
            await setState(prevState => ({...prevState, errorMessage: "change.uploadImage" }));
        } else if (state.ingredientImage) {
            let ocrData: string[] = [];
            try {
                await setState(prevState => ({...prevState, loading: true }));
                await worker.load();
                await worker.loadLanguage('eng');
                await worker.initialize('eng');
                const { data: { text } } = await worker.recognize(state.ingredientImage);
                if(text && text.length > 0){
                    ocrData = convertOcrValue(text, "INGREDIENT",".", ["INGREDIENTS","CONTAINS", ":", "|"]);
                }
            } catch (e) {
                console.log(e, "error");
            }
            if(ocrData && ocrData.length > 0){
                UploadIngredient(ocrData);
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
        await identifyIngredientFunc(formData);
        await setState(prevState => ({...prevState, loading: false, imageChanged: false }));
    }

    const uploadImage = (e: React.ChangeEvent<HTMLInputElement>) => {
        const {files} = e.target;
        if (files && files[0]) {
            setState(prevState => ({...prevState, ingredientImage: files[0], identifyIngredient: false, imageChanged: true}));
        } else {
            setState(prevState => ({...prevState, identifyIngredient: false}));
        }
    }

    const resetImage = () =>{
        setState(prevState => ({...prevState, identifyIngredient: false, ingredientImage: null, errorMessage: "" }));
    }

    const disabledAll = disabled || state.loading;

    return (
        <>
            {
                state.ingredientImage ?
                    <>
                        <label>Label preview</label>
                        <div className="labelPreview">
                            {
                                (typeof(state.ingredientImage) === "string") ?
                                    <S3ProductImage productId={params.id} src={state.ingredientImage} className="upload-label-image"/>
                                    :
                                    <ImageWithUrl src={URL.createObjectURL(state.ingredientImage)} className="upload-label-image"/>
                            }
                        </div>
                        <div className="d-flex justify-content-center flex-wrap align-items-center mt-5 labelBTn">
                            <button className="btn-outline mr-0-imp" disabled={disabledAll} onClick={() => resetImage()}>
                                Upload Again
                            </button>
                            {
                                !state.identifyIngredient &&
                                <button className="btn-primary mr-0-imp" disabled={disabledAll} onClick={IdentifyIngredient}>
                                    Identify Ingredients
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
                               accept={"image/png, image/jpg, image/jpeg, image/tif"}
                               id="formFile"
                               style={{display: 'none'}}
                               onChange={uploadImage}/>
                        <div className="uploadSec">
                            <div
                                className="d-flex justify-content-center flex-wrap align-items-center mt-5 labelBTn">
                                <label className="uploadBtn1 cursor-pointer" htmlFor="formFile">
                                    <img className="dummy" src={Images.DummySvg} alt=""/>
                                    <div><span>Add product to see product</span></div>
                                </label>
                            </div>
                        </div>
                    </>
            }
        </>
    )
}
