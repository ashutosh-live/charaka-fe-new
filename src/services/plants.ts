import { API } from './api';
import { ReturnData, ReturnError } from "./index";

export type PlantPayload = {
    page?: number;
    limit?: number;
    keyword?: string;
}


export const getPlantData = ({ keyword, page, limit }: PlantPayload) => {
    return API.get('/plants/list-paginate', { keyword, page, limit })
        .then((response) => response.data)
        .then(ReturnData)
        .catch(ReturnError);
}