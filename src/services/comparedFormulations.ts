
import { API } from './api';
import { ReturnData, ReturnError } from './index';


export const getComparedFormulations = async (productId: number) => {
    return API.get(`/products/${productId}/compared-formulation-list`)
      .then((response) => response.data)
      .then(ReturnData)
      .catch(ReturnError);
  };

  export const deleteComparedFormulation = async (productId: number, comparedFormulationIds: number[]) => {
    return API.delete(`/products/${productId}/compared-formulation-delete`, { comparedFormulationIds })
      .then((response) => response.data)
      .then(ReturnData)
      .catch(ReturnError);
  };