import React, {useState} from "react";
import * as Images from '../../assets/images';
import { createWorker } from 'tesseract.js';
import {LoaderButtonIcon} from "../../helper";
import { closeDialog, openDialog, pushAlertMessage } from "../../slices";
import { IDENTIFY_INGREDIENTS } from "../DialogComponents";
import {useAppDispatch} from "../../hooks";
import {convertOcrValue} from "../../helper/ocr";

interface  UploadLabelStateInterface {
    ingredientImage: File | null;
    ingredients: string[];
    loading: boolean;
    ingredientsError: string;
    identifyIngredient: boolean;
}

interface UploadImageInterface {
    identifyIngredientFunc: (ingredients: string[]) => void;
    identifyIngredient: boolean;
    disabled?: boolean;
}

export const UploadImage = (props: UploadImageInterface) => {
    const dispatch = useAppDispatch();
    const { disabled, identifyIngredientFunc } = props;

    const [state, setState] = useState<UploadLabelStateInterface>({
        ingredientImage: null,
        ingredients: [],
        loading: false,
        ingredientsError: "",
        identifyIngredient: false
    });

    const worker = createWorker({logger: m => console.log(m)});

    const IdentifyIngredient = async () =>{
        if (state.ingredientImage) {
            let ocrData: string[] = [];
            try {
                await setState(prevState => ({...prevState, loading: true }));
                await worker.load();
                await worker.loadLanguage('eng');
                await worker.initialize('eng');
                const { data: { text } } = await worker.recognize(state.ingredientImage);
                console.log(text, "text")
                if(text && text.length > 0){
                    ocrData = convertOcrValue(text, "INGREDIENT",".", ["INGREDIENTS","CONTAINS", ":", "|"]);
                }
            } catch (e) {
                console.log(e, "error");
            }
            if(ocrData && ocrData.length > 0){
                console.log(ocrData, "ocrData");
                openAddIngredientModal(ocrData);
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
        console.log(ingredients, "ingredients")
        await dispatch(closeDialog());
        setState(prevState => ({...prevState, loading: true }));
        await identifyIngredientFunc(ingredients);
        setState(prevState => ({...prevState, loading: false }));
    }

    const uploadImage = (e: React.ChangeEvent<HTMLInputElement>) => {
        const {files} = e.target;
        if (files && files[0]) {
            setState(prevState => ({...prevState, ingredientImage: files[0], identifyIngredient: false}));
        } else {
            setState(prevState => ({...prevState, identifyIngredient: false}));
        }
    }

    const resetImage = () =>{
        setState(prevState => ({...prevState, identifyIngredient: false, ingredientImage: null }));
    }

    const disabledAll = disabled || state.loading;

    return (
        <>
            {
                state.ingredientImage ?
                    <>
                        <label>Label preview</label>
                        <div className="labelPreview">
                            <img src={URL.createObjectURL(state.ingredientImage)}/>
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
                        </div>
                    </>
                    :
                    <>
                        <input type="file"
                               multiple={false}
                               disabled={disabledAll}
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
