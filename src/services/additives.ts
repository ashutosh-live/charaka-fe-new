import { API } from './api';
import { ReturnData, ReturnError } from "./index";

export type AdditivePayload = {
    page?: number;
    limit?: number;
    keyword?: string;
}

export const getAdditiveData = ({ keyword, page, limit }: AdditivePayload) => {
    return API.get('/additives/list-paginate', { keyword, page, limit })
        .then((response) => response.data)
        .then(ReturnData)
        .catch(ReturnError);
}