import React, { useEffect, useState } from "react";
import { LoaderButtonIcon, MessageAlertDiv, TagInput } from "../../helper";

interface  ManualIngredientStateInterface {
    ingredientImage: File | null;
    ingredients: string[];
    ingredientsCopy: string[];
    loading: boolean;
    ingredientError: string;
}

interface ManualIngredientInterface {
    show: boolean;
    identifyIngredientFunc: (formData: FormData, callback: VoidFunction) => void;
    existingIngredients: string[];
    identifyIngredient: boolean;
    disabled?: boolean;
}

export const ManualIngredient = (props: ManualIngredientInterface) => {
    const { existingIngredients, identifyIngredientFunc, identifyIngredient, disabled, show } = props;
    const [state, setState] = useState<ManualIngredientStateInterface>({
        ingredientImage: null,
        ingredients: [],
        ingredientsCopy: [],
        loading: false,
        ingredientError: "",
    });

    useEffect(()=>{
        if(!show){
            setState(prevState =>({
                ingredientImage: null,
                ingredients: [],
                ingredientsCopy: [],
                loading: false,
                ingredientError: "",
            }));
        }
    }, [show])


    const resetIngredientError = () => {
        setState(prevState => ({...prevState, ingredientError: "" }));
    }

    const handleOnChange = (data: string[]) => {
        setState(prevState => ({...prevState, ingredients: data }));
    }

    const IdentifyIngredient = async (addIngredient: boolean) => {
        if(state.ingredientsCopy == state.ingredients){
            setState(prevState => ({ ...prevState, ingredientError: 'manualIngredientTags.same'}));
        } else  if (state.ingredients.length > 0) {
            setState(prevState => ({...prevState, loading: true }));
            let formData = new FormData();
            formData.append(`ingredients`, state.ingredients.join(","))
            formData.append("addIngredient", addIngredient ? "true" : "false");
            formData.append('app_name', 'charaka');
            formData.append('flag_name', 'additivePlantReplacementTagging');
            await identifyIngredientFunc(formData, ()=>{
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

    if(!show){
        return(<></>);
    }

    return (
        <>
            <label>Ingredients Preview</label>
            <div className="form-group Tag">
                <TagInput className={`form-control ${state.ingredientError ? 'error' : ''}`}
                          name={'ingredient'}
                          maxLength={50}
                          onChange={handleOnChange}
                          disabled={disabledAll}
                          existingTags={existingIngredients}
                          onFocusEvent={resetIngredientError}
                          defaultTags={state.ingredients} />
                <MessageAlertDiv message={state.ingredientError} type={'error'} />
            </div>

            <div className="d-flex justify-content-center flex-wrap align-items-center mt-5 labelBTn">
                <button className="btn-primary" onClick={()=> IdentifyIngredient(false)} disabled={disabledAll}>
                    {identifyIngredient ? 'Update' : 'Submit' }
                    <LoaderButtonIcon loading={state.loading}/>
                </button>
            </div>
        </>
    )
}