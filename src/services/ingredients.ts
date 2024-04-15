import { EditIngredientInterface ,LinkIngredientInterface,LinkAdditiveIngredientInterface} from '../slices';
import { API } from './api';
import { ReturnData, ReturnError } from './index';


export const saveIngredients = (productId: number, bodyParams: FormData) => {
  return API.post(
    `products/${productId}/add-bulk-product-additives`,
    bodyParams
  )
    .then((response) => response.data)
    .then(ReturnData)
    .catch(ReturnError);
};

export const updateIngredient = (
  updatedIngredientsData: EditIngredientInterface
) => {
  const { productId, id, additive_name } = updatedIngredientsData;
  return API.put(`/products/${productId}/edit-product-additive/${id}`, {
    additive_name,
  })
    .then((response) => response.data)
    .then(ReturnData)
    .catch(ReturnError);
};
export const linkProductIngredient = (
  updatedIngredientsData: LinkIngredientInterface
) => {
  const { productId, additive_name, productAdditiveId ,plant_extraction_id ,isPlantLinked, functionality_id} = updatedIngredientsData;
  return API.put(`/products/${productId}/link-product-ingredient/${productAdditiveId}`, {
    additive_name,
    plant_extraction_id,
    isPlantLinked,
    ...(functionality_id ? {
      functionality_id: functionality_id,
    } : {})
  })
    .then((response) => response.data)
    .then(ReturnData)
    .catch(ReturnError);
};

export const linkProductIngredientWithAdditve = (
  updatedIngredientsData: LinkAdditiveIngredientInterface
) => {
  const { productId, additive_name, additive_id , productAdditiveId} = updatedIngredientsData;
  return API.put(`/products/${productId}/link-product-ingredient-Additive/${productAdditiveId}`, {
    additive_name,
    additive_id,
    productAdditiveId
  })
    .then((response) => response.data)
    .then(ReturnData)
    .catch(ReturnError);
};
export const deleteIngredient = (productId: number, ingredientId: number) => {
  return API.delete(
    `products/${productId}/delete-product-additive/${ingredientId}`
  )
    .then((response) => response.data)
    .then(ReturnData)
    .catch(ReturnError);
};

export const saveFeedback = (data:any) => {
   return API.post(`/products/add-feedback`,data).then((response)=> response.data)
   .then(ReturnData)
   .catch(ReturnError);
};