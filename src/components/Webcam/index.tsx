import Webcam from "react-webcam";
import {useCallback, useRef} from "react";

const videoConstraints = {
    width: 1920,
    height: 1080,
    facingMode: "user"
};

interface WebcamProps {
    captureImage: (source: any) => void;
    className?: string;
    icon?: any;
    height?: number;
    width?: number;
    show?: boolean | undefined;
    disabled?: boolean | undefined;
}

const WebcamCapture = (props: WebcamProps) => {
    const { captureImage, disabled, className, icon, height, width, show } = props;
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

    if(show === false) return null;

    return (
        <>
            <Webcam audio={false}
                    height={(height ?? 200)}
                    ref={webcamRef}
                    screenshotFormat="image/jpeg"
                    width={(width ?? 200)}
                    videoConstraints={videoConstraints}/>
            <div>
                <button onClick={capture} disabled={disabled} className={className}>
                    {icon} Capture photo
                </button>
            </div>
        </>
    );
};


export default WebcamCapture;