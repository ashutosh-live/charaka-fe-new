import _ from "lodash";
import * as Images from "../../../assets/images";
import React, {useEffect, useState} from "react";
import {IngredientInterface} from "../../../slices";

interface IObjectKeys {
    [key: string]: any;
}

interface CheckBoxDataProps {
    ingredients: IngredientInterface[];
    selected: number[];
    submit: (tags: number[]) => void;
}

interface CheckBoxDataState extends IObjectKeys {
    showMore: boolean;
    selectedMore: boolean;
    selectedIds: number[];
}

export const CheckBoxData = (props: CheckBoxDataProps) => {
    const {ingredients, selected, submit} = props;
    const [state, setState] = useState<CheckBoxDataState>({
        selectedIds: selected,
        showMore: false,
        selectedMore: false,
    });

    useEffect(() => {
        setDefaultSelected();
    }, [selected])

    const setDefaultSelected = () => {
        let showMore = false, selectedMore = false;
        if (ingredients) {
            let ids = ingredients.map((ingredient => ingredient.id));
            showMore = selected.length !== ingredients.length;
            selectedMore = !(_.isEqual(ids.sort(), selected.sort()));
        }
        setState(prevState => ({...prevState, selectedIds: selected, showMore, selectedMore}))
    }

    const toggleValue = (name: any) => {
        setState({...state, [name]: !state[name]});
    }

    const onSubmit = async (ids?: number[]) => {
        submit(ids ?? state.selectedIds);
    }

    const onCancel = async () => {
        setState(prevState => ({...prevState, selectedIds: selected, showMore: true}));
    }

    let IngredientData = ingredients && _.filter(ingredients, (ingredient) => selected.includes(ingredient.id));
    if ((!state.showMore && state.selectedMore) && IngredientData) {
        IngredientData = [...IngredientData, ...(_.filter(ingredients, (ingredient) => !(selected.includes(ingredient.id))))]

    }

    const moreAvailable = IngredientData?.length != ingredients?.length;

    const toggleCheckBox = async (id: number) => {
        if (state.selectedIds.includes(id)) {
            const selectedIds = state.selectedIds.filter((obj) => obj != id);
            setState(prevState => ({...prevState, selectedIds: prevState.selectedIds.filter((obj) => obj != id)}))
            if(state.showMore && state.selectedMore && moreAvailable){
                await onSubmit(selectedIds);
            }
        } else {
            const selectedIds = [...state.selectedIds, id];
            setState(prevState => ({...prevState, selectedIds: [...prevState.selectedIds, id]}))
            if(state.showMore && state.selectedMore && moreAvailable){
                await onSubmit(selectedIds);
            }
        }
    }

    return (
        <>
            <div className="searchTags">
                {
                    IngredientData && _.map(IngredientData, (ingredient: IngredientInterface, index: number) => {
                        return (
                            <SearchReplacementCheckBox ingredient={ingredient}
                                                       key={index}
                                                       toggleCheckBox={toggleCheckBox}
                                                       checked={state.selectedIds.includes(ingredient.id)}/>
                        )
                    })
                }
                {
                    (state.showMore && state.selectedMore && moreAvailable) &&
                    <button className="btn-primary searchBtn searchBtn1 padd50" onClick={() => toggleValue("showMore")}>
                        Show More
                    </button>
                }
            </div>
            {
                (!state.showMore && state.selectedMore) &&
                <div className="row">
                    <div className="col-sm-6">
                    </div>
                    <div className="col-sm-6">
                        <div className="d-flex mt-0 d-flex justify-content-end align-items-center flex-wrap">
                            <button className="btn-outline ms-3 btn-small" onClick={() => onCancel()}>
                                Cancel
                            </button>
                            <button className="btn-primary ms-3 btn-small" onClick={() => onSubmit()}>
                                Apply
                            </button>
                        </div>
                    </div>
                </div>
            }

        </>
    )
}

const SearchReplacementCheckBox = (props: any) => {
    const {ingredient, toggleCheckBox, checked} = props;
    return (
        <div className="searchTagBtn" key={ingredient.id}>
            <span className="cursor-pointer"> {ingredient.additive_name}
                <img src={Images.ShareIconSvg} className={"p-sm-1"}/>
            </span>
            <input type="checkbox"
                   className="btn-check"
                   onChange={() => toggleCheckBox(ingredient.id)}
                   checked={checked}/>
            <label className="btn btn-outline-secondary checkIcon" htmlFor="search1"
                   onClick={() => toggleCheckBox(ingredient.id)}>
                <img src={Images.GreenCheckSvg}/>
            </label>
        </div>
    )
}