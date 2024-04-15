import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import { AppDispatch } from '../store';
import { pushAlertMessage } from './alerts';
import * as IngredientService from '../services/ingredients';
import _ from 'lodash';
import { AdditiveInterface } from '.';

export interface IngredientFunctionalityInterface {
  id: 11;
  name: string;
  description: null | string;
  status: number;
  created_at: null | string;
  created_by: null | string;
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

interface getIngredientsPayload {
  ingredientsArray: IngredientInterface[];
  plusAddIngredient?: boolean;
}

interface updateIngredient {
  id: number;
  ingredient: IngredientInterface;
}

export interface EditIngredientInterface {
  productId: number;
  id: number;
  additive_name: string;
}
export interface LinkIngredientInterface {
  productId: number;
  additive_name: string;
  plant_extraction_id?:number;
  isPlantLinked?:number;
  productAdditiveId?:number;
  functionality_id?: number;
}
export interface LinkAdditiveIngredientInterface {
  productId: number;
  additive_name: string;
  additive_id?:number;
  productAdditiveId?:number;
}
interface IngredientState {
  ingredients: IngredientInterface[];
}

// Define the initial state using that type
const initialState: IngredientState = {
  ingredients: [] as IngredientInterface[],
};

export const ingredientsSlice = createSlice({
  name: 'ingredients',
  initialState,
  reducers: {
    saveIngredientsData: (
      state,
      action: PayloadAction<getIngredientsPayload>
    ) => {
      if (!action.payload.plusAddIngredient) {
        const { ingredientsArray } = action.payload;
        state.ingredients = _.uniqBy(ingredientsArray ?? [], 'id');
      } else {
        const { ingredientsArray } = action.payload;
        const existingIngredientsId = state.ingredients.map((obj) => obj.id);
        const filteredIngredients = ingredientsArray.filter(
          (obj) => !existingIngredientsId.includes(obj.id)
        );
        state.ingredients = _.uniqBy(
          [...state.ingredients, ...filteredIngredients],
          'id'
        );
      }
    },
    editIngredient: (state, action: PayloadAction<updateIngredient>) => {
      const { id, ingredient } = action.payload;
      state.ingredients = state.ingredients.map((obj) =>
        id === obj.id ? ingredient : obj
      );
    },
    removeIngredient: (state, action: PayloadAction<{ id: number }>) => {
      state.ingredients = state.ingredients.filter(
        (obj) => action.payload.id !== obj.id
      );
    },
  },
});

const { saveIngredientsData, editIngredient, removeIngredient } =
  ingredientsSlice.actions;

export const SaveProductIngredientData =
  (ingredients: IngredientInterface[] | null) =>
  async (dispatch: AppDispatch) => {
    if (ingredients) {
      dispatch(
        saveIngredientsData({ ingredientsArray: checkData(ingredients) })
      );
    }
  };

const convertToIngredientArray = (data: any) => {
  return [
    ...checkData(data.NotSearchedProductAdditives),
    ...checkData(data.SearchedProductAdditives),
  ];
};

const checkData = (arr: any[]) => {
  return _.map(arr, (data: any) => ({
    ...data,
    isExistInDB: !!data.additive_id,
  })).filter((data) => data.status != 0);
};

export const saveIngredients =
  (
    productId: number,
    bodyParams: FormData,
    plusAddIngredient?: boolean,
    callback?: (response: IngredientInterface[]) => void
  ) =>
  async (dispatch: AppDispatch) => {
    const response = await IngredientService.saveIngredients(
      productId,
      bodyParams
    );
    if (!response.status) {
      dispatch(pushAlertMessage({ type: 'error', message: response.message }));
    } else {
      const ingredientData = convertToIngredientArray(response.data);
      await dispatch(
        saveIngredientsData({
          ingredientsArray: ingredientData,
          plusAddIngredient,
        })
      );
      callback && callback(ingredientData);
      return true;
    }
  };


  export const saveFeedback =
  (
    data:any
  ) =>
  async (dispatch: AppDispatch) => {
    const response = await IngredientService.saveFeedback(
     data,
    );
    if (!response.status){
      dispatch(pushAlertMessage({type: 'error', message: response.message}));
    }else{
      dispatch(
        pushAlertMessage({ message: response && response.message , type: 'success' })
      );
      return true
    }
  };


export const updateIngredients =
  (updateIngredientsData: EditIngredientInterface) =>
  async (dispatch: AppDispatch) => {
    const response = await IngredientService.updateIngredient(
      updateIngredientsData
    );
    if (!response.status) {
      dispatch(pushAlertMessage({ type: 'error', message: response.message }));
    } else {
      const { id } = updateIngredientsData;
      const ingredientData = convertToIngredientArray(response.data);
      dispatch(
        editIngredient({
          id: id,
          ingredient: ingredientData && ingredientData[0],
        })
      );
      dispatch(
        pushAlertMessage({ message: 'ingredient.updated', type: 'success' })
      );
      return true;
    }
  };
  export const linkProductIngredient =
  (updateIngredientsData: LinkIngredientInterface) =>
  async (dispatch: AppDispatch) => {
    const response = await IngredientService.linkProductIngredient(
      updateIngredientsData
    );
    if (!response.status) {
      dispatch(pushAlertMessage({ type: 'error', message: response.message }));
    } else {
       const { isPlantLinked }=updateIngredientsData;
       if(isPlantLinked === 0)
       {
        dispatch(
          pushAlertMessage({ message: 'ingredient.update', type: 'success' })
        );
       }else{
        dispatch(
          pushAlertMessage({ message: 'linkplantpreparation.updated', type: 'success' })
        );
       }
   
      return true;
    }
  };
  export const linkProductIngredientWithAdditive =
  (updateIngredientsData: LinkAdditiveIngredientInterface) =>
  async (dispatch: AppDispatch) => {
    const response = await IngredientService.linkProductIngredientWithAdditve(
      updateIngredientsData
    );
    if (!response.status) {
      dispatch(pushAlertMessage({ type: 'error', message: response.message }));
    } else {
       dispatch(
          pushAlertMessage({ message: 'ingredient.update', type: 'success' })
        );            
      return true;
    }
  };  
export const deleteIngredients =
  (productId: number, ingredientId: number) =>
  async (dispatch: AppDispatch) => {
    const response = await IngredientService.deleteIngredient(
      productId,
      ingredientId
    );
    if (!response.status) {
      dispatch(pushAlertMessage({ type: 'error', message: response.message }));
    } else {
      dispatch(removeIngredient({ id: ingredientId }));
      dispatch(
        pushAlertMessage({ message: 'ingredient.deleted', type: 'success' })
      );
      return true;
    }
  };

export default ingredientsSlice.reducer;
