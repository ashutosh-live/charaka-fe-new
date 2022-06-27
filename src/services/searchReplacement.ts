import { API } from "./api";
import { ReturnData, ReturnError } from "./index";
import { SearchReplacementPayloadInterface } from "../slices";

export const GetSearchReplacementData = async (bodyParams: SearchReplacementPayloadInterface) => {
    return API.post(`products/search-replacements`, bodyParams)
        .then((response) => response.data)
        .then(ReturnData)
        .catch(ReturnError);
};