import Webcam from "react-webcam";
import React, { useCallback, useEffect, useRef, useState } from "react";

let videoConstraint = {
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

interface VideoConstraintState {
    width: number;
    height: number;
    facingMode: string;
}

const WebcamCapture = (props: WebcamProps) => {
    const {captureImage, disabled, className, icon, height, width, show} = props;

    const webcamRef = useRef(null);
    const [errorMessage, setErrorMessage] = useState<string>("");
    const [videoConstraints, setVideoConstraints] = useState<VideoConstraintState>(videoConstraint);
    const [availableVideoInputs, setAvailableVideoInputs] = useState<any>([]);

    const capture = useCallback(
        () => {
            // @ts-ignore
            const imageSrc = webcamRef.current.getScreenshot();
            captureImage(imageSrc);
        },
        [webcamRef]
    );

    const switchCamera = () =>{
        setVideoConstraints( prevState => ({...prevState, facingMode: prevState.facingMode === "user" ? "environment" : "user"}));
    }

    useEffect(()=>{
        try {
            const gotDevices = (mediaDevices) =>
                new Promise((resolve, reject) => {
                    const availableVideoInputs = []
                    mediaDevices.forEach(mediaDevice => {
                        if (mediaDevice.kind === 'videoinput') {
                            availableVideoInputs.push({
                                deviceId: mediaDevice.deviceId,
                                label: mediaDevice.label
                            })
                        }
                    })

                    if (availableVideoInputs.length > 0) {
                        resolve(availableVideoInputs)
                    } else {
                        reject(new Error('ERR::NO_MEDIA_TO_STREAM'))
                    }
                })

            navigator.mediaDevices.enumerateDevices().then(gotDevices)
                .then((availableVideoInputs) => setAvailableVideoInputs(availableVideoInputs))
                .catch(() => setAvailableVideoInputs([]))
        } catch (e) {
            console.log(e, "error")
        }
    },[])

    if (show === false) {
        return (<div/>)
    }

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
                            {
                                availableVideoInputs && availableVideoInputs.length > 1 &&
                                <button onClick={switchCamera} disabled={disabled} className={`${className?? className} mb-2`}>
                                    Switch Camera
                                </button>
                            }
                            <button onClick={capture} disabled={disabled} className={`${className?? className} mb-2`}>
                                {icon} Capture Photo
                            </button>
                        </div>

                    </>
            }
        </>
    );
};


export default WebcamCapture;