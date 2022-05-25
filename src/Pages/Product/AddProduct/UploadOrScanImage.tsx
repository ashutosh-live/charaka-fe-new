import React from "react";

type UploadImageInterface = {
    uploadImage: (event: React.ChangeEvent<HTMLInputElement>) => void;
    ingredientImage: File | null;
    type: string;
    identifyIngredientFunc: () => void;
    identifyIngredient: boolean;
}

export const UploadOrScanImage = (props: UploadImageInterface) => {
    const {uploadImage, ingredientImage, type, identifyIngredient, identifyIngredientFunc} = props;

    return (
        <>
            <input type="file"
                   multiple={false}
                   id="formFile"
                   style={{display: 'none'}}
                   onChange={uploadImage}/>

            {
                ingredientImage ?
                    <>
                        <label>Label preview</label>
                        <div className="labelPreview">
                            <img src={URL.createObjectURL(ingredientImage)}/>
                        </div>
                        <div className="d-flex justify-content-center flex-wrap align-items-center mt-5 labelBTn">
                            <label className="btn-outline labelBtn" htmlFor="formFile">
                                <span>{type} Again</span>
                            </label>
                            {
                                !identifyIngredient &&
                                <button className="btn-primary" onClick={() => identifyIngredientFunc()}>
                                    Identify Ingredients
                                </button>
                            }
                        </div>
                    </>
                    :
                    <>
                        {
                            type === "Upload" ?
                                <div className="uploadSec">
                                    <div
                                        className="d-flex justify-content-center flex-wrap align-items-center mt-5 labelBTn">
                                        <label className="uploadBtn1" htmlFor="formFile">
                                            <img className="dummy" src="images/dummy.svg" alt=""/>
                                            <div><span>Add product to see product</span></div>
                                        </label>
                                    </div>
                                </div>
                                :
                                <>
                                    <label>Label preview</label>
                                    <div className="labelPreview">
                                    </div>
                                    <div className="d-flex justify-content-center flex-wrap align-items-center mt-5 labelBTn">
                                        <label className="btn-outline scanBtn labelBtn" htmlFor="formFile">
                                            <img className="me-2" src="images/camera.svg" alt=""/>
                                            <span>
                                                {type} photo
                                            </span>
                                        </label>
                                    </div>
                                </>
                        }
                    </>
            }

        </>
    )

}