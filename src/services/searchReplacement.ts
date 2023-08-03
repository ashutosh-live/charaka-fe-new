import { API } from './api';
import { ReturnData, ReturnError } from './index';
import { PlantPreparationQueryInterface, SearchReplacementPayloadInterface } from '../slices';

export const GetSearchReplacementData = async (
  productId: number,
  bodyParams: SearchReplacementPayloadInterface
) => {
  return API.post(`products/${productId}/search-replacements`, bodyParams)
    .then((response) => response.data)
    .then(ReturnData)
    .catch(ReturnError);
};

export const GetSearchReplacementTagsData = async (
  productId: number,
  bodyParams: SearchReplacementPayloadInterface
) => {
  return API.post(`products/${productId}/search-replacements-with-tags`, bodyParams)
    .then((response) => response.data)
    .then(ReturnData)
    .catch(ReturnError);
};

export const GetPlantPreparationReplacementData= async (
  productId: number,
  queryParams: PlantPreparationQueryInterface
) => {
  return API.get(`products/${productId}/search-plant-preparation-replacement?keyword=${queryParams.keyword}`)
    .then((response) => response.data)
    .then(ReturnData)
    .catch(ReturnError);
};

export const GetSuggestedSearchReplacementData = async (
  productId: number,
  bodyParams: SearchReplacementPayloadInterface
) => {
  return API.post(
    `products/${productId}/search-plant-replacement-suggestion`,
    bodyParams
  )
    .then((response) => response.data)
    .then(ReturnData)
    .catch(ReturnError);
};

export const AddReplacementToList = async (
  productId: number,
  extractionId: number
) => {
  return API.post(`products/${productId}/add-replacement/${extractionId}`)
    .then((response) => response.data)
    .then(ReturnData)
    .catch(ReturnError);
};

export const DeleteReplacementToList = async (
  productId: number,
  productReplacementId: number
) => {
  return API.delete(
    `products/${productId}/delete-replacement/${productReplacementId}`
  )
    .then((response) => response.data)
    .then(ReturnData)
    .catch(ReturnError);
};

export const AddReplacementLog = async (
  productId: number,
  productReplacementId: number,
  formData: FormData
) => {
  return API.post(
    `products/${productId}/replacement-log-add/${productReplacementId}`,
    formData
  )
    .then((response) => response.data)
    .then(ReturnData)
    .catch(ReturnError);
};

export const UpdateReplacementLog = async (
  productId: number,
  productReplacementId: number,
  logId: number,
  formData: FormData
) => {
  return API.put(
    `products/${productId}/${productReplacementId}/replacement-log-edit/${logId}`,
    formData
  )
    .then((response) => response.data)
    .then(ReturnData)
    .catch(ReturnError);
};

export const GetReplacementLog = async (
  productId: number,
  productReplacementId: number,
  logId: number
) => {
  return API.get(
    `products/${productId}/${productReplacementId}/replacement-log-details/${logId}`
  )
    .then((response) => response.data)
    .then(ReturnData)
    .catch(ReturnError);
};

export const GetReplacementDetail = async (
  productId: number,
  productReplacementId: number
) => {
  return API.get(
    `products/${productId}/replacement-details/${productReplacementId}`
  )
    .then((response) => response.data)
    .then(ReturnData)
    .catch(ReturnError);
};
export const GetReplacementGroupsList = async (productId: number) => {
  return API.get(`products/${productId}/get-replacement-groups`)
    .then((response) => response.data)
    .then(ReturnData)
    .catch(ReturnError);
};
export const DeleteReplacementGroup = async (
  productId: number,
  groupId: number
) => {
  return API.delete(`products/${productId}/delete-replacement-group/${groupId}`)
    .then((response) => response.data)
    .then(ReturnData)
    .catch(ReturnError);
};
export const AddReplacementGroupLog = async (
  productId: number,
  productReplacementGroupId: number,
  formData: FormData
) => {
  return API.post(
    `products/${productId}/replacement-group-log-add/${productReplacementGroupId}`,
    formData
  )
    .then((response) => response.data)
    .then(ReturnData)
    .catch(ReturnError);
};

export const AddDuplicateProductFormulation = async (
  productId: number,
  formulationIds: number[],
) => {
  return API.post(
    `products/${productId}/create-duplicate-product-formulation`,
    {formulationIds}
  )
    .then((response) => response.data)
    .then(ReturnData)
    .catch(ReturnError);
};


export const UpdateReplacementGroupLog = async (
  productId: number,
  productReplacementGroupId: number,
  logId: number,
  formData: FormData
) => {
  return API.put(
    `products/${productId}/${productReplacementGroupId}/replacement-group-log-edit/${logId}`,
    formData
  )
    .then((response) => response.data)
    .then(ReturnData)
    .catch(ReturnError);
};

export const GetReplacementGroupLog = async (
  productId: number,
  productReplacementGroupId: number
) => {
  return API.get(
    `products/${productId}/${productReplacementGroupId}/replacement-group-log-details`
  )
    .then((response) => response.data)
    .then(ReturnData)
    .catch(ReturnError);
};
export const GetProductFormulations = async (productId: number,formulationResult?:number |null,tags?:string|null) => {
  const filterData = `${(formulationResult !== null && tags) ? `?formulation_result=${formulationResult}&tags=${tags}` : (formulationResult === null && tags) ? `?tags=${tags}` :(formulationResult ==undefined && !tags)?'': (formulationResult !== null && !tags) ? `?formulation_result=${formulationResult}` : ''}`
  return API.get(`products/${productId}/get-product-formulation${filterData}`)
    .then((response) => response.data)
    .then(ReturnData)
    .catch(ReturnError);
};
export const DeleteProductFormulations = async (
  productId: number,
  formulationId: number
) => {
  return API.delete(
    `products/${productId}/delete-product-formulation/${formulationId}`
  )
    .then((response) => response.data)
    .then(ReturnData)
    .catch(ReturnError);
};

export const AddProductFormulationLog = async (
  productId: number,
  productReplacementGroupId: number,
  formData: FormData
) => {
  return API.post(
    `products/${productId}/product-formulation-log-add/${productReplacementGroupId}`,
    formData
  )
    .then((response) => response.data)
    .then(ReturnData)
    .catch(ReturnError);
};

export const UpdateProductFormulationLog = async (
  productId: number,
  productReplacementGroupId: number,
  logId: number,
  formData: FormData
) => {
  return API.put(
    `products/${productId}/${productReplacementGroupId}/product-formulation-log-edit/${logId}`,
    formData
  )
    .then((response) => response.data)
    .then(ReturnData)
    .catch(ReturnError);
};

export const GetProductFormulationLog = async (
  productId: number,
  productReplacementGroupId: number
) => {
  return API.get(
    `products/${productId}/${productReplacementGroupId}/product-formulation-log-details`
  )
    .then((response) => response.data)
    .then(ReturnData)
    .catch(ReturnError);
};

export const GetProductFormulationById = async (
  id: number
) => {
  return API.get(
    `products/get-product-formulation-by-id/${id}`
  )
    .then((response) => response.data)
    .then(ReturnData)
    .catch(ReturnError);
};
export const productWorkflowstatus = async (
  productId:number,
  productFormulationId:number,
  data:any
) => {
 
  return API.put(
    `/products/${productId}/product-formulation-workflow-status-add/${productFormulationId}`,
    data
  )
    .then((response) => response.data)
    .then(ReturnData)
    .catch(ReturnError);
};
export const deleteProductFormulationKPI = async (
  productId:number,
  formulationId:number,
  formulationKpiId:number,
) => {
 
  return API.delete(
    `/products/${productId}/delete-product-formulation/${formulationId}/kpi/${formulationKpiId}`)
    .then((response) => response.data)
    .then(ReturnData)
    .catch(ReturnError);
};