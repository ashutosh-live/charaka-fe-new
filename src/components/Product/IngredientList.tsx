import _ from "lodash";
import { closeDialog, deleteIngredients, getIngredients, IngredientInterface, openDialog, updateIngredients } from "../../slices";
import { ADD_INGREDIENTS, CONFIRMATION_BOX, EDIT_INGREDIENT } from "../DialogComponents";
import { useAppDispatch, useAppSelector } from "../../hooks";
import * as Images from '../../assets/images';
import {Tooltip} from "@mui/material";
import React, {useEffect, useState} from "react";

interface IngredientProps {
    id: number;
    name: string;
    isExistInDB?: boolean;
    toggleCheckBox: (key: number) => void;
    number: string | null;
    className?: string;
    functionalityName?: string;
    editIngredient: (id: number, ingredientName: string) => void;
    deleteIngredient: (id: number) => void;
    selectedIngredient: number[];
}

interface IngredientListProps {
    title: string;
}

interface IngredientListInterface {
    selectedIngredient: number[];
}

export const IngredientList = (props: IngredientListProps) => {
    const { title } = props;
    const dispatch = useAppDispatch();
    const { ingredients } = useAppSelector((state) => state.ingredients);
    const [state, setState] = useState<IngredientListInterface>({selectedIngredient: []})

    useEffect(()=>{
        if(ingredients && ingredients.length > 0){
            const data = ingredients.map(i => i.id);
            let selectedIngredient = data.filter(value => state.selectedIngredient.includes(value));
            setState(prevState => ({...prevState, selectedIngredient: selectedIngredient}));
        } else {
            setState(prevState => ({...prevState, selectedIngredient: []}));
        }
    },[ingredients])

    const openAddIngredientModal = () => {
        dispatch(openDialog({
            config: ADD_INGREDIENTS,
            options: {
                submit: async (tags: string[]) => {
                    if (tags.length > 0) {
                        await dispatch(getIngredients(tags, true))
                        closeDialogBox();
                    }
                },
                existingTags: ingredients.map(obj => obj.name.toLowerCase())
            }
        }));
    }

    const openDeleteIngredientModal = (id: number) => {
        dispatch(openDialog({
            config: CONFIRMATION_BOX,
            options: {
                confirmationText: "Are you sure you want to delete this Ingredient?",
                submit: async () => {
                    await dispatch(deleteIngredients(id))
                    closeDialogBox()
                }
            }
        }));
    }

    const openEditIngredientModal = (id: number, ingredientName: string) => {
        dispatch(openDialog({
            config: EDIT_INGREDIENT,
            options: {
                ingredientName: ingredientName,
                submit: async (name: string) => {
                    const updatedIngredientsData = { id, name };
                    await dispatch(updateIngredients(updatedIngredientsData))
                    closeDialogBox()
                }
            }
        }));
    }

    const toggleSelectedIngredient = (id: number) =>{
        let { selectedIngredient } =  state;
        const included = selectedIngredient.includes(id);
        setState(prevState => ({...prevState, selectedIngredient: included ? selectedIngredient.filter(obj=> obj != id) : [...selectedIngredient, id]}));
    }

    const toggleAllSelected = () => {
        const allIds = ingredients.map(i => i.id);
        const selectedIngredient = state.selectedIngredient.length === ingredients.length ? [] : allIds;
        setState(prevState => ({...prevState, selectedIngredient: selectedIngredient}));
    }

    const closeDialogBox = () => {
        dispatch(closeDialog());
    }

    return (
        <>
            <div className="additivesList">
                <h4>{title}</h4>

                <div className="addTables">
                    <div className="table-responsive">
                        <table className="table table-striped">
                            <thead>
                            <tr>
                                <th scope="col">
                                    <div className="form-check">
                                        <input className="form-check-input"
                                               type="checkbox"
                                               id="flexCheckChecked"
                                               checked={state.selectedIngredient.length === ingredients.length}
                                               onChange={() => toggleAllSelected()}/>
                                        <label className="form-check-label"
                                               htmlFor="flexCheckChecked">
                                            Ingredients
                                        </label>
                                    </div>
                                </th>
                                <th scope="col">E-Number</th>
                                <th scope="col">Functionality</th>
                                <th scope="col" className="text-end">
                                    <Tooltip title="Add More Ingredients">
                                        <a className="addADDItive cursor-pointer" onClick={()=> openAddIngredientModal()}>
                                            <img className="me-2" src={Images.PlusGreenSvg} />
                                            Add Ingredients
                                        </a>
                                    </Tooltip>
                                </th>
                            </tr>
                            </thead>
                            <tbody>

                            {
                                ingredients && _.map(ingredients, (ingredient: IngredientInterface, index: number) =>
                                <RenderIngredient key={index}
                                                  selectedIngredient={state.selectedIngredient}
                                                  functionalityName={""}
                                                  toggleCheckBox={toggleSelectedIngredient}
                                                  deleteIngredient={openDeleteIngredientModal}
                                                  editIngredient={openEditIngredientModal}
                                                  {...ingredient}/>)
                            }
                            </tbody>
                        </table>
                    </div>
                </div>

            </div>


            <div className="d-flex mt-5 d-flex justify-content-end align-items-center flex-wrap">
                <button className="btn-primary ms-3">Search Plant Replacement</button>
            </div>

        </>
    )
}


const RenderIngredient = (props: IngredientProps) =>{
    const { id, name, number, isExistInDB, className, selectedIngredient, functionalityName, editIngredient, deleteIngredient, toggleCheckBox } = props;
    return(
        <tr>
        <td>
            <div className="form-check">
                <input className="form-check-input"
                       type="checkbox"
                       onChange={() => toggleCheckBox(id)}
                       checked={selectedIngredient.includes(id)}/>
                    <label className={`form-check-label ${className ?? ''} ${!isExistInDB ? 'text-danger' : ""}`}>
                           {name}
                </label>
                {!isExistInDB &&
                <Tooltip title="Not Added in Database">
                    <i className="ms-2 fa-solid fa-circle-info" />
                </Tooltip> }
            </div>
        </td>
            <td>{number}</td>
        <td>{functionalityName}</td>
        <td className="text-end">
            <Tooltip title="Edit Ingredients">
                <a className="tableBtn cursor-pointer">
                    <img src={Images.EditSvg} onClick={()=> editIngredient(id, name)}/>
                </a>
            </Tooltip>
            <Tooltip title="Delete Ingredients">
                <a className="tableBtn cursor-pointer">
                    <img src={Images.DeleteBlackSvg} onClick={()=> deleteIngredient(id)}/>
                </a>
            </Tooltip>

        </td>
    </tr>
    )
}