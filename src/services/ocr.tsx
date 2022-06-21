import { API } from "./api";

export const getOcrData = (content: any) => {
    return API.googleVision(`https://vision.googleapis.com/v1/images:annotate?key=${process.env.GOOGLE_VISION_API_KEY}`,
        {
            requests: [
                {
                    image: {
                        content: content
                    },
                    features: [
                        {
                            type: "TEXT_DETECTION"
                        }
                    ]
                }
            ]
        })
        .then((response) => response.data)
        .then(data=>{
            return { text: ((data.responses || [{}])[0].textAnnotations || [{}])[0].description || '', data };
        })
        .catch((error) => {
            console.log(error);
        });
};
