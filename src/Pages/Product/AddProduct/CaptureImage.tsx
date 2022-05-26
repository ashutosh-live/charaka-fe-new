import WebcamCapture from "../../../components/Webcam";
import * as Images from '../../../assets/images/Images';

type CaptureImageInterface = {
    scanImage: (imageSrc: any) => void;
    imageSrc: any;
    resetScan: () => void;
    identifyIngredientFunc: () => void;
    identifyIngredient: boolean;
}

export const CaptureImage = (props: CaptureImageInterface) => {
    const {scanImage, imageSrc, identifyIngredient, resetScan, identifyIngredientFunc} = props;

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
                            <button className="btn-outline" onClick={() => resetScan()}>
                                Scan Again
                            </button>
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
                        <label>Label preview</label>
                        <div className="labelPreview">
                            <WebcamCapture height={300}
                                           width={400}
                                           captureImage={scanImage} className={"btn-outline scanBtn"}
                                           icon={<img className="me-2" src={Images.CameraSvg} alt=""/>}/>
                        </div>
                    </>
            }

        </>
    )
}


