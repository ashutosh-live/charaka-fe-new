import { createSlice, PayloadAction } from "@reduxjs/toolkit";
import { AppDispatch } from "../store";
import { pushAlertMessage } from "./alerts";
import * as IngredientService from '../services/ingredients';
import _ from 'lodash';

export interface IngredientInterface {
    id: number;
    name: string;
    number: string | null;
    max_level: string | null;
    status: number;
    created_at: string;
    created_by: string | null;
    deleted_at: string | null;
    additives_functionalities: any;
    isExistInDB: boolean;
}

interface getIngredientsPayload {
    ingredientsArray: IngredientInterface[];
    plusAddIngredient?: boolean;
}

export interface EditIngredientInterface {
    id: number;
    name: string;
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
        editIngredient: (state, action: PayloadAction<EditIngredientInterface>) => {
            let ingredient = state.ingredients.findIndex(obj => (action.payload.id === obj.id))
            state.ingredients[ingredient].name = action.payload.name;
        },
        removeIngredient: (state, action: PayloadAction<{ id: number }>) => {
            console.log(action.payload, "DELETE")
            state.ingredients = state.ingredients.filter(obj => (action.payload.id !== obj.id));
        }
    },
});

const {
    saveIngredientsData,
    editIngredient,
    removeIngredient
} = ingredientsSlice.actions;

const checkData = (arr: any[], isExistInDB?: boolean) => {
    return _.map(arr, (data: any) => (
        {
            ...data, isExistInDB
        }
    ))
};

export const getIngredients = (ingredientsArray: string[], plusAddIngredient?: boolean, callback?: VoidFunction) => async (dispatch: AppDispatch) => {
    const response = await IngredientService.getIngredients(ingredientsArray);
    if (!response.status) {
        dispatch(pushAlertMessage({ type: 'error', message: response.message }));
    } else {
        dispatch(saveIngredientsData({ ingredientsArray: [...checkData(response.data.SearchedAdditives, true), ...checkData(response.data.NotSearchedAdditives, false)], plusAddIngredient }));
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
        dispatch(editIngredient(updateIngredientsData));
        dispatch(pushAlertMessage({ message: "ingredient.updated", type: "success" }));
        return true;
    }
};

export const deleteIngredients = (ingredientId: number) => async (dispatch: AppDispatch) => {
    const response = await IngredientService.deleteIngredient(ingredientId);
    if (!response.status) {
        dispatch(pushAlertMessage({ type: 'error', message: response.message }));
    } else {
        dispatch(removeIngredient({ id: ingredientId }));
        dispatch(pushAlertMessage({ message: "ingredient.deleted", type: "success" }));
        return true;
    }
}


export default ingredientsSlice.reducer;