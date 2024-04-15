import _ from 'lodash';
import {
  closeDialog,
  deleteIngredients,
  saveIngredients,
  saveFeedback,
  IngredientInterface,
  openDialog,
  updateIngredients,
  stopAnimation,
  startAnimation,
  UserDetailInterface,
  linkProductIngredient,
  getProduct,
  GetProductFormulations,
} from '../../slices';
import {
  ADD_FEEDBACK,
  ADD_INGREDIENTS,
  CONFIRMATION_BOX,
  EDIT_INGREDIENT,
} from '../DialogComponents';
import { useAppDispatch, useAppSelector } from '../../hooks';
import * as Images from '../../assets/images';
import { Tooltip } from '@mui/material';
import { useEffect, useState } from 'react';
import { Camelize, encrypt, matchWords } from '../../helper';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ProductTeamMembers } from '../../slices/productTeamMembers';

interface IObjectKeys {
  [key: string]: any;
}
interface Plant {
  id: number;
  name: string;
};

interface PlantInfo {
  id: number;
  plant_id: number;
  plant: Plant;
};
interface IngredientProps extends IngredientInterface {
  currentUserProduct: boolean;
  toggleCheckBox: (key: number) => void;
  className?: string;
  editIngredient: (id: number, ingredientName: string) => void;
  deleteIngredient: (id: number, ingredientName: string) => void;
  selectedIngredient: number[];
  handleFeedbackModel: (ingredientName: string) => void;
  projectSettingsFlag: boolean;
  plant_extraction_id: number;
  is_plant_linked: number,
  linkPlantPrepration: (productId: number, additiveId: number, additive_name: string, isPlantLinked: number) => void;
  plants_extraction: PlantInfo | null,
  plant_functionality_id: number,
  linked_plant_functionality:string
}

interface IngredientListProps {
  title: string;
  className?: string | null;
  productId: number;
  productTeamMemberData: ProductTeamMembers[];
  searchAvailable?: boolean;
  limit?: number | null;
  projectSettingsFlag: boolean;
}

interface IngredientListInterface extends IObjectKeys {
  selectedIngredient: number[];
  showMore: boolean;
  selectedIngredientError: string;
  userProductId: null | number;
}

export const IngredientList = (props: IngredientListProps) => {
  const { title, searchAvailable, productId, limit, className, projectSettingsFlag, productTeamMemberData } = props;
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const animalBasedKeywords: string[] = ["Milk", "Cream", "Butter", "Cow"];
  const { ingredients } = useAppSelector((state) => state.ingredients);
  const currentUser = useAppSelector((state) => state.auth.userDetails);
  const [state, setState] = useState<IngredientListInterface>({
    selectedIngredient: [],
    showMore: !!limit,
    selectedIngredientError: '',
    userProductId: null,
  });
  const productData = useAppSelector((state) => state.product.product);

  useEffect(() => {
    if (ingredients && ingredients.length > 0) {
      const data = ingredients.map((i) => i.id);
      let selectedIngredient = data.filter((value) =>
        state.selectedIngredient.includes(value)
      );
      setState((prevState) => ({
        ...prevState,
        selectedIngredient: selectedIngredient,
      }));
    } else {
      setState((prevState) => ({ ...prevState, selectedIngredient: [] }));
    }
  }, [ingredients]);

  useEffect(() => {
    setState((prevState) => ({
      ...prevState,
      userProductId: productData?.user_id,
    }));
  }, [productData]);

  const openAddIngredientModal = () => {
    dispatch(
      openDialog({
        config: ADD_INGREDIENTS,
        options: {
          submit: async (tags: string[]) => {
            if (tags.length > 0) {
              let formData = new FormData();
              formData.append(`ingredients`, tags.join(','));
              formData.append('addIngredient', 'true');
              formData.append('app_name', 'charaka');
              formData.append('flag_name', 'additivePlantReplacementTagging');
              await dispatch(saveIngredients(productId, formData, true));
              closeDialogBox();
            }
          },
          defaultTags: [],
          existingTags: [],
        },
      })
    );
  };

  const openDeleteIngredientModal = (id: number, name: string) => {
    dispatch(
      openDialog({
        config: CONFIRMATION_BOX,
        options: {
          confirmationText: `Are you sure you want to delete Ingredient (${name})?`,
          submit: async () => {
            closeDialogBox();
            await dispatch(startAnimation());
            await dispatch(deleteIngredients(productId, id));
            await dispatch(getProduct(productId));
            await dispatch(stopAnimation());
          },
        },
      })
    );
  };

  const openEditIngredientModal = (id: number, ingredientName: string) => {
    dispatch(
      openDialog({
        config: EDIT_INGREDIENT,
        options: {
          ingredientName: ingredientName,
          existingTags: ingredients.map((obj) =>
            obj.additive_name.toLowerCase()
          ),
          submit: async (name: string) => {
            await dispatch(startAnimation());
            await dispatch(
              updateIngredients({
                additive_name: name,
                id,
                productId: productId,
              })
            );
            await dispatch(stopAnimation());
            closeDialogBox();
          },
        },
      })
    );
  };

  const linkPlantPrepration = async (productId: number, additiveId: number, additive_name: string, isPlantLinked: number) => {
    await dispatch(startAnimation());
    await dispatch(
      linkProductIngredient({
        additive_name,
        additiveId,
        productId: productId,
        isPlantLinked
      })
    );
    await dispatch(
      getProduct(productId)
    );
    await dispatch(GetProductFormulations(productId))
    await dispatch(stopAnimation());

  }

  const toggleSelectedIngredient = (id: number) => {
    let { selectedIngredient } = state;
    const included = selectedIngredient.includes(id);
    setState((prevState) => ({
      ...prevState,
      selectedIngredient: included
        ? selectedIngredient.filter((obj) => obj != id)
        : [...selectedIngredient, id],
    }));
    if (state.selectedIngredientError != '') {
      setState((prevState) => ({ ...prevState, selectedIngredientError: '' }));
    }
  };

  const toggleAllSelected = () => {
    const allIds = ingredients.filter(i => i.isExistInDB).map((i) => i.id);
    const selectedIngredient =
      state.selectedIngredient.length === ingredients.filter(i => i.isExistInDB).length ? [] : allIds;
    setState((prevState) => ({
      ...prevState,
      selectedIngredient: selectedIngredient,
    }));
    if (state.selectedIngredientError != '') {
      setState((prevState) => ({ ...prevState, selectedIngredientError: '' }));
    }
  };

  const closeDialogBox = () => {
    dispatch(closeDialog());
  };

  const toggleValue = (name: string) => {
    setState((prevState) => ({ ...prevState, [name]: !state[name] }));
  };

  const searchReplacement = () => {
    if (state.selectedIngredient.length === 0) {
      setState((prevState) => ({
        ...prevState,
        selectedIngredientError: 'ingredient.selectedFailed',
      }));
    } else {
      navigate(
        `/searchReplacement/${productId}?selected=${state.selectedIngredient.join(',')}`
      );
    }
  };

  const handleFeedbackModel = (ingredientName: string) => {
    dispatch(
      openDialog({
        config: ADD_FEEDBACK,
        options: {
          ingredientName: ingredientName,
          submit: async (data: any) => {
            await dispatch(saveFeedback(data))
            closeDialogBox();
          }
        },
      })
    );
  }

  const totalIngredient = (ingredients && ingredients.length) ?? 0;
  let ingredientData: IngredientInterface[] = ingredients;
  if (limit) {
    ingredientData =
      ingredients &&
      (state.showMore ? ingredients.slice(0, limit) : ingredients);
  }

  const currentUserProduct = ((currentUser && currentUser.id === state.userProductId) || ((productTeamMemberData && productTeamMemberData.length) ? productTeamMemberData.filter((obj) => obj.user_id === (currentUser && currentUser.id)) : false));

  return (
    <>
      <div className={className ?? ''}>
        <h4>{title}</h4>

        <div className="addTables">
          <div className="table-responsive">
            <table className="table table withoutStrips">
              <thead>
                {currentUserProduct && (
                  <tr>
                    <td colSpan={3}>
                      <Tooltip title="Add More Ingredients">
                        <a
                          className="addADDItive cursor-pointer"
                          onClick={() => openAddIngredientModal()}
                        >
                          <img className="me-2" src={Images.PlusGreenSvg} />
                          Add Ingredients
                        </a>
                      </Tooltip>
                    </td>
                  </tr>
                )}

                <tr>
                  <th scope="col" className="ingredient-name">
                    <div className="form-check">
                      {currentUserProduct && ingredients.filter(i => i.isExistInDB).length > 0 && (
                        <input
                          className="form-check-input cursor-pointer"
                          type="checkbox"
                          id="flexCheckChecked"
                          checked={
                            state.selectedIngredient.length ===
                            ingredients.filter(i => i.isExistInDB).length
                          }
                          onChange={() => toggleAllSelected()}
                        />
                      )}
                      <label
                        className="form-check-label"
                        htmlFor="flexCheckChecked"
                      >
                        Ingredients
                      </label>
                    </div>
                  </th>
                  <th scope="col" className="mw-100px">
                    E-Number
                  </th>
                  {!projectSettingsFlag && <th scope="col" className="mw-120px">
                    Food Category
                  </th>}
                  <th scope="col" className="mw-120px">
                    Functionality
                  </th>
                  <th scope="col" className="mw-120px">
                    Ultraprocessed
                  </th>
                  <th scope="col" className="mw-120px">
                    Animal Based
                  </th>
                  <th scope="col" className="mw-120px">
                    Actions
                  </th>
                  <th scope="col" className="mw-120px">
                    Link
                  </th>                  
                </tr>
              </thead>
              <tbody>
                {ingredientData && ingredientData.length > 0 ? (
                  _.map(ingredientData, (ingredient: IngredientInterface, index: number) => {
                    // if(matchWords(ingredient.additive_name, animalBasedKeywords).length > 0){
                    //   ingredient = {...ingredient,
                    //     additive:{...ingredient?.additive, is_animal_based: 1}
                    //   }
                    //   return <RenderIngredient
                    //   key={index}
                    //   currentUserProduct={currentUserProduct}
                    //   selectedIngredient={state.selectedIngredient}
                    //   toggleCheckBox={toggleSelectedIngredient}
                    //   deleteIngredient={openDeleteIngredientModal}
                    //   editIngredient={openEditIngredientModal}
                    //   handleFeedbackModel={handleFeedbackModel}
                    //   {...ingredient}
                    // />
                    // } else {
                    return <RenderIngredient
                      key={index}
                      currentUserProduct={currentUserProduct}
                      selectedIngredient={state.selectedIngredient}
                      toggleCheckBox={toggleSelectedIngredient}
                      deleteIngredient={openDeleteIngredientModal}
                      editIngredient={openEditIngredientModal}
                      handleFeedbackModel={handleFeedbackModel}
                      linkPlantPrepration={linkPlantPrepration}
                      projectSettingsFlag={projectSettingsFlag}
                      {...ingredient}
                    />
                    // }
                  }
                  )
                ) : (
                  <>
                    <tr />
                    <tr className={'w-100 background-transparent'}>
                      <th colSpan={currentUserProduct ? 8 : 7}>
                        <div
                          className={
                            'd-flex mt-2 justify-content-center align-items-center flex-wrap'
                          }
                        >
                          No Ingredient Present.
                        </div>
                      </th>
                    </tr>
                  </>
                )}
              </tbody>
            </table>
          </div>

          <div className="d-flex mt-2 d-flex justify-content-end align-items-center flex-wrap">
            {totalIngredient > 0 && (
              <>
                {state.showMore && limit && totalIngredient > limit ? (
                  <>
                    <button
                      className="btn-primary ms-3"
                      onClick={() => toggleValue('showMore')}
                    >
                      Show More
                    </button>
                  </>
                ) : (
                  <>
                    {!!limit && totalIngredient && totalIngredient > limit && (
                      <button
                        className="btn-outline ms-3 mb-2"
                        onClick={() => toggleValue('showMore')}
                      >
                        Cancel
                      </button>
                    )}
                    {searchAvailable && currentUserProduct && (
                      <>
                        {!(state.selectedIngredient.length > 0) ? (
                          <Tooltip
                            title={'Select atleast one ingredient from list'}
                          >
                            <span className="btn-primary ms-3 mb-2 gray-disabled">
                              Search Plant Replacement
                            </span>
                          </Tooltip>
                        ) : (
                          <button
                            className="btn-primary ms-3 mb-2"
                            onClick={searchReplacement}
                          >
                            Search Plant Replacement
                          </button>
                        )}
                      </>
                    )}
                  </>
                )}
              </>
            )}
          </div>
        </div>
      </div>
    </>
  );
};

const RenderIngredient = (props: IngredientProps) => {
  const {
    currentUserProduct,
    id,
    additive_name,
    isExistInDB,
    functionalities,
    additive,
    toggleCheckBox,
    className,
    editIngredient,
    linkPlantPrepration,
    deleteIngredient,
    selectedIngredient,
    handleFeedbackModel,
    projectSettingsFlag,
    plant_extraction_id,
    is_plant_linked,
    plants_extraction,
    plant_functionality_id,
    linked_plant_functionality
  } = props;
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const params = useParams();
  const productId = +params.product_id;

  const handleSupClick = (user_product_additive_id: number, additive_name: string) => {
    navigate(`/searchPlantPreparation/${productId}`, { state: { user_product_additive_id, additive_name, plant_extraction_id } })
  };
  const handleAdditiveLink = (user_product_additive_id: number, additive_name: string) => {
    navigate(`/SearchAdditive/${productId}`, { state: { user_product_additive_id, additive_name } })
  };
  const plantPreparationRemove = async (user_product_additive_id: number, additive_name: string) => {
    await dispatch(startAnimation());
    await dispatch(
      linkProductIngredient({
        productAdditiveId: user_product_additive_id,
        additive_name,
        productId: productId,
        isPlantLinked: 0
      })
    );
    await dispatch(
      getProduct(productId)
    );
    await dispatch(GetProductFormulations(productId))
    await dispatch(stopAnimation());
  }
  return (
    <tr>
      <td >
        <div className="form-check">
          {currentUserProduct && isExistInDB  && functionalities && functionalities.map((func) => func.name).toString().toLowerCase()!="vitamins" && (
            <input
              className="form-check-input cursor-pointer"
              type="checkbox"
              onChange={() => {
                !isExistInDB ? {} : toggleCheckBox(id);
              }}
              checked={selectedIngredient.includes(id)}
            />
          )}
          <label
            className={`align-items-center d-flex form-check-label ${className ?? ''
              } ${!isExistInDB ? 'orange' : ''}`}
          >
            <span className={`
            ${isExistInDB ?
                ((additive?.is_animal_based && additive?.is_ultraprocessed) || (additive?.is_animal_based && !additive?.is_ultraprocessed)) ?
                  "ingredient-list-pink" :
                  (!additive?.is_animal_based && additive?.is_ultraprocessed) ?
                    "ingredient-list-blue" :
                    "ingredient-list-black" :
                !(additive?.is_animal_based && additive?.is_ultraprocessed) ?
                  "ingredient-list-green" : "ingredient-list-green"}
            text-capitalize ingredient-name-span`}>
              {additive_name.toLowerCase()}
              {!isExistInDB && !plant_extraction_id && is_plant_linked === null ? (
                <>
                  <sup onClick={() => { handleSupClick(id, additive_name) }} className="sup-hover"><u>link plant preparation</u> </sup>
                  <sup><i className="fa fa-close cursor-pointer plantPreparationfafa" onClick={() => plantPreparationRemove(id, additive_name)}></i></sup>
                </>
              ) : ''}
            </span>
            {!isExistInDB && (
                    is_plant_linked === 0 ?'' :
                    <Tooltip title={is_plant_linked ===1 && plants_extraction !== null && plants_extraction?.plant?.name !== undefined && plant_functionality_id !== null ? `Linked with Functionality ${linked_plant_functionality}` :is_plant_linked ===1 && plants_extraction !== null && plants_extraction?.plant?.name !== undefined ? `Linked with plant preparation ${plants_extraction?.plant?.name}` 
                    : "Not available in our database"}>
                    <i className="ms-2 fa-solid fa-circle-info align-items-center" />
                  </Tooltip>
            )}
          </label>
        </div>
      </td>
      <td>{additive?.enumber}</td>
      {!projectSettingsFlag && <td>{additive?.food_category?.name}</td>}
      <td>
        {functionalities && functionalities.map((func) => func.name).join(', ')}
      </td>
      <td>
        <div className='d-flex align-items-center'>{additive?.is_ultraprocessed ? 'Yes' : 'No'}
          {
            (additive?.is_ultraprocessed && additive?.utraprocessed_reason) ?
              <Tooltip title={additive?.utraprocessed_reason || ''}>
                <i className="ms-2 fa-solid fa-circle-info align-items-center" />
              </Tooltip> : ''
          }
        </div>
      </td>
      <td>{additive?.is_animal_based ? 'Yes' : 'No'}</td>
      {currentUserProduct && (
        <td>
          <Tooltip title="Edit Ingredients">
            <Link className="tableBtn cursor-pointer" to="">
              <img
                src={Images.EditSvg}
                onClick={() => editIngredient(id, additive_name)}
                alt=""
                aria-hidden="true"
              />
            </Link>
          </Tooltip>
          <Tooltip title="Delete Ingredients">
            <Link className="tableBtn cursor-pointer" to="">
              <img
                src={Images.DeleteBlackSvg}
                onClick={() => deleteIngredient(id, Camelize(additive_name))}
                aria-hidden="true"
                alt=""
              />
            </Link>
          </Tooltip>
          <Tooltip title="Send Feedback">
            <Link className="tableBtn cursor-pointer" to="">
              <img
                className='feedback-icon'
                src={Images.FeedbackIcon}
                onClick={() => handleFeedbackModel(additive_name)}
                aria-hidden="true"
                alt=""
              />
            </Link>
          </Tooltip>
        </td>
      )}
      <td>
      {!isExistInDB && !plant_extraction_id && is_plant_linked === null ? (
      <div onClick={() => { handleSupClick(id, additive_name) }} className="sup-hover"><u> Plant</u> </div>
      ):" "}
         
         {!isExistInDB && !plant_extraction_id && is_plant_linked === null ? (
      <div onClick={() => { handleAdditiveLink(id, additive_name) }} className="sup-hover"><u> Additive</u> </div>
      ):" "}
        </td>
    </tr>
  );
};
