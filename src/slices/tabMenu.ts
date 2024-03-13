import { createSlice } from '@reduxjs/toolkit';
import type { AppDispatch } from '../store';

interface InitialState {
    activeProductTabMenu: string;
    activeProductFormulationsTabMenu: string;
}

// Define the initial state using that type
const initialState: InitialState = {
    activeProductTabMenu: 'project-report', //'product-ingredients',
    activeProductFormulationsTabMenu: 'formulation-ingredients',
};

export const tabMenuSlice = createSlice({
    name: 'tabMenu',
    initialState,
    reducers: {
        setProductsTabMenu: (state, action) => {
            state.activeProductTabMenu = action.payload;
        },
        setProductsFormulationsTabMenu: (state, action) => {
            state.activeProductFormulationsTabMenu = action.payload;
        },
    },
});

const {
    setProductsTabMenu,
    setProductsFormulationsTabMenu,
} = tabMenuSlice.actions;

export const setProductTabMenu = (tabMenu: string) => async (dispatch: AppDispatch) => {
    dispatch(setProductsTabMenu(tabMenu));
};

export const setProductFormulationsTabMenu = (tabMenu: string) => async (dispatch: AppDispatch) => {
    dispatch(setProductsFormulationsTabMenu(tabMenu));
};

export default tabMenuSlice.reducer;
