import {createSlice, PayloadAction} from "@reduxjs/toolkit";
import * as SearchReplacementService from '../services/searchReplacement';
import {AppDispatch} from "../store";
import {pushAlertMessage} from "./alerts";

export interface PlantInterface {
    plant: {
        plant_id: number,
        plant_name: string,
        plantsFunctionalities: PlantFunctionalityInterface[]
    }
}

interface PlantFunctionalityInterface {
    plant_part_id: number,
    functionality_id: number,
    Functionalities: Functionalities[],
    plantsParts: PlantPart[],
    plantsNutrionalProperties: PlantsNutritionalInterface;
    plantsPhysicochemicalProperties: PlantsPhysicochemicalInterface;
    plantsOrganolepticSensoryProperties: PlantsOrganolepticSensoryInterface;
}

interface Functionalities {
    plant_functionality: string;
}

interface PlantPart {
    plants_part_name: string;
}

interface PlantsNutritionalInterface {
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


interface PlantsPhysicochemicalInterface {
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

interface PlantsOrganolepticSensoryInterface {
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

interface SearchReplacementPayload {

}

interface SearchReplacementPayloadAction {
    rows: PlantInterface[],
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
            state.rows = action.payload.rows
        },
    }
});

const {
    setReplacementData
} = searchReplacementSlice.actions;

export const getSearchReplacementData = () => async (dispatch: AppDispatch) => {
    const response: any = await SearchReplacementService.GetSearchReplacementData();
    if (!response.status) {
      dispatch(pushAlertMessage({ type: 'error', message: response.message }));
    } else {
        dispatch(setReplacementData(response.data));
        dispatch(pushAlertMessage({ type: 'success', message: response.message }))
    }
}

export default searchReplacementSlice.reducer;