import { API } from "./api";
import { ReturnData, ReturnError } from "./index";
import { SearchReplacementPayloadInterface } from "../slices";

export const GetSearchReplacementData = async (productId: number,bodyParams: SearchReplacementPayloadInterface) => {
    return API.post(`products/${productId}/search-replacements`, bodyParams)
        .then((response) => response.data)
        .then(ReturnData)
        .catch(ReturnError);
};

export const AddReplacementToList = async (productId: number, extractionId: number) => {
    return API.post(`products/${productId}/add-replacement/${extractionId}`)
        .then((response) => response.data)
        .then(ReturnData)
        .catch(ReturnError);
};

export const DeleteReplacementToList = async (productId: number, productReplacementId: number) => {
    return API.delete(`products/${productId}/delete-replacement/${productReplacementId}`)
        .then((response) => response.data)
        .then(ReturnData)
        .catch(ReturnError);
};

export const AddReplacementLog = async (productId: number, productReplacementId: number, formData: FormData) => {
    return API.post(`products/${productId}/replacement-log-add/${productReplacementId}`, formData)
        .then((response) => response.data)
        .then(ReturnData)
        .catch(ReturnError);
};
