import WebcamCapture from "../Webcam";
import * as Images from '../../assets/images';

type CaptureImageInterface = {
    scanImage: (imageSrc: any) => void;
    imageSrc: any;
    resetScan: () => void;
    identifyIngredientFunc: () => void;
    identifyIngredient: boolean;
    show: boolean;
    disabled?: boolean;
}

export const CaptureImage = (props: CaptureImageInterface) => {
    const { show, disabled,  scanImage, imageSrc, identifyIngredient, resetScan, identifyIngredientFunc} = props;

    return (
        <>
            {
                imageSrc ?
                    <>
                        <label>Label preview</label>
                        <div className="labelPreview">
                            <img src={imageSrc}/>
                        </div>
                        <div className="d-flex justify-content-center flex-wrap align-items-center mt-5 labelBTn">
                            <button className="btn-outline" disabled={disabled} onClick={() => resetScan()}>
                                Scan Again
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
                        <label>Label preview</label>
                        <div className="labelPreview">
                            <WebcamCapture height={300}
                                           disabled={disabled}
                                           show={show} 
                                           width={400}
                                           captureImage={scanImage} className={"btn-outline scanBtn"}
                                           icon={<img className="me-2" src={Images.CameraSvg} alt=""/>}/>
                        </div>
                    </>
            }

        </>
    )
}


