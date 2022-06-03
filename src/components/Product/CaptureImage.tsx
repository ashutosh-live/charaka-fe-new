import WebcamCapture from "../Webcam";
import * as Images from '../../assets/images';
import React, {useState} from "react";

interface CaptureImageInterface {
    identifyIngredientFunc: (ingredients: string[]) => void;
    identifyIngredient: boolean;
    show: boolean;
    disabled?: boolean;
}

interface CaptureImageStateInterface {
    identifyIngredient: false;
    imageSrc: any;
    ingredients: string[];
    loading: boolean;
}

export const CaptureImage = (props: CaptureImageInterface) => {
    const {show, disabled, identifyIngredient, identifyIngredientFunc} = props;

    const [state, setState] = useState<CaptureImageStateInterface>({
        identifyIngredient: false,
        imageSrc: null,
        ingredients: [],
        loading: false
    });


    const scanImage = (imageSrc: any) => {
        setState(prevState => ({...prevState, imageSrc: imageSrc}));
    }

    const resetScan = () => {
        setState(prevState => ({...prevState, imageSrc: null, identifyIngredient: false}));
    }

    const disabledAll = disabled || state.loading;

    if (state.imageSrc) {
        return(
            <>
                <label>Label preview</label>
                <div className="labelPreview">
                    <img src={state.imageSrc}/>
                </div>
                <div className="d-flex justify-content-center flex-wrap align-items-center mt-5 labelBTn">
                    <button className="btn-outline" disabled={disabledAll} onClick={() => resetScan()}>
                        Scan Again
                    </button>
                    {
                        !identifyIngredient &&
                        <button className="btn-primary" disabled={disabledAll} onClick={() => identifyIngredientFunc([])}>
                            Identify Ingredients
                        </button>
                    }
                </div>
            </>
        )
    }
    return (
        <>
            <label>Label preview</label>
            <div className="labelPreview">
                <WebcamCapture height={300}
                               disabled={disabledAll}
                               show={show}
                               width={400}
                               captureImage={scanImage}
                               className={"btn-outline scanBtn"}
                               icon={<img className="me-2" src={Images.CameraSvg} alt=""/>}/>
            </div>
        </>
    )
}


