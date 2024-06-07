import { API } from './api';
import {
  AddProductImagePayload,
  DeleteProductImagesPayload,
  ProductDefaultImagePayload,
  ProductIdPayload,
  UpdateProductInterface,
  DeleteProductDocumentsPayload,
  AddProductDocumentPayload
} from '../slices';
import { ReturnData, ReturnError, ReturnSuccess } from './index';

export type ProductPayload = {
  page?: number;
  limit?: number;
  isTest?: boolean;
  keyword?: string;
  productCategory?:number | null;
  foodCategory?:number |null;
};

export const createProduct = (bodyParams: FormData) => {
  return API.post('/products/add', bodyParams)
    .then((response) => response.data)
    .then(ReturnData)
    .catch(ReturnError);
};

export const updateProduct = (id: number, params: UpdateProductInterface) => {
  return API.put(`/products/edit/${id}`, params)
    .then((response) => response.data)
    .then(ReturnData)
    .catch(ReturnError);
};

export const getProduct = (id: number) => {
  return API.get(`/products/detail/${id}`)
    .then((response) => {
      return response.data;
    })
    .then(ReturnData)
    .catch(ReturnError);
};

export const getProducts = ({ keyword,productCategory,foodCategory, isTest, page, limit }: ProductPayload) => {
  
  return API.get('/products/list', { keyword,productCategory,foodCategory,isTest, page, limit })
    .then((response) => response.data)
    .then(ReturnData)
    .catch(ReturnError);
};

export const getPopularProducts = ({
  keyword,
  page,
  limit,
}: ProductPayload) => {
  return API.get('/products/popular-products/list', { keyword, page, limit })
    .then((response) => response.data)
    .then(ReturnData)
    .catch(ReturnError);
};

export const getProductCategories = () => {
  return API.get(`/products/categories/list`)
    .then((response) => response.data)
    .then(ReturnData)
    .catch(ReturnError);
};

export const getProductVersion =async ()=> {
  return API.get(`/versionCode/get-version-codes`)
    .then((response)=> response.data)
    .then(ReturnData)
    .catch(ReturnError);
}

export const deleteProduct = async ({ id }: ProductIdPayload) => {
  return API.delete(`/products/delete/${id}`)
    .then((response) => response.data)
    .then(ReturnSuccess)
    .catch(ReturnError);
};

export const deleteProductImage = async (
  payload: DeleteProductImagesPayload
) => {
  return API.delete(`/products/product-images`, payload)
    .then((response) => response.data)
    .then(ReturnSuccess)
    .catch(ReturnError);
};

export const addProductImages = async ({
  id,
  imageParams,
}: AddProductImagePayload) => {
  return API.post(`/products/add-image/${id}`, imageParams)
    .then((response) => response.data)
    .then(ReturnSuccess)
    .catch(ReturnError);
};

export const setProductDefaultImage = async (
  productId: number | string,
  params: ProductDefaultImagePayload
) => {
  return API.put(`/products/update-default-image/${productId}`, params)
    .then((response) => response.data)
    .then(ReturnSuccess)
    .catch(ReturnError);
};

export const addSharedProduct = async (
  id: number,
  encryptedProductId: string,
  emailsArray: string[]
) => {
  return API.post(
    `/products/${id}/share-product/${encryptedProductId}`,
    emailsArray
  )
    .then((response) => response.data)
    .then(ReturnData)
    .catch(ReturnError);
};

export const getSharedProducts = ({ keyword,productCategory,foodCategory, page, limit }: ProductPayload) => {
  return API.get('/products/shared-products/list', { keyword,productCategory,foodCategory, page, limit })
    .then((response) => response.data)
    .then(ReturnData)
    .catch(ReturnError);
};

export const getListEmailsProductAlreadySharedWith = (id: number) => {
  return API.get(`/products/${id}/share-products/already-shared-list`)
    .then((response) => response.data)
    .then(ReturnData)
    .catch(ReturnError);
};

export const RevokeEmailProductAlreadySharedWith = async (
  productId: number,
  userId: number
) => {
  return API.post(
    `/products/${productId}/share-products/revoke-email/${userId}`
  )
    .then((response) => response.data)
    .then(ReturnSuccess)
    .catch(ReturnError);
};

export const SaveProductComment = async (
  productId: number,
  comment: string
) => {
  return API.post(`/products/${productId}/save-comment`, { comment })
    .then((response) => response.data)
    .then(ReturnSuccess)
    .catch(ReturnError);
};

export const GetReplacementLogTags = async (productId: number) => {
  return API.get(`/products/${productId}/replacement-log-tags`)
    .then((response) => response.data)
    .then(ReturnData)
    .catch(ReturnError);
};

export const GetReplacementGroupLogTags = async (productId: number) => {
  return API.get(`/products/${productId}/replacement-log-tags`)
    .then((response) => response.data)
    .then(ReturnData)
    .catch(ReturnError);
};

export const GetProductFormulationLogTags = async (productId: number) => {
  return API.get(`/products/${productId}/replacement-log-tags`)
    .then((response) => response.data)
    .then(ReturnData)
    .catch(ReturnError);
};
export const CreateReplacementGroups = async (
  productId: number,
  groupData: object
) => {
  return API.post(`/products/${productId}/create-replacement-group`, groupData)
    .then((response) => response.data)
    .then(ReturnSuccess)
    .catch(ReturnError);
};

export const AddDuplicateReplacementGroups = async (
  productId: number,
  groupIds: number[]
) => {

  return API.post(`/products/${productId}/create-duplicate-replacement-groups`,{groupIds})
    .then((response) => response.data)
    .then(ReturnData)
    .catch(ReturnError);
};

export const updateReplacementGroup = async (
  productId: number | string,
  groupId: number | string,
  groupData: object
) => {
  return API.put(
    `/products/${productId}/${groupId}/update-replacement-group`,
    groupData
  )
    .then((response) => response.data)
    .then(ReturnSuccess)
    .catch(ReturnError);
};
export const getFoodCategories = () => {
  return API.get(`/products/food-categories/list`)
    .then((response) => response.data)
    .then(ReturnData)
    .catch(ReturnError);
};
export const CreateProductFormulation = async (
  productId: number,
  formulationData: object
) => {
  return API.post(
    `/products/${productId}/create-product-formulation`,
    formulationData
  )
    .then((response) => response.data)
    .then(ReturnData)
    .catch(ReturnError);
};
export const CreateBaseProductFormulation = async (
  productId: number,
  formulationData: object
) => {
  return API.post(
    `/products/${productId}/create-base-product-formulation`,
    formulationData
  )
    .then((response) => response.data)
    .then(ReturnSuccess)
    .catch(ReturnError);
};
export const updateProductFormulation = async (
  productId: number | string,
  formulationId: number | string,
  formulationData: object
) => {
  return API.put(
    `/products/${productId}/${formulationId}/update-product-formulation`,
    formulationData
  )
    .then((response) => response.data)
    .then(ReturnSuccess)
    .catch(ReturnError);
};

export const updateProductFormulationStatus = async (
  productId: number | string,
  formulationId: number | string,
  formulationData: object
) => {
  return API.put(
    `/products/${productId}/${formulationId}/update-product-formulation-status`,
    formulationData
  )
    .then((response) => response.data)
    .then(ReturnSuccess)
    .catch(ReturnError);
};

export const updateBulkProductFormulations = async (
  productId: number | string,
  formulationData: object
) => {
  return API.put(
    `/products/${productId}/update-product-formulations`,
    formulationData
  )
    .then((response) => response.data)
    .then(ReturnSuccess)
    .catch(ReturnError);
};

export const getProductTeamMembers = () => {
  return API.get(`/products/team-members`)
    .then((response) => response.data)
    .then(ReturnData)
    .catch(ReturnError);
};
export const getUsers = () => {
  return API.post(`/users/get-users-list`, {limit: 100, currentStatus: 1})
    .then((response) => response.data)
    .then(ReturnData)
    .catch(ReturnError);
};

export const getProductTeamMembersByProductId = (productId: number) => {
  return API.get(`/products/team-members?product_id=${productId}`)
    .then((response) => response.data)
    .then(ReturnData)
    .catch(ReturnError);
};

export const getProductTeamMembersRoles = () => {
  return API.get(`/products/team-member-roles`)
    .then((response) => response.data)
    .then(ReturnData)
    .catch(ReturnError);
};

export const createTeamMembers = (body: any) => {
  return API.post('/products/add-team-members', body)
    .then((response) => response.data)
    .then(ReturnData)
    .catch(ReturnError);
};

export const createKPI = (body: any) => {
  return API.post('/products/add-product-kpi', body)
    .then((response) => response.data)
    .then(ReturnData)
    .catch(ReturnError);
};

export const createSensoryKPI = (body: any) => {
  return API.post('/products/add-sensory-evaluation', body)
    .then((response) => response.data)
    .then(ReturnData)
    .catch(ReturnError);
};

export const createTrial = (body: any) => {
  return API.post('/products/add-product-sensory-trials', body)
    .then((response) => response.data)
    .then(ReturnData)
    .catch(ReturnError);
};
export const updateTrial = (body: any) => {
  return API.put('/products/edit-product-sensory-trial', body)
    .then((response) => response.data)
    .then(ReturnData)
    .catch(ReturnError);
};
export const updateTeamMember = (body: any) => {
  return API.put('/products/edit-team-member', body)
    .then((response) => response.data)
    .then(ReturnData)
    .catch(ReturnError);
};

export const updateKPI = (body: any) => {
  return API.put('/products/edit-product-kpi', body)
    .then((response) => response.data)
    .then(ReturnData)
    .catch(ReturnError);
};

export const updateSensoryEvaluationKPI = (body: any) => {
  return API.put('/products/edit-sensory-evaluation', body)
    .then((response) => response.data)
    .then(ReturnData)
    .catch(ReturnError);
};
export const deleteTeamMember = (id: number) => {
  return API.delete(`/products/delete-team-member?teamMemberId=${id}`)
    .then((response) => response.data)
    .then(ReturnData)
    .catch(ReturnError);
};

export const deleteSensoryEvaluationKPI = (ids: number[]) => {
  return API.delete('/products/delete-sensory-evaluation', {sensoryIds: ids})
    .then((response) => response.data)
    .then(ReturnData)
    .catch(ReturnError);
};

export const deleteFormulationTrial = (ids: number[]) => {
  return API.delete('/products/delete-formulation-trials', {formulationTrialIds: ids})
    .then((response) => response.data)
    .then(ReturnData)
    .catch(ReturnError);
};

export const getProductKPI = () => {
  return API.get(`/products/kpi-listing`)
    .then((response) => response.data)
    .then(ReturnData)
    .catch(ReturnError);
};


export const getKPIByProductId = (productId: number) => {
  return API.get(`/products/kpi/${productId}`)
    .then((response) => response.data)
    .then(ReturnData)
    .catch(ReturnError);
};

export const getTrialByFormulationId = (formulationId: number) => {
  return API.get(`/products/get-product-sensory-trial/${formulationId}`)
    .then((response) => response.data)
    .then(ReturnData)
    .catch(ReturnError);
};

export const getSensoryEvaluationKPIByProductId = (productId: number) => {
  return API.get(`/products/get-sensory-evaluation/${productId}`)
    .then((response) => response.data)
    .then(ReturnData)
    .catch(ReturnError);
};

export const editDefaultSensoryEvaluationKPIByFoodCategoryId = (payload: Array<any>) => {
  return API.put(`/products/edit-sensory-evaluation-kpi`, payload)
    .then((response) => response.data)
    .then(ReturnData)
    .catch(ReturnError);
};


export const sensoryEvaluationKpi = () => {
  return API.get(`/products/get-sensory-evaluation-kpi`)
    .then((response) => response.data)
    .then(ReturnData)
    .catch(ReturnError);
};


export const deleteProductKPI = (ids: number[]) => {
  return API.delete('/products/delete-product-kpi', {kpisIds: ids})
    .then((response) => response.data)
    .then(ReturnData)
    .catch(ReturnError);
};

export const DeleteProductDocument = async (
  payload: DeleteProductDocumentsPayload
) => {
  return API.delete(`/products/product-documents`, payload)
    .then((response) => response.data)
    .then(ReturnSuccess)
    .catch(ReturnError);
};

export const AddProductDocuments = async ({
  id,
  documentParams,
}: AddProductDocumentPayload) => {
  return API.post(`/products/add-document/${id}`, documentParams)
    .then((response) => response.data)
    .then(ReturnData)
    .catch(ReturnError);
};
