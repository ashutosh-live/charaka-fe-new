import React from "react";
import * as Images from '../../assets/images';

type UploadImageInterface = {
    uploadImage: (event: React.ChangeEvent<HTMLInputElement>) => void;
    ingredientImage: File | null;
    resetImage: () => void;
    identifyIngredientFunc: () => void;
    identifyIngredient: boolean;
    disabled?: boolean;
}

export const UploadImage = (props: UploadImageInterface) => {
    const {uploadImage,disabled, ingredientImage, identifyIngredient, resetImage, identifyIngredientFunc} = props;

    return (
        <>
            {
                ingredientImage ?
                    <>
                        <label>Label preview</label>
                        <div className="labelPreview">
                            <img src={URL.createObjectURL(ingredientImage)}/>
                        </div>
                        <div className="d-flex justify-content-center flex-wrap align-items-center mt-5 labelBTn">
                            <button className="btn-outline" disabled={disabled} onClick={() => resetImage()}>
                                Upload Again
                            </button>
                            {
                                !identifyIngredient &&
                                <button className="btn-primary" disabled={disabled} onClick={() => identifyIngredientFunc()}>
                                    Identify Ingredients
                                </button>
                            }
                        </div>
                    </>
                    :
                    <>
                        <input type="file"
                               multiple={false}
                               disabled={disabled}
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