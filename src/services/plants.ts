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

export const UpdateLabSampleById = async (labSampleID:any) => {
    return API.post('/plants/update-lab-sample-by-sample-ids', labSampleID).then((response) => response.data)
    .then(ReturnData)
    .catch(ReturnError)
  }
  export const getFormList = () => {
    return API.get('/plants/form-list')
        .then((response) => response.data)
        .then(ReturnData)
        .catch(ReturnError);
} 
  