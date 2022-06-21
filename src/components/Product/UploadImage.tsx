import React, {useEffect, useState} from "react";
import * as Images from '../../assets/images';
import { ImageWithUrl, LoaderButtonIcon, MessageAlertDiv, S3ProductImage } from "../../helper";
import { closeDialog, openDialog, pushAlertMessage } from "../../slices";
import { CROP_IMAGE, IDENTIFY_INGREDIENTS } from "../DialogComponents";
import { useAppDispatch } from "../../hooks";
import { convertOcrValue } from "../../helper/ocr";
import { useParams } from "react-router-dom";
import { getOcrData } from "../../services/ocr";

interface UploadLabelStateInterface {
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

    const IdentifyIngredient = async () =>{
        if(state.imageChanged === false){
            await setState(prevState => ({...prevState, errorMessage: "change.uploadImage" }));
        } else if (state.ingredientImage) {
            let ocrData: string[] = [];
            try {
                const loadImageData: any = await loadImage(state.ingredientImage);
                if(loadImageData){
                    await setState(prevState => ({...prevState, loading: true }));
                    const text = await getOcrData(loadImageData);
                    if(text){
                        ocrData = convertOcrValue(text.text, ["INGREDIENTS","INGREDIENT","CONTAINS", ":"], /ingredient/, /\.\n/);
                    }
                    await setState(prevState => ({...prevState, loading: false }));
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
            openCropper(files[0]);
        } else {
            setState(prevState => ({...prevState, identifyIngredient: false}));
        }
    }

    const setNewImage = (files: File) =>{
        setState(prevState => ({...prevState, ingredientImage: files, identifyIngredient: false, imageChanged: true}));
    }

    const resetImage = () =>{
        setState(prevState => ({...prevState, identifyIngredient: false, ingredientImage: null, errorMessage: "" }));
    }

    const loadImage = (src) => new Promise((resolve, reject) => {
        if (src) {
            const reader = new FileReader();
            reader.addEventListener('load', () => {
                const b64data = reader.result.replace(/^data:image\/(png|jpg);base64,/, '');
                resolve(b64data);
            });
            reader.readAsDataURL(src);
        }
    })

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
