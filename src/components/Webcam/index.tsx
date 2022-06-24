import Webcam from "react-webcam";
import React, { useCallback, useRef, useState } from "react";

const videoConstraints = {
    width: 1920,
    height: 1080,
    facingMode: "user"
};

interface WebcamProps {
    captureImage: (source: any) => void;
    className?: string;
    icon?: any;
    height?: number | string;
    width?: number | string;
    show?: boolean | undefined;
    disabled?: boolean | undefined;
}

const WebcamCapture = (props: WebcamProps) => {
    const {captureImage, disabled, className, icon, height, width, show} = props;
    const webcamRef = useRef(null);
    const [errorMessage, setErrorMessage] = useState<string>("");

    const capture = useCallback(
        () => {
            // @ts-ignore
            const imageSrc = webcamRef.current.getScreenshot();
            captureImage(imageSrc);
        },
        [webcamRef]
    );
    if (show === false) return null;

    return (
        <>
            {
                errorMessage ?
                    <div className="d-flex justify-content-center flex-wrap align-items-center mt-5 labelBTn">
                        <label className="uploadBtn1">
                            <div>
                                <span>
                                {errorMessage === "Permission denied" ? `Camera Permission denied` : errorMessage }
                                </span>
                            </div>
                        </label>
                    </div>
                    :
                    <>
                        <Webcam audio={false}
                                height={(height ?? 200)}
                                ref={webcamRef}
                                onUserMediaError={(error) => {
                                    if (typeof(error) === "string") {
                                        setErrorMessage(error)
                                    } else {
                                        setErrorMessage(error.message)
                                    }
                                }}
                                screenshotQuality={1}
                                screenshotFormat="image/jpeg"
                                width={(width ?? 200)}
                                forceScreenshotSourceSize={true}
                                imageSmoothing={true}
                                videoConstraints={videoConstraints}/>
                        <div>
                            <button onClick={capture} disabled={disabled} className={className}>
                                {icon} Capture Photo
                            </button>
                        </div>

                    </>
            }
        </>
    );
};


export default WebcamCapture;