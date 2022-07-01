import {createSlice, PayloadAction} from "@reduxjs/toolkit";
import * as SearchReplacementService from '../services/searchReplacement';
import {AppDispatch} from "../store";
import {pushAlertMessage} from "./alerts";

export interface SearchReplacementPayloadInterface {
    additivesId: number[];
}

export interface PlantReplacementInterface {
    plantExtractions: PlantExtractionsInterface;
    plantFunctionalities: PlantFunctionalityInterface[];
}

interface ReplacementExtractionCommonInterface {
    id: number;
    plant_id: number;
    plant_part_id: number;
    form_id: number;
    preparation: string;
    status: number;
    plant: PlantDetailInterface;
    plantParts: PlantPartInterface;
    plantForms: PlantFormsInterface;
    productAdditiveReplacements: ProductAdditiveReplacementInterface;
}

interface ReplacementExtractionsInterface extends ReplacementExtractionCommonInterface {
    Functionalities: PlantFunctionalityInterface[];
}

export interface PlantFunctionalityInterface {
    id: number;
    name: string,
    description: null | string;
    status: number
}


export interface ProductAdditiveReplacementInterface {
    id: number;
    user_product_id: number;
    plant_extraction_id: number;
    status: number;
}

interface PlantExtractionsInterface extends ReplacementExtractionCommonInterface {
    plantAyurvedas: any;
    plantNutrionalProperties: PlantNutrionalPropertyInterface;
    plantPhysicochemicalProperties: PlantPhysicochemicalPropertyInterface;
    plantOrganolepticSensoryProperties: PlantOrganolepticSensoryPropertyInterface;
}

interface PlantDetailInterface {
    plant_id: number;
    plant_name: string;
    plantImages: PlantImageInterface[];
}

export interface PlantImageInterface {
    id: number;
    plant_id: number;
    status: number;
    created_by: number | null;
    default: number
    created_at: string;
    file_name: string;
    file_path: string;
    updated_at: string;
    updated_by: null | number;
}

interface PlantPartInterface {
    plants_part_name: string;
}

interface PlantFormsInterface {
    id: number;
    name: string;
    status: number;
}

interface PlantNutrionalPropertyInterface {
    calories: string;
    proteins: string;
    net_carbohydrates: string;
    free_sugars: string;
    sodium: string;
    total_fats: string;
    saturated_fats: string;
    mono_insaturated_fats: string;
    poly_insaturated_fats: string;
    trans_fats: string;
    cholesterol: string;
    total_fiber: string;
    soluble_fiber: string;
    insoluble_fiber: string;
    vitamins: string;
    minerals: string;
}

interface PlantPhysicochemicalPropertyInterface {
    melting_freezing_point: string;
    boiling_point: string;
    pka: string;
    ph_maximum_concentration: string;
    ec: string;
    moisture: string;
    coefficent_of_expansion: string;
    porosity: string;
    density: string;
    flammability: string;
    thermal_stability: string;
    viscosity: string;
    gelification_emulsification: string;
    crystallization: string;
    adhesive_strength: string;
    cohesive_strength: string;
    leavening_power: string;
    mic_mlc_microbial: string;
    oxidation: string;
    compressive_strength: string;
    tensile_strength: string;
    shear_resistance: string;
    impact: string;
    others: string;
}

interface PlantOrganolepticSensoryPropertyInterface {
    form_shape_size: string;
    taste_purge_trap: string;
    juiciness: string;
    greasiness: string;
    texture: string;
    hardness: string;
    plasticity: string;
    elasticity: string;
    smell: string;
    sound: string;
    color_appearance: string;
}


interface PlantFunctionalityInterface {
    functionality_id: number,
    Functionalities: Functionalities[],
}

interface Functionalities {
    plant_functionality: string;
}

interface SearchReplacementPayloadAction {
    rows: PlantReplacementInterface[],
    count: number
}

interface Functionalities {
    plant_functionality: string;
}

interface searchReplacementStateInterface {
    searchReplacements: SearchReplacementPayloadAction,
    searchReplacementList: SearchReplacementListInterface[];
    replacementLogData: ReplacementLogInterface | null;
}

export interface SearchReplacementListInterface {
    replacement_id: number;
    plantExtractions: ReplacementExtractionsInterface;
    productReplacementLog?: ProductReplacementLogInterface;
}

export interface ProductReplacementLogsFileInterface {
    id: number;
    user_product_replacement_log_id: number;
    file: string;
    status: number;
    created_at: string;
    updated_at: string;
}

export interface  ProductReplacementLogsTagInterface {
    id: number;
    user_product_replacement_log_id: number;
    tag: string;
    status: number;
    created_at: string;
    updated_at: string;
}

export interface ProductReplacementLogInterface {
    id: number;
    user_product_id: number;
    user_product_additive_replacement_id: number;
    comment: string;
    status: number;
    created_at: string;
    updated_at: string;
}

export interface ReplacementLogInterface extends ProductReplacementLogInterface {
    productReplacementLogsFiles: ProductReplacementLogsFileInterface[];
    productReplacementLogsTags: ProductReplacementLogsTagInterface[];
}

const initialState: searchReplacementStateInterface = {
    searchReplacements: {
        rows: [],
        count: 0
    },
    replacementLogData: null,
    searchReplacementList: []
}


export const searchReplacementSlice = createSlice({
    name: 'searchReplacement',
    initialState,
    reducers: {
        setReplacementData: (state, action: PayloadAction<Partial<SearchReplacementPayloadAction>>) => {
            state.searchReplacements =  {count: action.payload.count || 0,rows: action.payload.rows || [] }
        },
        setReplacementLogData: (state, action: PayloadAction<ReplacementLogInterface>) => {
            state.replacementLogData = action.payload;
        },
        SetProductReplacementListData: (state, action: PayloadAction<Partial<SearchReplacementListInterface[]>>) => {
            state.searchReplacementList = action.payload ?? [];
        },
        addProductReplacementData: (state, action: PayloadAction<Partial<ProductAdditiveReplacementInterface>>) =>{
            state.searchReplacements = updateProductAdditiveData(state.searchReplacements,action.payload);
        },
        removeProductReplacementData: (state, action: PayloadAction<Partial<number>>) =>{
            state.searchReplacements = removeProductAdditiveData(state.searchReplacements,action.payload);
            state.searchReplacementList = action.payload ?? [];
        }
    }
});

const updateProductAdditiveData = (searchReplacements: searchReplacementStateInterface, productAdditiveReplacement: ProductAdditiveReplacementInterface) => {
    let { rows, count } = searchReplacements;
    if(productAdditiveReplacement){
        const { plant_extraction_id } = productAdditiveReplacement;
        if(rows && rows.length > 0){
            rows.map(({plantExtractions})=>{
                if(plantExtractions && plantExtractions.id === plant_extraction_id){
                    plantExtractions.productAdditiveReplacements = [productAdditiveReplacement];
                }
            });
        }
    }
    return({count: count, rows: rows});
}

const removeProductAdditiveData = (searchReplacements: searchReplacementStateInterface, plantAdditiveReplacementId: number) => {
    let { rows, count } = searchReplacements;
    if(plantAdditiveReplacementId){
        if(rows && rows.length > 0){
            rows.map(({plantExtractions})=>{
                if(plantExtractions && plantExtractions && plantExtractions?.productAdditiveReplacements.length > 0){
                    let dataFound = false;
                    plantExtractions.productAdditiveReplacements.map((replacementData)=>{
                        if(replacementData && replacementData.id === plantAdditiveReplacementId){
                            dataFound = true;
                        }
                    });
                    if(dataFound){
                        plantExtractions.productAdditiveReplacements = [];
                    }
                }
            });
        }
    }
    return({count: count, rows: rows});
}

export const {
    setReplacementData,
    setReplacementLogData,
    addProductReplacementData,
    removeProductReplacementData,
    SetProductReplacementListData
} = searchReplacementSlice.actions;

export const getSearchReplacementData = (productId: number,params: SearchReplacementPayloadInterface) => async (dispatch: AppDispatch) => {
    const response: any = await SearchReplacementService.GetSearchReplacementData(productId, params);
    if (!response.status) {
        dispatch(pushAlertMessage({type: 'error', message: response.message}));
    } else {
        dispatch(setReplacementData(response.data));
    }
}

export const AddReplacementToList = (productId: number, extractionId: number, callback?: Function) => async (dispatch: AppDispatch) => {
    const response: any = await SearchReplacementService.AddReplacementToList(productId, extractionId);
    if (!response.status) {
        dispatch(pushAlertMessage({type: 'error', message: response.message}));
    } else {
        dispatch(addProductReplacementData(response.data));
        dispatch(pushAlertMessage({type: 'success', message: response.message}))
        callback && callback();
    }
}

export const DeleteReplacementToList = (productId: number, plantReplacementAdditiveId: number, callback?: Function) => async (dispatch: AppDispatch) => {
    const response: any = await SearchReplacementService.DeleteReplacementToList(productId, plantReplacementAdditiveId);
    if (!response.status) {
        dispatch(pushAlertMessage({type: 'error', message: response.message}));
    } else {
        dispatch(removeProductReplacementData(plantReplacementAdditiveId));
        dispatch(pushAlertMessage({type: 'success', message: response.message}))
        callback && callback();
    }
}

export const AddReplacementLog = (productId: number, replacementId: number, formData: FormData, callback?: Function) => async (dispatch: AppDispatch) => {
    const response: any = await SearchReplacementService.AddReplacementLog(productId, replacementId, formData);
    if (!response.status) {
        dispatch(pushAlertMessage({type: 'error', message: response.message}));
    } else {
        callback && callback(response.data);
    }
}

export const UpdateReplacementLog = (productId: number, replacementId: number, logId: number, formData: FormData, callback?: Function) => async (dispatch: AppDispatch) => {
    const response: any = await SearchReplacementService.UpdateReplacementLog(productId, replacementId, logId, formData);
    if (!response.status) {
        dispatch(pushAlertMessage({type: 'error', message: response.message}));
    } else {
        callback && callback(response.data);
    }
}

export const GetReplacementLog = (productId: number, replacementId: number, logId: number) => async (dispatch: AppDispatch) => {
    const response: any = await SearchReplacementService.GetReplacementLog(productId, replacementId, logId);
    if (!response.status) {
        dispatch(pushAlertMessage({type: 'error', message: response.message}));
    } else {
        dispatch(setReplacementLogData(response.data))
    }
}

export const setDefaultSearchReplacementData = () => async (dispatch: AppDispatch) => {
    dispatch(setReplacementData({rows: [], count: 0}));
}

export default searchReplacementSlice.reducer;