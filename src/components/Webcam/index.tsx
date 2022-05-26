import Webcam from "react-webcam";
import {useCallback, useRef} from "react";

const videoConstraints = {
    width: 1280,
    height: 720,
    facingMode: "user"
};

interface WebcamProps {
    captureImage: (source: any) => void;
    className?: string;
    icon?: any;
    height?: number;
    width?: number;
}

const WebcamCapture = ({ captureImage, className, icon, height, width }: WebcamProps) => {
    const webcamRef = useRef(null);

    const capture = useCallback(
        () => {
            // @ts-ignore
            const imageSrc = webcamRef.current.getScreenshot();
            console.log(imageSrc, "Image Src");
            captureImage(imageSrc);
        },
        [webcamRef]
    );

    return (
        <>
            <Webcam audio={false}
                    height={(height ?? 200)}
                    ref={webcamRef}
                    screenshotFormat="image/jpeg"
                    width={(width ?? 200)}
                    videoConstraints={videoConstraints}/>
            <div>
                <button onClick={capture} className={className}>
                    {icon} Capture photo
                </button>
            </div>
        </>
    );
};


export default WebcamCapture;