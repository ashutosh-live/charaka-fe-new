import React, {useState} from "react";
import {LoaderButtonIcon, MessageAlertDiv, TagInput} from "../../helper";
import {convertError} from "../../utils";

interface  ManualIngredientStateInterface {
    ingredientImage: File | null;
    ingredients: string[];
    ingredientsCopy: string[];
    loading: boolean;
    ingredientError: string;
}

interface ManualIngredientInterface {
    identifyIngredientFunc: (ingredients: string[], callback: VoidFunction) => void;
    existingIngredients: string[];
    identifyIngredient: boolean;
    disabled?: boolean;
}

export const ManualIngredient = (props: ManualIngredientInterface) => {
    const { existingIngredients, identifyIngredientFunc, identifyIngredient, disabled } = props;
    const [state, setState] = useState<ManualIngredientStateInterface>({
        ingredientImage: null,
        ingredients: [],
        ingredientsCopy: [],
        loading: false,
        ingredientError: "",
    });

    const resetIngredientError = () => {
        setState(prevState => ({...prevState, ingredientError: "" }));
    }

    const handleOnChange = (data: string[]) => {
        setState(prevState => ({...prevState, ingredients: data }));
    }

    const IdentifyIngredient = async () => {
        console.log('functional call', state.ingredientsCopy == state.ingredients)
        if(state.ingredientsCopy == state.ingredients){
            setState(prevState => ({ ...prevState, ingredientError: 'manualIngredientTags.same'}));
        } else  if (state.ingredients.length > 0) {
            setState(prevState => ({...prevState, loading: true }));
            await identifyIngredientFunc(state.ingredients, ()=>{
                setState(prevState => ({...prevState, ingredientsCopy: state.ingredients}));
            });
            setState(prevState => ({...prevState, loading: false }));
        } else {
            setState(prevState => ({ ...prevState, ingredientError: 'manualIngredientTags.required'}));
            setTimeout(()=>{
                setState(prevState => ({ ...prevState, ingredientError: prevState.ingredientError == 'manualIngredientTags.required' ? "" :  prevState.ingredientError }));
            }, 3000)
        }
    }

    const disabledAll = disabled || state.loading;

    return (
        <>
            <label>Ingredients preview</label>
            <div className="form-group Tag">
                <TagInput className={`form-control ${state.ingredientError ? 'error' : ''}`}
                          onChange={handleOnChange}
                          disabled={disabledAll}
                          existingTags={existingIngredients}
                          onFocusEvent={resetIngredientError}
                          defaultTags={state.ingredients} />
                <MessageAlertDiv message={state.ingredientError} type={'error'} />
            </div>

            <div className="d-flex justify-content-center flex-wrap align-items-center mt-5 labelBTn">
                <button className="btn-primary" onClick={IdentifyIngredient} disabled={disabledAll}>
                    {identifyIngredient ? 'Update' : 'Submit' }
                    <LoaderButtonIcon loading={state.loading}/>
                </button>
            </div>
        </>
    )
}