import { API } from './api';

export type AdditivePayload = {
    page?: number;
    limit?: number;
    keyword?: string;
}


const ReturnData = (data) => (data);
const ReturnError = (error) => ({status: false, message: error.message});

export const getAdditiveData = ({ keyword, page, limit }: AdditivePayload) => {
    return API.get('/additives/list-paginate', { keyword, page, limit })
        .then((response) => response.data)
        .then(ReturnData)
        .catch(ReturnError);
}