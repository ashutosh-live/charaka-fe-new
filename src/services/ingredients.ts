import { EditIngredientInterface } from "../slices";
import { API } from "./api";

export const getIngredients = (ingredientsArray: string[]) => {
    return API.post('/additives/search-bulk', ingredientsArray)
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
    const { id, name } = updatedIngredientsData;
    return API.put(`/additives/update/${id}`, { name })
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

export const deleteIngredient = (ingredientId: number) => {
    return API.delete(`/additives/delete/${ingredientId}`)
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