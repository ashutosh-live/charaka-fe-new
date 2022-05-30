import { useEffect } from 'react';
import _ from "lodash";
import { closeDialog, deleteIngredients, getIngredients, IngredientInterface, openDialog, updateIngredients } from "../../../slices";
import {ADD_INGREDIENTS, CONFIRMATION_BOX, EDIT_INGREDIENT} from "../../../components/DialogComponents";
import { useAppDispatch, useAppSelector } from "../../../hooks";
import * as Images from '../../../assets/images/Images';

interface IngredientProps {
    id: number;
    name: string;
    checked: boolean;
    isExistInDB?: boolean;
    toggleCheckBox: (key: number) => void;
    number: string | null;
    className?: string;
    functionalityName?: string;
    editIngredient: (id: number, ingredientName: string) => void;
    deleteIngredient: (id: number) => void;
}

interface IngredientListProps {
    title: string;
}

export const IngredientList = (props: IngredientListProps) => {
    const { title } = props;


    const dispatch = useAppDispatch();
    const { ingredients } = useAppSelector((state) => state.ingredients);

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
                existingsTags: ingredients.map(obj => obj.name.toLowerCase())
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
                                               value=""
                                               id="flexCheckChecked"
                                               checked
                                               readOnly/>
                                        <label className="form-check-label"
                                               htmlFor="flexCheckChecked">
                                            Ingredients
                                        </label>
                                    </div>
                                </th>
                                <th scope="col">E-Number</th>
                                <th scope="col">Functionality</th>
                                <th scope="col" className="text-end">
                                    <a className="addADDItive" onClick={()=> openAddIngredientModal()}>
                                            <img className="me-2" src={Images.PlusGreenSvg} />
                                        Add Ingredients
                                    </a>
                                </th>
                            </tr>
                            </thead>
                            <tbody>

                            {
                                    ingredients && _.map(ingredients, (ingredient: IngredientInterface, index: number) =>
                                <RenderIngredient key={index}
                                            checked={false}
                                            functionalityName={""}
                                                  toggleCheckBox={(id)=> console.log('toggle')}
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
    const { id, name, number, isExistInDB, className, checked, functionalityName, editIngredient, deleteIngredient, toggleCheckBox } = props;
    return(
        <tr>
        <td>
            <div className="form-check">
                <input className="form-check-input"
                       type="checkbox"
                       onChange={() => toggleCheckBox(id)}
                       checked={checked}/>
                    <label className={`form-check-label ${className ?? ''} ${!isExistInDB ? 'text-danger' : ""}`}>
                           {name}
                </label>
                    {!isExistInDB && <i className="ms-2 fa-solid fa-circle-info" data-bs-toggle="tooltip" data-bs-placement="top" title="Not Added in Database" />}
            </div>
        </td>
            <td>{number}</td>
        <td>{functionalityName}</td>
        <td className="text-end">
            <a className="tableBtn">
                <img src="images/edit.svg" onClick={()=> editIngredient(id, name)}/>
            </a>
            <a className="tableBtn">
                <img src="images/dlt.svg" onClick={()=> deleteIngredient(id)}/>
            </a>
        </td>
    </tr>
    )
}