import { PayloadAction, createSlice } from '@reduxjs/toolkit';
import type { AppDispatch } from '../store';
import * as ComparedFormulationsServices from '../services/comparedFormulations';
import { pushAlertMessage } from './alerts';

export interface comparedFormulationsListDataInterface {
    id: number;
    user_product_id: number;
    comparison_name: string;
    formulation_ids: string;
    comparison_factors: string;
    formulation_names: string;
    created_by: number;
    updated_by: number;
    created_at: string;
    updated_at: string;
}

interface InitialState {
    comparedFormulationsListData: comparedFormulationsListDataInterface[];
}

// Define the initial state using that type
const initialState: InitialState = {
    comparedFormulationsListData: [] as comparedFormulationsListDataInterface[]
};

export const comparedFormulationsSlice = createSlice({
    name: 'comparedFormulations',
    initialState,
    reducers: {
        getComparedFormulationsListData: (
            state,
            action: PayloadAction<comparedFormulationsListDataInterface[]>
        ) => {
            state.comparedFormulationsListData = action.payload && action.payload.length > 0 ? action.payload : []
        },
        removeComparedFormulation: (state, action: PayloadAction<{ ids: number[] }>) => {
            if(action.payload && action.payload.ids.length > 0){
                state.comparedFormulationsListData = state.comparedFormulationsListData.filter(
                    (obj) => !action.payload.ids.includes(obj.id)
                );
            }
        },
    },
});

const {
    getComparedFormulationsListData,
    removeComparedFormulation
} = comparedFormulationsSlice.actions;

export const getComparedFormulationsList = (productId: number) => async (dispatch: AppDispatch) => {
    const response = await ComparedFormulationsServices.getComparedFormulations(productId);
    if (!response.status) {
        dispatch(pushAlertMessage({ type: 'error', message: response.message }));
    } else {
        dispatch(getComparedFormulationsListData(response.data));
    }
};

export const deleteComparedFormulation = (productId: number, ids: number[]) => async (dispatch: AppDispatch) => {
    const response = await ComparedFormulationsServices.deleteComparedFormulation(productId, ids);
    if (!response.status) {
        dispatch(pushAlertMessage({ type: 'error', message: response.message }));
    } else {
        dispatch(removeComparedFormulation({ ids }));
        dispatch(
            pushAlertMessage({ message: 'comparedFormulation.deleted', type: 'success' })
        );
        return true;
    }
};

export default comparedFormulationsSlice.reducer;
