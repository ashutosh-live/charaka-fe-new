import { createSlice, PayloadAction } from "@reduxjs/toolkit";
import { AppDispatch } from "../store";
import { pushAlertMessage } from "./alerts";
import * as IngredientService from '../services/ingredients';
import _ from 'lodash';

export interface AdditiveInterface {
    id: number,
    name: string;
    number: null | string;
    max_level: null | string;
    status: 1,
    created_at: null | string;
    created_by: null | string;
    updated_at: null | string;
    updated_by: null | string;
}

export interface IngredientFunctionalityInterface {
    id: 11;
    name: string;
    description:  null | string;
    status: number,
    created_at:  null | string;
    created_by:  null | string;
    updated_at: null | string;
    updated_by: null | string;
}

export interface IngredientInterface {
    id: number;
    user_product_id: number;
    additive_name: string;
    additive_id: number | null;
    created_at: string | null;
    updated_at: string | null;
    deleted_at: null | string;
    isExistInDB: boolean;
    functionalities: IngredientFunctionalityInterface[];
    additive: AdditiveInterface | null;
}

// export interface IngredientInterface1 {

//     "additive": {
// },
//     "functionalities": [
//     {
//         "id": 11,
//         "name": "Preservative",
//         "description": null,
//         "status": 1,
//         "created_at": "2022-05-26T07:53:08.000Z",
//         "created_by": null,
//         "updated_at": "2022-05-26T07:53:09.000Z",
//         "updated_by": null,
//     }
//
//     "additives_functionalities": {
//         "id": 4,
//         "additive_id": 3807,
//         "functionality_id": 11,
//         "additive_sub_part": null,
//         "status": 1,
//         "created_at": "2022-05-26T07:48:28.000Z",
//         "created_by": null,
//         "updated_at": "2022-05-26T07:48:29.000Z",
//         "updated_by": null
//     }
//
//     ],
//     "isExistInDB": true
// }

interface getIngredientsPayload {
    ingredientsArray: IngredientInterface[];
    plusAddIngredient?: boolean;
}

interface updateIngredient {
    id: number;
    ingredient: IngredientInterface;
}

export interface EditIngredientInterface {
    productId: number | string | undefined;
    id: number; 
    additive_name: string;
}

interface IngredientState {
    ingredients: IngredientInterface[];
}

// Define the initial state using that type
const initialState: IngredientState = {
    ingredients: [] as IngredientInterface[]
}

export const ingredientsSlice = createSlice({
    name: 'ingredients',
    initialState,
    reducers: {
        saveIngredientsData: (state, action: PayloadAction<getIngredientsPayload>) => {
            if (!action.payload.plusAddIngredient) {
                state.ingredients = action.payload.ingredientsArray;
            } else {
                const { ingredientsArray } = action.payload;
                const existingIngredientsId = state.ingredients.map((obj) => obj.id);
                const filteredIngredients = ingredientsArray.filter((obj) => !existingIngredientsId.includes(obj.id));
                state.ingredients = [...state.ingredients, ...filteredIngredients];
            }
        },
        editIngredient: (state, action: PayloadAction<updateIngredient>) => {
            const { id, ingredient } = action.payload;
            state.ingredients = state.ingredients.map(obj => (id === obj.id ? ingredient : obj));
        },
        removeIngredient: (state, action: PayloadAction<{ id: number }>) => {
            state.ingredients = state.ingredients.filter(obj => (action.payload.id !== obj.id));
        }
    },
});

const {
    saveIngredientsData,
    editIngredient,
    removeIngredient
} = ingredientsSlice.actions;


const convertToIngredientArray = (data: any) =>{
    return [...checkData(data.NotSearchedProductAdditives, false), ...checkData(data.SearchedProductAdditives, true)];
}

const checkData = (arr: any[], isExistInDB?: boolean) => {
    return _.map(arr, (data: any) => (
        {
            ...data, isExistInDB
        }
    ))
};

export const getIngredients = (productId: number | string | undefined, ingredientsArray: string[], plusAddIngredient?: boolean, callback?: VoidFunction) => async (dispatch: AppDispatch) => {
    const response = await IngredientService.getIngredients(productId, ingredientsArray);
    if (!response.status) {
        dispatch(pushAlertMessage({ type: 'error', message: response.message }));
    } else {
        const ingredientData = convertToIngredientArray(response.data);
        dispatch(saveIngredientsData({ ingredientsArray: ingredientData, plusAddIngredient }));
        if(plusAddIngredient){
            dispatch(pushAlertMessage({ message: "ingredient.added", type: "success" }));
        } else {
            dispatch(pushAlertMessage({ message: "ingredient.listed", type: "success" }));
        }
        callback && callback();
        return true;
    }
};

export const updateIngredients = (updateIngredientsData: EditIngredientInterface) => async (dispatch: AppDispatch) => {
    const response = await IngredientService.updateIngredient(updateIngredientsData);
    if (!response.status) {
        dispatch(pushAlertMessage({ type: 'error', message: response.message }));
    } else {
        const { id } = updateIngredientsData;
        const ingredientData = convertToIngredientArray(response.data);
        dispatch(editIngredient({id: id, ingredient: (ingredientData && ingredientData[0])}));
        dispatch(pushAlertMessage({ message: "ingredient.updated", type: "success" }));
        return true;
    }
};

export const deleteIngredients = (productId: string | undefined | number, ingredientId: number) => async (dispatch: AppDispatch) => {
    const response = await IngredientService.deleteIngredient(productId,ingredientId);
    if (!response.status) {
        dispatch(pushAlertMessage({ type: 'error', message: response.message }));
    } else {
        dispatch(removeIngredient({ id: ingredientId }));
        dispatch(pushAlertMessage({ message: "ingredient.deleted", type: "success" }));
        return true;
    }
}

export default ingredientsSlice.reducer;