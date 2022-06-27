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

interface PlantExtractionsInterface {
    id: number;
    plant_id: number;
    plant_part_id: number;
    form_id: number;
    preparation: string;
    status: number;
    plant: PlantDetailInterface;
    plantAyurvedas: any;
    plantParts: PlantPartInterface;
    plantForms: PlantFormsInterface;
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

const initialState: SearchReplacementPayloadAction = {
    rows: [],
    count: 0,
}


export const searchReplacementSlice = createSlice({
    name: 'searchReplacement',
    initialState,
    reducers: {
        setReplacementData: (state, action: PayloadAction<Partial<SearchReplacementPayloadAction>>) => {
            state.count = action.payload.count || 0;
            state.rows = action.payload.rows || []
        },
    }
});

const {
    setReplacementData
} = searchReplacementSlice.actions;

export const getSearchReplacementData = (params: SearchReplacementPayloadInterface) => async (dispatch: AppDispatch) => {
    const response: any = await SearchReplacementService.GetSearchReplacementData(params);
    if (!response.status) {
        dispatch(pushAlertMessage({type: 'error', message: response.message}));
    } else {
        dispatch(setReplacementData(response.data));
        dispatch(pushAlertMessage({type: 'success', message: response.message}))
    }
}

export const setDefaultSearchReplacementData = () => async (dispatch: AppDispatch) => {
    dispatch(setReplacementData({rows: [], count: 0}));
}

export default searchReplacementSlice.reducer;