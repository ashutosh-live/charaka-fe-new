import { API } from './api';
import { ReturnData, ReturnError } from './index';
import { AddDualTrianglTest, PlantPreparationQueryInterface, SearchReplacementPayloadInterface, getProductFormulationFilter, AdditiveQueryInterface } from '../slices';


const generateQueryParams = (params: getProductFormulationFilter) => {
  const queryParams = [];

  if (params.start_date && params.end_date) {
    queryParams.push(`start_date=${params.start_date}&end_date=${params.end_date}`);
  }

  if (params.formulation_name) {
    queryParams.push(`formulation_name=${params.formulation_name}`);
  }
  if (params.workflow_status) {
    queryParams.push(`workflow_status=${params.workflow_status}`);
  }

  if (params.tags) {
    queryParams.push(`tags=${params.tags}`);
  }

  if ([0, 1].includes(params.formulation_result as number)) {
    queryParams.push(`formulation_result=${params.formulation_result}`);
  }
  if (params.kpiName && [0, 1].includes(params.kpiResult as number)) {
    queryParams.push(`kpi_name=${params.kpiName}&kpi_result=${params.kpiResult}`);
  }
  if (params.sortOrder && params.sortKey) {
    queryParams.push(`sortOrder=${params.sortOrder}&sortKey=${params.sortKey}`);
  }
  return queryParams.join('&');
};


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

export const GetPlantPreparationReplacementData = async (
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
    { formulationIds }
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


export const GetProductFormulations = async (productId: number, filters?: getProductFormulationFilter) => {
  const queryParams = filters && Object.keys(filters) ? generateQueryParams(filters) : '';
  const filterData = queryParams ? `?${queryParams}` : '';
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
  productId: number,
  productFormulationId: number,
  data: any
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
  productId: number,
  formulationId: number,
  formulationKpiId: number,
) => {

  return API.delete(
    `/products/${productId}/delete-product-formulation/${formulationId}/kpi/${formulationKpiId}`)
    .then((response) => response.data)
    .then(ReturnData)
    .catch(ReturnError);
};
export const SingleFormulation = async (
  productId: number,
  formulationIds: number[],
  parameters:string[]
) => {
  return API.post(
    `products/${productId}/single-formulation`,
    {formulationIds,parameters}
  )
    .then((response) => response.data)
    .then(ReturnData)
    .catch(ReturnError);
};
export const ComparedFormulation = async (
  productId: number,
  formulationIds: number[],
  parameters:string[]
) => {
  return API.post(
    `products/${productId}/compare-formulation`,
    {formulationIds,parameters}
  )
    .then((response) => response.data)
    .then(ReturnData)
    .catch(ReturnError);
};


export const SaveComparedFormulations = async (
  productId: number,
  formulationIds: number[],
  comparedFormulations:string[],
  comparisonName:string
) => {
  return API.post(
    `products/${productId}/save-compared-formulation`,
    {formulationIds,comparedFormulations,comparisonName}
  ).then((response) => response.data)
  .then(ReturnData)
  .catch(ReturnError);
  
  }
  
export const searchPlantPreparationByKeyword = async (
  productId: number,
  queryParams: PlantPreparationQueryInterface
) => {
  return API.get(`products/${productId}/search-plant-preparation?keyword=${queryParams.keyword}`)
    .then((response) => response.data)
    .then(ReturnData)
    .catch(ReturnError);
};
export const searchAdditveByKeyword = async ( data: AdditiveQueryInterface) => {
  return API.post(`additives/get-additive-list`,data)
    .then((response) => response.data)
    .then(ReturnData)
    .catch(ReturnError);
};
export const GetProductFormulationActivityLogs = async (
  productId: number,
  formulationId:number
) => {
  return API.get(
    `products/${productId}/product-formulation-activity-log/${formulationId}`
  )
    .then((response) => response.data)
    .then(ReturnData)
    .catch(ReturnError);
};

export const AddDualTrailLogTest = async(productId: number,productFormulationId:number, bodyParams: AddDualTrianglTest) => {
  return API.post(
    `/products/${productFormulationId}/save-formulation-test`,
    bodyParams
  )
    .then((response) => response.data)
    .then(ReturnData)
    .catch(ReturnError);
};

export const GetDualTriangleLogTest = async(productId: number,productFormulationId:number) => {
  return API.get(`/products/${productFormulationId}/test-list`)
    .then((response) => response.data)
    .then(ReturnData)
    .catch(ReturnError);
};

export const getDualTriangleDataByid = async(productFormulationId:number,testId:number) => {
  return API.get(`/products/${productFormulationId}/test/${testId}`)
    .then((response) => response.data)
    .then(ReturnData)
    .catch(ReturnError);
};

export const getDuoTrioTestReportDataByTestId = async(productFormulationId:number, testId:number) => {
  return API.get(`/products/${productFormulationId}/test/${testId}/duo-trio-report`)
    .then((response) => response.data)
    .then(ReturnData)
    .catch(ReturnError);
};
export const getHedonicTestReportDataByTestId = async(productFormulationId:number, testId:number) => {
  return API.get(`/products/${productFormulationId}/test/${testId}/hedonic-report`)
    .then((response) => response.data)
    .then(ReturnData)
    .catch(ReturnError);
};

export const getTriangleTestReportDataByTestId = async(productFormulationId:number, testId:number) => {
  return API.get(`/products/${productFormulationId}/test/${testId}/triangle-report`)
    .then((response) => response.data)
    .then(ReturnData)
    .catch(ReturnError);
};

export const getFormulationLogFormData = async(productFormulationId:number,testId:number) => {
  return API.get(`/products/test-Result/${testId}`)
    .then((response) => response.data)
    .then(ReturnData)
    .catch(ReturnError);
};

export const SaveFormulationLogsTest = async (
  testId:number,
  formulationId: number,
  data:any
) => {
  return API.post(
    `/products/${formulationId}/${testId}/save-formulation-test-result`,
    data
  ).then((response) => response.data)
  .then(ReturnData)
  .catch(ReturnError);
  
  }