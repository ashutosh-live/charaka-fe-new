import {createSlice, PayloadAction} from '@reduxjs/toolkit';
import type { AppDispatch } from '../store';

// Define a type for the slice state
interface AnimationState {
    animation: boolean;
}

// Define the initial state using that type
const initialState: AnimationState = {
    animation: false
};

export const animatedSlice = createSlice({
    name: 'animation',
    // `createSlice` will infer the state type from the `initialState` argument
    initialState,
    reducers: {
        animated: (state, action: PayloadAction<boolean>) => {
            state.animation = action.payload;
        },
    },
});

const {
    animated,
} = animatedSlice.actions;

export const startAnimation = () => async (dispatch: AppDispatch) => {
    dispatch(animated(true));
}
export const stopAnimation = () => async (dispatch: AppDispatch) => {
    dispatch(animated(false));
}

export default animatedSlice.reducer;
