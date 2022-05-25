import _ from "lodash";
import {closeDialog, openDialog} from "../../../slices";
import {ADD_INGREDIENTS, CONFIRMATION_BOX, EDIT_INGREDIENT} from "../../../components/DialogComponents";
import {useAppDispatch} from "../../../hooks";

interface IngredientType {
    id: number;
    name: string;
    checked: boolean;
    eNumber: string;
    className?: string;
    showInfo?: boolean;
    functionalityName: string;
}

interface IngredientProps {
    id: number;
    name: string;
    checked: boolean;
    showInfo?: boolean;
    toggleCheckBox: (key: number) => void;
    eNumber: string;
    className?: string;
    functionalityName: string;
    editIngredient: (id: number, ingredientName: string) => void;
    deleteIngredient: (id: number) => void;
}

interface IngredientListProps {
    title: string;
}

const IngredientData: IngredientType[] = [
    {
        id: 1,
        name: 'ALMOND MILK (WATER ALMONDS)',
        checked: false,
        eNumber: 'E501',
        functionalityName: 'Lorem ipsum dolor sit amet.',
    },
    {
        id: 2,
        name: 'LIQUID SUGAR (SUGAR, WATER)',
        checked: false,
        eNumber: 'Allergen',
        className: 'orange',
        showInfo: true,
        functionalityName: 'Ut enim ad minim veniam, quis nostrud exercitation.',
    },
    {
        id: 3,
        name: 'COCONUT OIL',
        checked: false,
        eNumber: 'Allergen',
        functionalityName: 'Excepteur sint occaecat cupidatat non proident.',
    },
    {
        id: 4,
        name: 'ALMOND MILK (WATER ALMONDS)',
        checked: true,
        className: 'red',
        eNumber: 'E501',
        showInfo: true,
        functionalityName: 'Lorem ipsum dolor sit amet.',
    },
    {
        id: 5,
        name: 'LIQUID SUGAR (SUGAR, WATER)',
        checked: false,
        eNumber: 'Allergen',
        functionalityName: 'Ut enim ad minim veniam, quis nostrud exercitation.',
    },
    {
        id: 6,
        name: 'COCONUT OIL',
        checked: false,
        eNumber: 'Allergen',
        functionalityName: 'Excepteur sint occaecat cupidatat non proident.',
    },
    {
        id: 7,
        name: 'ALMOND MILK (WATER ALMONDS)',
        checked: false,
        eNumber: 'E501',
        functionalityName: 'Lorem ipsum dolor sit amet.',
    },
    {
        id: 8,
        name: 'LIQUID SUGAR (SUGAR, WATER)',
        checked: false,
        eNumber: 'Allergen',
        functionalityName: 'Ut enim ad minim veniam, quis nostrud exercitation.',
    },
    {
        id: 9,
        name: 'COCONUT OIL',
        checked: false,
        eNumber: 'Allergen',
        functionalityName: 'Excepteur sint occaecat cupidatat non proident.',
    }
];

export const IngredientList = (props: IngredientListProps) => {
    const { title } = props;


    const dispatch = useAppDispatch();

    const openAddIngredientModal = () => {
        dispatch(openDialog({
            config: ADD_INGREDIENTS,
            options: {submit: (tags: string[]) => closeDialogBox()}
        }));
    }

    const openDeleteIngredientModal = (id: number) =>{
        dispatch(openDialog({
            config: CONFIRMATION_BOX,
            options: {
                confirmationText: "Are you sure you want to delete this Ingredient?",
                submit: () => closeDialogBox()
            }
        }));
    }

    const openEditIngredientModal = (id: number, ingredientName: string) =>{
        dispatch(openDialog({
            config: EDIT_INGREDIENT,
            options: {
                ingredientName: ingredientName,
                submit: (name: string) => closeDialogBox()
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
                                        <img className="me-2" src="images/plus-green.svg"/>
                                        Add Ingredients
                                    </a>
                                </th>
                            </tr>
                            </thead>
                            <tbody>

                            {
                                IngredientData && _.map(IngredientData,(ingredient: IngredientType, index: number)=>
                                <RenderIngredient key={index}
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
    const {id, name, eNumber, showInfo, className, checked, functionalityName, editIngredient, deleteIngredient, toggleCheckBox } = props;
    return(
        <tr>
        <td>
            <div className="form-check">
                <input className="form-check-input"
                       type="checkbox"
                       onChange={() => toggleCheckBox(id)}
                       checked={checked}/>
                <label className={`form-check-label ${className ?? ''}`}>
                           {name}
                </label>
                {showInfo && <i className="ms-2 fa-solid fa-circle-info"/>}
            </div>
        </td>
        <td>{eNumber}</td>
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