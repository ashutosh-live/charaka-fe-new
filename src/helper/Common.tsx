import _ from "lodash";
import React from "react";
import * as Images from "../assets/images";
import {convertError} from "../utils";
import {PlantFunctionalityInterface, SearchReplacementListInterface, UserProductPhotosInterface} from "../slices";

type MessageType = 'error' | 'success' | 'info' | 'primary' | 'warning';
type ErrorDivType = {
    message: string;
    className?: string;
    type: MessageType;
}

export const MessageAlertDiv = ({message, type, className}: ErrorDivType) => {
    if(!message) return(<></>);
    let typeConvert;
    switch(type){
        case "error": {
            typeConvert = 'danger';
            break;
        }
        default: {
            typeConvert = type;
            break;
        }
    }

    return (
        <p className={`mt-1 ms-3 text-${typeConvert} ${className ?? ""}`}>
            {convertError(message)}
        </p>
    )
}

type LoadingButtonType = {
    loading: boolean;
    type?: "opacity0" | "invisible";
}

export const LoaderButtonIcon = ({loading, type}: LoadingButtonType) => {
    if(type && type === "opacity0"){
        return (<i className={`fa fa-refresh fa-spin ms-2 ${loading ? '' : 'opacity-0'}`}/>)
    } else {
        if(!loading) return(<></>);
        return (<i className={`fa fa-refresh fa-spin ms-2`}/>)
    }
}

export const S3ProductImage = (props: any) =>{
    let { image, productId, src, ...propsData} = props;
    if(image){
        if(image.photo_path.includes("https://") || image.photo_path.includes("http://")){
            src = image.photo_path;
        } else {
            src = `${process.env.S3_BASE_URL}/products/images/${image.user_product_id}/${image.photo_path}`;
        }
    } else if(productId){
        src = `${process.env.S3_BASE_URL}/products/images/${productId}/${src}`;
    }
    return(<ProductImage {...propsData} src={src} component={"product"}/>);
}

export const S3UserImage = (props: any) =>{
    let { user, src, ...propsData} = props;
    if(user){
        src = `${process.env.S3_BASE_URL}/users/images/${user.id}/${user.avatar}`;
    }
    return(<UserImage {...propsData} src={src} component={"avatar"}/>);
}

export const S3PlantImage = (props: any) =>{
    let { image, plant_id, src, ...propsData} = props;
    if(image && image.file_path){
        if(image.file_path.includes("https://") || image.file_path.includes("http://")){
            src = image.file_path;
        } else {
            src = `${process.env.S3_BASE_URL}/plants/images/${image.plant_id}/${image.file_path}`;
        }
    } else if(plant_id){
        src = `${process.env.S3_BASE_URL}/plants/images/${plant_id}/${src}`;
    }
    return(<PlantImage {...propsData} src={src} component={"plants"}/>);
}

const ProductImage = (props: any) => {
    function addDefaultSrc(event: any){
        event.target.src = Images.DefaultProduct;
    }
    return(<img {...props} onError={addDefaultSrc}/>);
}

export const PlantImage = (props: any) => {
    function addDefaultSrc(event: any){
        event.target.src = Images.DefaultPlant;
    }
    return(<img {...props} onError={addDefaultSrc}/>);
}

export const AdditiveImage = (props: any) => {
    function addDefaultSrc(event: any){
        event.target.src = Images.DefaultAdditive;
    }
    return(<img {...props} onError={addDefaultSrc}/>);
}

const UserImage = (props: any) => {
    function addDefaultSrc(event: any){
        event.target.src = Images.DefaultAvatar;
    }
    return(<img {...props} onError={addDefaultSrc}/>);
}


export const ImageWithUrl = (props: any) => {
    function addDefaultSrc(event: any){
        event.target.src = Images.NotFoundImage;
    }
    return(<img {...props} onError={addDefaultSrc}/>);
}

interface LoaderProps {
    loading: boolean;
    className?: string;
}

export const Loader = ({loading, className}: LoaderProps) =>{
    if (loading){
        return(
            <div className={`loading-overlay ${className ?? ""}`}>
                <img src={Images.SpinSvg} />
            </div>
        )
    }
    return null;
}


export function Camelize(name: string){
    if(typeof(name) === "string"){
        const names = name.split(" ");
        return(_.map(names,(nameValue)=>{
            return(" " + nameValue).toLowerCase().replace(/[^a-zA-Z0-9]+(.)/g, function(match, chr)
            {
                return chr.toUpperCase();
            });
        }).join(" "));
    }
    return "";
}

export function dataUrlToFile(dataUrl: any, filename: string){
    var arr = dataUrl.split(','),
        mime = arr[0].match(/:(.*?);/)[1],
        bstr = atob(arr[1]),
        n = bstr.length,
        u8arr = new Uint8Array(n);

    while(n--){
        u8arr[n] = bstr.charCodeAt(n);
    }
    return new File([u8arr], filename, {type:mime});
}

export const FilterReplacementListData = (replacementData: SearchReplacementListInterface[]) =>{
    let data = [];
    if(replacementData && replacementData.length > 0){
        _.map(replacementData, ({replacement_id, plantExtractions, productReplacementLog }: SearchReplacementListInterface, index: number) =>{
            let extractionData = {
                plantImage: null, plantName: "N/A", plantForm: "N/A", functionalities: [], extractionId: 0,
                plantParts: "N/A", replacement_id: replacement_id, replacement_log_id: null
            };
            if(productReplacementLog && productReplacementLog.id){
                extractionData = {...extractionData, replacement_log_id: productReplacementLog.id}
            }
            if(plantExtractions){
                const { plant, plantForms, plantParts, functionalities } = plantExtractions;

                if(plant){
                    let plantsImages = plant?.plantsImages;
                    let image = plantsImages && (plantsImages.find((image: UserProductPhotosInterface) => image.default_image) ?? plantsImages[0]);
                    extractionData = {...extractionData, plantName: plant.plant_name, plantImage: image}
                }
                if(plantForms){
                    extractionData = {...extractionData, plantForm: plantForms.name}
                }

                if(functionalities && functionalities.length > 0){
                    let functionalityNames = functionalities.map((f: PlantFunctionalityInterface)=> f.name);
                    extractionData = {...extractionData, functionalities: functionalityNames}
                }

                if(plantParts){
                    extractionData = {...extractionData, plantParts: plantParts.plants_part_name}
                }

                data.push(extractionData);
            }
        });
    }

    return(data);
}