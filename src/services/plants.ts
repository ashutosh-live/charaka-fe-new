import { API } from './api';

export type PlantPayload = {
    page?: number;
    limit?: number;
    keyword?: string;
}


const ReturnData = (data) => (data);
const ReturnError = (error) => ({status: false, message: error.message});

export const getPlantData = ({ keyword, page, limit }: PlantPayload) => {
    return API.get('/plants/list-paginate', { keyword, page, limit })
        .then((response) => response.data)
        .then(ReturnData)
        .catch(ReturnError);
}