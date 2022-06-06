import { EditIngredientInterface } from "../slices";
import { API } from "./api";

export const saveIngredients = (productId: number | string | undefined, bodyParams: FormData) => {
    return API.post(`products/${productId}/add-bulk-product-additives`, bodyParams)
        .then((response) => response.data)
        .then((data) => {
            return data;
        })
        .catch((error) => {
            return {
                status: false,
                message: error.message,
            };
        });
};

export const updateIngredient = (updatedIngredientsData: EditIngredientInterface) => {
    const { productId, id, additive_name } = updatedIngredientsData;
    return API.put(`/products/${productId}/edit-product-additive/${id}`, { additive_name })
        .then((response) => response.data)
        .then((data) => {
            return data;
        })
        .catch((error) => {
            return {
                status: false,
                message: error.message,
            };
        });
};

export const deleteIngredient = (productId: string | undefined | number, ingredientId: number) => {
    return API.delete(`products/${productId}/delete-product-additive/${ingredientId}`)
        .then((response) => response.data)
        .then((data) => {
            return data;
        })
        .catch((error) => {
            return {
                status: false,
                message: error.message,
            };
        });
};