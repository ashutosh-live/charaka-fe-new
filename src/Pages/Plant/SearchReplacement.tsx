import React, { useEffect, useState } from 'react';
import * as Images from '../../assets/images';
import { SearchedReplacements, CheckBoxData } from '../../components/Plant';
import Select, {
  MultipleSelect,
  ReactMultiSelectInterface,
} from '../../components/Select';
import {
  getProduct,
  getProductCategories,
  getSearchReplacementData,
  openDialog,
  closeDialog,
  saveIngredients,
  startAnimation,
  stopAnimation,
  IngredientInterface,
  setDefaultSearchReplacementData,
  AddReplacementToList,
  DeleteReplacementToList,
  pushAlertMessage,
  getSuggestedSearchReplacementData,
  getPlantPreparationReplacementData,
  getSearchReplacementTagsData,
  setProductTabMenu,
  setProductFormulationsTabMenu
} from '../../slices';
import { useAppDispatch, useAppSelector } from '../../hooks';
import { SearchedReplacementsSuggestions } from "../../components/Plant/SearchReplacement/SearchedReplacementSuggestions";
import {
  Link,
  useNavigate,
  useParams,
  useSearchParams,
  useLocation
} from 'react-router-dom';
import {
  compare,
  DecodeEntities,
  decryptNumber,
  fetchProjectSettings,
  GetCategoryName,
  GetFilteredReplacements,
  getFoodCategoryId,
  getProductCategoryId,
  GetSuggestedFilteredReplacementsData,
  NavigateWithToaster,
  ReplacementOptions,
  SuggestedReplacementOptions
} from '../../helper';
import { ADD_INGREDIENTS } from '../../components/DialogComponents';
import _ from 'lodash';

interface IObjectKeys {
  [key: string]: any;
}

interface SearchReplacementState extends IObjectKeys {
  productName: string;
  productCategory: string;
  functionalities: string[];
  functionalityOptions: string[];
  emulsionCapacity: string[];
  emulsionCapacityOptions: string[];
  emulsionStability: string[];
  emulsionStabilityOptions: string[];
  hlb: string[];
  hlbOptions: string[];
  freezingPoint: string[];
  freezingPointOptions: string[];
  zetaPotential: string[];
  zetaPotentialOptions: string[];
  whc: string[];
  whcOptions: string[];
  ohc: string[];
  ohcOptions: string[];
  antioxidantActivity: string[];
  antioxidantActivityOptions: string[];
  titrableAcidity: string[];
  titrableAcidityOptions: string[];
  relativeSweetness: string[];
  relativeSweetnessOptions: string[];
  glycemixIndex: string[];
  glycemixIndexOptions: string[];
  smell: string[];
  smellOptions: string[];
  flavour: string[];
  flavourOptions: string[];
  viscosity: string[];
  viscosityOptions: string[];
  ph_value: string[];
  phOptions: string[];
  selectedIngredients: number[];
  hideFilters: boolean;
  search: string;
  searchedIds: number[];
  ingredientData: IngredientInterface[];
  productCategoryOptions: string[];
  product_category: string[];
  food_category: string[];
  foodCategoryOptions: string[];
  plant_part_name:string[],
  plants_form_name:string[],
  plantPartNameOptions:string[],
  plantFormNameOptions:string[]
}

export const SearchReplacement = () => {
  const dispatch = useAppDispatch();
  const params = useParams();
  const navigate = useNavigate();
  const productId  = +(params?.product_id || 0);
  const location = useLocation();
  const getLocation = location.pathname;

  const [initialRender, setInitialRender] = useState(false);

  if (isNaN(productId)) {
    return (
      <NavigateWithToaster
        message={'product.invalidId'}
        type={'error'}
        to={'/'}
        replace={true}
      />
    );
  }

  const [searchParams, setSearchParams] = useSearchParams();
  let selectedIds = [] as number[],
    selectedData = searchParams && searchParams.get('selected');
  if (selectedData) {
    selectedIds = selectedData.split(',').map((id: string) => parseInt(id));
  }

  const [state, setState] = useState<SearchReplacementState>({
    productName: '',
    productCategory: '',
    functionalities: [],
    functionalityOptions: [],
    emulsionCapacity: [],
    emulsionCapacityOptions: [],
    emulsionStability: [],
    emulsionStabilityOptions: [],
    hlb: [],
    hlbOptions: [],
    freezingPoint: [],
    freezingPointOptions: [],
    zetaPotential: [],
    zetaPotentialOptions: [],
    whc: [],
    whcOptions: [],
    ohc: [],
    ohcOptions: [],
    antioxidantActivity: [],
    antioxidantActivityOptions: [],
    titrableAcidity: [],
    titrableAcidityOptions: [],
    relativeSweetness: [],
    relativeSweetnessOptions: [],
    glycemixIndex: [],
    glycemixIndexOptions: [],
    smell: [],
    smellOptions: [],
    flavour: [],
    flavourOptions: [],
    viscosity: [],
    viscosityOptions: [],
    ph_value: [],
    phOptions: [],
    selectedIngredients: selectedIds,
    hideFilters: false,
    search: '',
    searchedIds: [],
    ingredientData: [],
    productCategoryOptions: [],
    product_category: [],
    food_category: [],
    foodCategoryOptions: [],
    plant_part_name:[],
    plants_form_name:[],
    plantPartNameOptions:[],
    plantFormNameOptions:[],
    plantScientificName:[],
    plantScientificNameOptions:[]
  });

  const currentUser = useAppSelector((state) => state.auth.userDetails);
  const productData = useAppSelector((state) => state.product.product);
  const productCategories = useAppSelector(
    (state) => state.productCategories.data
  );
  const { ingredients } = useAppSelector((state) => state.ingredients);
  const { count: totalRecords, rows: replacementData } = useAppSelector(
    (state) => state.searchReplacement.searchReplacements
  );
  const { count: totalSuggestedRecords, rows: suggestedReplacementData } = useAppSelector((state) => state.searchReplacement.suggestedSearchReplacements);
  const { projectSettings } = useAppSelector(
    (state) => state.projectSettings
  );
  
  useEffect(() => {
    async function GetData() {  
      const additiveIdsNotNull = [];
      if(state?.ingredientData.length >0)
       {
        for (const item of state?.ingredientData) {
          if (item.additive_id !== null) {
            additiveIdsNotNull.push(item.additive_id);
          }
        }
       }

      if(additiveIdsNotNull.length)
      {
        await dispatch(startAnimation());
        await GetReplacementFromApi(additiveIdsNotNull);
        if(location.pathname.includes('addsearchReplacement')){
          await dispatch(getPlantPreparationReplacementData(productId, {
            keyword: state.search}));
        }else{
          await dispatch(getSearchReplacementTagsData(productId, { additivesId: additiveIdsNotNull,orderBy:'id' }));
          await dispatch(getSuggestedSearchReplacementData(productId,{additivesId: additiveIdsNotNull}));
        }
        await dispatch(stopAnimation());
      }
    }

    if (getLocation.includes("addsearchReplacement")) {
      GetData();
      setInitialRender(true)
     
    }
  }, [getLocation,state.ingredientData]);


  useEffect(() => {
    async function GetData(id: number) {
      await dispatch(setDefaultSearchReplacementData());
      await dispatch(startAnimation());
      await dispatch(getProductCategories());
      await dispatch(getProduct(id, navigateToDashboard));
      await dispatch(stopAnimation());
    }

    if (productId) {
      GetData(productId);
    } else {
      navigateToDashboard();
    }
  }, [productId]);

  // useEffect(() => {
  //   if (productData && productData.id === productId) {
  //     if (currentUser && currentUser.id !== productData.user_id) {
  //       dispatch(
  //         pushAlertMessage({ type: 'error', message: 'permission.denied' })
  //       );
  //       navigate('/', { replace: true });
  //     }
  //   }
  // }, [productData]);

  useEffect(() => {
    setState((prevState) => ({ ...prevState, ingredientData: ingredients }));
  }, [ingredients, suggestedReplacementData]);

  useEffect(() => {
    async function GetData() {
      await dispatch(startAnimation());
      await GetReplacementFromApi(state.selectedIngredients);
      await dispatch(stopAnimation());
    }
    GetData();
  }, [state.ingredientData || state.selectedIngredients]);

  const GetReplacementFromApi = async (
    selectedIngredients: number[] = state.selectedIngredients,
    ingredients: IngredientInterface[] = state.ingredientData
  ) => {
    let additivesIds: number[] = [];
    ingredients &&
      ingredients.map(({ additive_id, id }) => {
        if (selectedIngredients.includes(id) && additive_id) {
          additivesIds.push(additive_id);
        }
      });  
    additivesIds = _.uniq(additivesIds);
    if (
      state.searchedIds &&
      additivesIds &&
      !_.isEqual(state.searchedIds.sort(), additivesIds.sort())
    ) {
      if (additivesIds.length > 0) {
        if((projectSettings && projectSettings.length && fetchProjectSettings(projectSettings)) || !location.pathname.includes('addsearchReplacement')) {
          await dispatch(
            getSearchReplacementTagsData(productId, { additivesId: additivesIds ,orderBy:'plant_extraction_id'})
          );
        } else {
          await dispatch(
            getSearchReplacementData(productId, { additivesId: additivesIds })
          );
        }
        if(location.pathname.includes('addsearchReplacement')){
          await dispatch(getPlantPreparationReplacementData(productId, {
            keyword: state.search,
            }));
        }else{
          await dispatch(getSuggestedSearchReplacementData(productId,{additivesId: additivesIds}));
        }
      } else {
        await dispatch(setDefaultSearchReplacementData());
      }
      setState((prevState) => ({ ...prevState, searchedIds: additivesIds }));
    }
  };

  const addReplacementToList = async (extractionId: number) => {
    await dispatch(startAnimation());
    await dispatch(AddReplacementToList(productId, extractionId));
    await dispatch(stopAnimation());
  };

  const deleteReplacementToList = async (
    plantAdditiveReplacementId: number
  ) => {
    await dispatch(startAnimation());
    await dispatch(
      DeleteReplacementToList(productId, plantAdditiveReplacementId)
    );
    await dispatch(stopAnimation());
  };

  const navigateToDashboard = () => {
    navigate('/', { replace: true });
  };

  useEffect(() => {
    setReplacementData();
  }, [replacementData, suggestedReplacementData]);

  const setReplacementData = () => {
    const smellOptionsArr = [...(ReplacementOptions(replacementData)).smellOptions, ...SuggestedReplacementOptions(suggestedReplacementData).smellOptions];
    const functionalityOptionsArr = [...(ReplacementOptions(replacementData)).functionalityOptions, ...SuggestedReplacementOptions(suggestedReplacementData).functionalityOptions];
    const viscosityOptionsArr = [...(ReplacementOptions(replacementData)).viscosityOptions, ...SuggestedReplacementOptions(suggestedReplacementData).viscosityOptions];
    const flavourOptionsArr = [...(ReplacementOptions(replacementData)).flavourOptions, ...SuggestedReplacementOptions(suggestedReplacementData).flavourOptions];
    const phOptionsArr = [...(ReplacementOptions(replacementData)).phOptions, ...SuggestedReplacementOptions(suggestedReplacementData).phOptions];
    const ohcOptionsArr = [...(ReplacementOptions(replacementData)).ohcOptions, ...SuggestedReplacementOptions(suggestedReplacementData).ohcOptions];
    const whcOptionsArr = [...(ReplacementOptions(replacementData)).whcOptions, ...SuggestedReplacementOptions(suggestedReplacementData).whcOptions];
    // const emulsionCapacityOptionsArr = [...(ReplacementOptions(replacementData)).emulsionCapacityOptions, ...SuggestedReplacementOptions(suggestedReplacementData).emulsionCapacityOptions];
    const emulsionStabilityOptionsArr = [...(ReplacementOptions(replacementData)).emulsionStabilityOptions, ...SuggestedReplacementOptions(suggestedReplacementData).emulsionStabilityOptions];
    const hlbOptionsArr = [...(ReplacementOptions(replacementData)).hlbOptions, ...SuggestedReplacementOptions(suggestedReplacementData).hlbOptions];
    const freezingPointOptionsArr = [...(ReplacementOptions(replacementData)).freezingPointOptions, ...SuggestedReplacementOptions(suggestedReplacementData).freezingPointOptions];
    const zetaPotentialOptionsArr = [...(ReplacementOptions(replacementData)).zetaPotentialOptions, ...SuggestedReplacementOptions(suggestedReplacementData).zetaPotentialOptions];
    const antioxidantActivityOptionsArr = [...(ReplacementOptions(replacementData)).antioxidantActivityOptions, ...SuggestedReplacementOptions(suggestedReplacementData).antioxidantActivityOptions];
    // const titrableAcidityOptionsArr = [...(ReplacementOptions(replacementData)).titrableAcidityOptions, ...SuggestedReplacementOptions(suggestedReplacementData).titrableAcidityOptions];
    const relativeSweetnessOptionsArr = [...(ReplacementOptions(replacementData)).relativeSweetnessOptions, ...SuggestedReplacementOptions(suggestedReplacementData).relativeSweetnessOptions];
    const glycemixIndexOptionsArr = [...(ReplacementOptions(replacementData)).glycemixIndexOptions, ...SuggestedReplacementOptions(suggestedReplacementData).glycemixIndexOptions];
    const productCategoryOptionsArr = [...(ReplacementOptions(replacementData).productCategoryOptions)]
    const foodCategoryOptionsArr = [...(ReplacementOptions(replacementData).foodCategoryOptions)];
    const plantPartOptionsArr = [...(ReplacementOptions(replacementData).plantPartOptions)];
    const plantPartNameOptionsArr = [...(ReplacementOptions(replacementData).plantFormNameOptions)];
    const plantScientificNameArr = [...(ReplacementOptions(replacementData).plantScientificNameOptions)];
    const titrableAcidityArr = [...(ReplacementOptions(replacementData).titrableAcidityArr)];
    const chelatingActivityArr = [...(ReplacementOptions(replacementData).chelatingActivityArr)];
    
    setState((prevState) => ({
      ...prevState,
      ohcOptions: [...ohcOptionsArr.filter((item, index) => ohcOptionsArr.indexOf(item) === index)],
      whcOptions: [...whcOptionsArr.filter((item, index) => whcOptionsArr.indexOf(item) === index)],
      // emulsionCapacityOptions: [...emulsionCapacityOptionsArr.filter((item, index) => emulsionCapacityOptionsArr.indexOf(item) === index)],
      emulsionStabilityOptions: [...emulsionStabilityOptionsArr.filter((item, index) => emulsionStabilityOptionsArr.indexOf(item) === index)],
      hlbOptions: [...hlbOptionsArr.filter((item, index) => hlbOptionsArr.indexOf(item) === index)],
      freezingPointOptions: [...freezingPointOptionsArr.filter((item, index) => freezingPointOptionsArr.indexOf(item) === index)],
      zetaPotentialOptions: [...zetaPotentialOptionsArr.filter((item, index) => zetaPotentialOptionsArr.indexOf(item) === index)],
      antioxidantActivityOptions: [...antioxidantActivityOptionsArr.filter((item, index) => antioxidantActivityOptionsArr.indexOf(item) === index)],
      // titrableAcidityOptions: [...titrableAcidityOptionsArr.filter((item, index) => titrableAcidityOptionsArr.indexOf(item) === index)],
      relativeSweetnessOptions: [...relativeSweetnessOptionsArr.filter((item, index) => relativeSweetnessOptionsArr.indexOf(item) === index)],
      glycemixIndexOptions: [...glycemixIndexOptionsArr.filter((item, index) => glycemixIndexOptionsArr.indexOf(item) === index)],
      smellOptions : [...smellOptionsArr.filter((item, index) => smellOptionsArr.indexOf(item) === index)], 
      viscosityOptions: [...viscosityOptionsArr.filter((item, index) => viscosityOptionsArr.indexOf(item) === index)], 
      functionalityOptions: [...functionalityOptionsArr.filter((item, index) => functionalityOptionsArr.indexOf(item) === index)], 
      flavourOptions: [...flavourOptionsArr.filter((item, index) => flavourOptionsArr.indexOf(item) === index)], 
      phOptions: [...phOptionsArr.filter((item, index) => phOptionsArr.indexOf(item) === index)],
      productCategoryOptions: [...productCategoryOptionsArr.filter((item, index) => productCategoryOptionsArr.indexOf(item) === index)],
      foodCategoryOptions: [...foodCategoryOptionsArr.filter((item, index) => foodCategoryOptionsArr.indexOf(item) === index)],
      plantFormNameOptions: [...plantPartNameOptionsArr.filter((item, index) => plantPartNameOptionsArr.indexOf(item) === index)],
      plantPartNameOptions: [...plantPartOptionsArr.filter((item, index) => plantPartOptionsArr.indexOf(item) === index)],
      titrableAcidityVal: [...titrableAcidityArr.filter((item, index) => titrableAcidityArr.indexOf(item) === index)],
      chelatingActivityVal: [...chelatingActivityArr.filter((item, index) => chelatingActivityArr.indexOf(item) === index)],
      plantScientificNameOptions: [...plantScientificNameArr.filter((item, index) => plantScientificNameArr.indexOf(item) === index)]
    }));
  };

  useEffect(() => {
    setProductData();
  }, [productData]);

  const setProductData = () => {
    if (productData) {
      const { product_name, product_category_id,
        food_category_id } = productData;
      setState((prevState) => ({
        ...prevState,
        productName: product_name,
        productCategory: GetCategoryName(
          product_category_id,
          productCategories
        ),
      }));
      getProductCategoryId(product_category_id);
      getFoodCategoryId(food_category_id);
    }
  };

  const handleSelect = (e: ReactMultiSelectInterface) => {
    const { name, value } = e.target;
    setState({ ...state, [name]: value });
  };

  const toggleValue = (name: any) => {
    setState({ ...state, [name]: !state[name] });
  };

  const setIngredients = async (selected: number[]) => {
    await setSearchParams({ selected: selected.join(',') });
    await setState((prevProps) => ({
      ...prevProps,
      selectedIngredients: selected,
    }));
    await dispatch(startAnimation());
    await GetReplacementFromApi(selected);
    await dispatch(stopAnimation());
  };

  const searchByName = async (search: string) => {
    if(location.pathname.includes('addsearchReplacement')){
      await dispatch(startAnimation());
      await dispatch(getPlantPreparationReplacementData(productId, {
        keyword: search
      }, async(response: any) => {
        if (!!response.status) {
       await dispatch(stopAnimation());
        }
      }));
    }else{
      setState({ ...state, search: search });
    }
  };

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
              await dispatch(startAnimation());
              await dispatch(
                saveIngredients(productId, formData, true, setNewIngredient)
              );
              await dispatch(stopAnimation());
              closeDialogBox();
            }
          },
          defaultTags: [],
          existingTags: [],
        },
      })
    );
  };

  const setNewIngredient = (newIngredients: IngredientInterface[]) => {
    const ids =
      newIngredients &&
      newIngredients.map((ingredient: IngredientInterface) => ingredient.id);
    setIngredients([...state.selectedIngredients, ...ids]);
  };

  const closeDialogBox = () => {
    dispatch(closeDialog());
  };

  const replacementRecords = GetFilteredReplacements(replacementData, {
    search: state.search,
    functionalityOptions: state.functionalities,
    flavourOptions: state.flavour,
    smellOptions: state.smell,
    viscosityOptions: state.viscosity,
    phOptions: state.ph_value,
    emulsionCapacityOptions: state.emulsionCapacity,
    emulsionStabilityOptions: state.emulsionStability,
    hlbOptions: state.hlb,
    freezingPointOptions: state.freezingPoint,
    zetaPotentialOptions: state.zetaPotential,
    whcOptions: state.whc,
    ohcOptions: state.ohc,
    antioxidantActivityOptions: state.antioxidantActivity,
    titrableAcidityOptions: state.titrableAcidity,
    relativeSweetnessOptions: state.relativeSweetness,
    glycemixIndexOptions: state.glycemixIndex,
    productCategoryOptions: state.product_category,
    foodCategoryOptions: state.food_category,
    plantPartNameOptions: state.plant_part_name,
    plantFormNameOptions:state.plants_form_name,
    titrableAcidityVal:state.titrableAcidity,
    chelatingActivityVal:state.chelatingAcidity,
    plantScientificNameOptions:state.plantScientificName
  });
 

const suggestedReplacementRecords = GetSuggestedFilteredReplacementsData(suggestedReplacementData, {
    search: state.search,
    functionalityOptions: state.functionalities,
    flavourOptions: state.flavour,
    smellOptions: state.smell,
    viscosityOptions: state.viscosity,
    phOptions: state.ph_value,
    emulsionCapacityOptions: state.emulsionCapacity,
    emulsionStabilityOptions: state.emulsionStability,
    hlbOptions: state.hlb,
    freezingPointOptions: state.freezingPoint,
    zetaPotentialOptions: state.zetaPotential,
    whcOptions: state.whc,
    ohcOptions: state.ohc,
    antioxidantActivityOptions: state.antioxidantActivity,
    titrableAcidityOptions: state.titrableAcidity,
    relativeSweetnessOptions: state.relativeSweetness,
    glycemixIndexOptions: state.glycemixIndex
  });

  let filterExist = false;
  if (state.functionalityOptions && state.functionalityOptions.length) {
    filterExist = true;
    if(state.functionalities.includes("Emulsifier")){
      if (state.emulsionCapacityOptions && state.emulsionCapacityOptions.length) {
        filterExist = true;
      } else if(state.emulsionStabilityOptions && state.emulsionStabilityOptions.length) {
        filterExist = true;
      } else if(state.phOptions && state.phOptions.length) {
        filterExist = true;
      } else if(state.hlbOptions && state.hlbOptions.length) {
        filterExist = true;
      } else if(state.freezingPointOptions && state.freezingPointOptions.length) {
        filterExist = true;
      } else if(state.zetaPotentialOptions && state.zetaPotentialOptions.length) {
        filterExist = true;
      }
    } else if(["Stabilizer", "Stabiliser"].some((val) => state.functionalities.includes(val))){
      if (state.emulsionStabilityOptions && state.emulsionStabilityOptions.length) {
        filterExist = true;
      } else if(state.whcOptions && state.whcOptions.length) {
        filterExist = true;
      } else if(state.phOptions && state.phOptions.length) {
        filterExist = true;
      } else if(state.freezingPointOptions && state.freezingPointOptions.length) {
        filterExist = true;
      }
    } else if(state.functionalities.includes("Antioxidant")){
      if (state.antioxidantActivityOptions && state.antioxidantActivityOptions.length) {
        filterExist = true;
      } else if(state.phOptions && state.phOptions.length) {
        filterExist = true;
      } else if(state.freezingPointOptions && state.freezingPointOptions.length) {
        filterExist = true;
      }
    } else if(state.functionalities.includes("Acidity regulator")){
      if (state.titrableAcidityOptions && state.titrableAcidityOptions.length) {
        filterExist = true;
      } else if(state.phOptions && state.phOptions.length) {
        filterExist = true;
      } else if(state.freezingPointOptions && state.freezingPointOptions.length) {
        filterExist = true;
      }
    } else if(state.functionalities.includes("Thickener")){
      if (state.viscosityOptions && state.viscosityOptions.length) {
        filterExist = true;
      } else if(state.whcOptions && state.whcOptions.length) {
        filterExist = true;
      } else if(state.ohcOptions && state.ohcOptions.length) {
        filterExist = true;
      } else if(state.freezingPointOptions && state.freezingPointOptions.length) {
        filterExist = true;
      }
    } else if(state.functionalities.includes("Bulking agent")){
      if (state.viscosityOptions && state.viscosityOptions.length) {
        filterExist = true;
      } else if(state.whcOptions && state.whcOptions.length) {
        filterExist = true;
      } else if(state.ohcOptions && state.ohcOptions.length) {
        filterExist = true;
      } else if(state.freezingPointOptions && state.freezingPointOptions.length) {
        filterExist = true;
      }
    } else if(state.functionalities.includes("Sweetener")){
      if (state.phOptions && state.phOptions.length) {
        filterExist = true;
      } else if(state.relativeSweetnessOptions && state.relativeSweetnessOptions.length) {
        filterExist = true;
      } else if(state.glycemixIndexOptions && state.glycemixIndexOptions.length) {
        filterExist = true;
      } else if(state.freezingPointOptions && state.freezingPointOptions.length) {
        filterExist = true;
      }
    }
  }
  if (state.productCategoryOptions && state.productCategoryOptions.length) {
    filterExist = true;
  }
  if (state.foodCategoryOptions && state.foodCategoryOptions.length) {
    filterExist = true;
  }
  // else if (state.smellOptions && state.smellOptions.length) {
  //   filterExist = true;
  // } else if (state.flavourOptions && state.flavourOptions.length) {
  //   filterExist = true;
  // } else if (state.viscosityOptions && state.viscosityOptions.length) {
  //   filterExist = true;
  // } else if (state.phOptions && state.phOptions.length) {
  //   filterExist = true;
  // }
  return (
    <>
      <section className="search-banner searchBg">
        <div className="container-fluid">
          <div className="d-flex mb-4">
            <Link
              to={`/productDetail/${params.product_id}`}
              className="backBtn"
              onClick={() => {
                // dispatch(setProductTabMenu('product-ingredients')); 
                dispatch(setProductTabMenu('project-report')); 
                dispatch(setProductFormulationsTabMenu('formulation-ingredients'));
            
            }}
            >
              <i className="fa-solid fa-angle-left me-2" /> Back
            </Link>
          </div>
          <div className="searchHeading d-flex flex-wrap mb-3">
            <div className="text-capitalize searchText">
              {DecodeEntities(state.productName.toLowerCase())}
            </div>
            <span className="text-capitalize">
              {state.productCategory.toLowerCase()}
            </span>
          </div>
        {!initialRender && (<>
          <CheckBoxData
            selected={state.selectedIngredients}
            ingredients={ingredients}
            submit={setIngredients}
          />
            <div className="row">
            <div className="col-sm-12">
              <div className="adIngredients">
                <span
                  className="addADDItive cursor-pointer"
                  onClick={openAddIngredientModal}
                >
                  <img className="me-1" src={Images.PlusGreenSvg} />
                  Add Ingredients
                </span>
              </div>
            </div>
          </div>
        </>)}
          
          {/*<a href="edit-ingredients.html" className="btn-primary searchBtn searchBtn1 padd50">Show More</a>*/}

        
        </div>
      </section>
      <section className="searchResults">
        <div className="container-fluid">
          <div className="row">
            <div
              className={`col-sm-3 searchLeft ${
                state.hideFilters ? 'visually-hidden' : ''
              } ${filterExist ? '' : 'display-none'}`}
            >
              <div className="filterHeading">
                <span
                  className="filterToggle ToggleIcon cursor-pointer"
                  onClick={() => toggleValue('hideFilters')}
                >
                  <img src={Images.LeftIconSvg} className="me-2" /> Filters
                </span>
                <span>
                  <img src={Images.ToggleIconSvg} className="ms-2" />
                </span>
              </div>

              <div className="searchCardBox">
                <MultiSelectOption
                  selected={state.functionalities}
                  title={'Functionalities'}
                  placeholder={'Select Functionalities'}
                  name="functionalities"
                  onChange={handleSelect}
                  options={state.functionalityOptions}
                  className="multi-form-select"
                />

                {/* <MultiSelectOption
                  selected={state.smell}
                  title={'Smell'}
                  placeholder={'Select Smell'}
                  name="smell"
                  onChange={handleSelect}
                  options={state.smellOptions}
                  className="multi-form-select"
                />

                <MultiSelectOption
                  selected={state.flavour}
                  title={'Flavour'}
                  placeholder={'Select Flavour'}
                  name="flavour"
                  onChange={handleSelect}
                  options={state.flavourOptions}
                  className="multi-form-select"
                /> */}

                {(["Thickener","Bulking agent"].some(value => state.functionalities.includes(value))) && <MultiSelectOption
                  selected={state.viscosity}
                  title={'Viscosity'}
                  placeholder={'Select Viscosity'}
                  name="viscosity"
                  onChange={handleSelect}
                  options={state.viscosityOptions}
                  className="multi-form-select"
                />}

                {(["Emulsifier","Stabilizer", "Stabiliser","Antioxidant","Acidity regulator","Sweetener"].some(value => state.functionalities.includes(value))) &&<MultiSelectOption
                  selected={state.ph_value}
                  title={'pH'}
                  placeholder={'Select pH'}
                  name="ph_value"
                  onChange={handleSelect}
                  options={state.phOptions}
                  className="multi-form-select"
                />}

                {(["Emulsifier","Stabilizer", "Stabiliser","Antioxidant","Acidity regulator","Thickener","Bulking agent","Sweetener"].some(value => state.functionalities.includes(value))) && <MultiSelectOption
                  selected={state.freezingPoint}
                  title={'Freezing Point'}
                  placeholder={'Select Freezing Point'}
                  name="freezingPoint"
                  onChange={handleSelect}
                  options={state.freezingPointOptions}
                  className="multi-form-select"
                />}

              {(["Thickener","Bulking agent","Stabilizer", "Stabiliser"].some(value => state.functionalities.includes(value))) && <MultiSelectOption
                  selected={state.whc}
                  title={'WHC'}
                  placeholder={'Select WHC'}
                  name="whc"
                  onChange={handleSelect}
                  options={state.whcOptions}
                  className="multi-form-select"
                />}

              {(["Thickener","Bulking agent"].some(value => state.functionalities.includes(value))) && <MultiSelectOption
                  selected={state.ohc}
                  title={'OHC'}
                  placeholder={'Select OHC'}
                  name="ohc"
                  onChange={handleSelect}
                  options={state.ohcOptions}
                  className="multi-form-select"
                />}

                {state.functionalities.includes("Emulsifier") && <MultiSelectOption
                  selected={state.emulsionCapacity}
                  title={'Emulsion Capacity'}
                  placeholder={'Select Emulsion Capacity'}
                  name="emulsionCapacity"
                  onChange={handleSelect}
                  options={state.emulsionCapacityOptions}
                  className="multi-form-select"
                />}

                {(["Emulsifier","Stabilizer", "Stabiliser"].some(value => state.functionalities.includes(value))) && <MultiSelectOption
                  selected={state.emulsionStability}
                  title={'Emulsion Stability'}
                  placeholder={'Select Emulsion Stability'}
                  name="emulsionStability"
                  onChange={handleSelect}
                  options={state.emulsionStabilityOptions}
                  className="multi-form-select"
                />}

                {state.functionalities.includes("Emulsifier") &&
                 <MultiSelectOption
                  selected={state.hlb}
                  title={'HLB'}
                  placeholder={'Select HLB'}
                  name="hlb"
                  onChange={handleSelect}
                  options={state.hlbOptions}
                  className="multi-form-select"
                />}

                {state.functionalities.includes("Emulsifier") && <MultiSelectOption
                  selected={state.zetaPotential}
                  title={'Zeta Potential'}
                  placeholder={'Select Zeta Potential'}
                  name="zetaPotential"
                  onChange={handleSelect}
                  options={state.zetaPotentialOptions}
                  className="multi-form-select"
                />}

                {state.functionalities.includes("Antioxidant") && <MultiSelectOption
                  selected={state.antioxidantActivity}
                  title={'Antioxidant Activity'}
                  placeholder={'Select Antioxidant Activity'}
                  name="antioxidantActivity"
                  onChange={handleSelect}
                  options={state.antioxidantActivityOptions}
                  className="multi-form-select"
                />}
                {/* {state.functionalities.includes("Acidity regulator") && <MultiSelectOption
                  selected={state.titrableAcidity}
                  title={'Titrable Acidity'}
                  placeholder={'Select Titrable Acidity'}
                  name="titrableAcidity"
                  onChange={handleSelect}
                  options={state.titrableAcidityOptions}
                  className="multi-form-select"
                />} */}
                
                {state.functionalities.includes("Sweetener") && <MultiSelectOption
                  selected={state.relativeSweetness}
                  title={'Relative Sweetness'}
                  placeholder={'Select Relative Sweetness'}
                  name="relativeSweetness"
                  onChange={handleSelect}
                  options={state.relativeSweetnessOptions}
                  className="multi-form-select"
                />}
                
                {state.functionalities.includes("Sweetener") && <MultiSelectOption
                  selected={state.glycemixIndex}
                  title={'Glycemic Index'}
                  placeholder={'Select Glycemic Index'}
                  name="glycemixIndex"
                  onChange={handleSelect}
                  options={state.glycemixIndexOptions}
                  className="multi-form-select"
                />}

                <MultiSelectOption
                  selected={state.product_category}
                  title={'Product Category'}
                  placeholder={'Select Product Category'}
                  name="product_category"
                  onChange={handleSelect}
                  options={state.productCategoryOptions}
                  className="multi-form-select"
                />

                <MultiSelectOption
                  selected={state.food_category}
                  title={'Food Category'}
                  placeholder={'Select Food Category'}
                  name="food_category"
                  onChange={handleSelect}
                  options={state.foodCategoryOptions}
                  className="multi-form-select"
                />

                 {
                  !location.pathname.includes('addsearchReplacement') ?
                  <>
                    <MultiSelectOption
                  selected={state.plant_part_name}
                  title={'Plant Part'}
                  placeholder={'Select Plant Part Name'}
                  name="plant_part_name"
                  onChange={handleSelect}
                  options={state.plantPartNameOptions}
                  className="multi-form-select"
                /> 
             

                 <MultiSelectOption
                  selected={state.plants_form_name}
                  title={'Plant Form'}
                  placeholder={'Select Plant Form Name'}
                  name="plants_form_name"
                  onChange={handleSelect}
                  options={state.plantFormNameOptions}
                  className="multi-form-select"
                /> 
                <MultiSelectOption
                  selected={state.plantScientificName}
                  title={'Scientific Name'}
                  placeholder={'Select Scientific Name'}
                  name="plantScientificName"
                  onChange={handleSelect}
                  options={state.plantScientificNameOptions}
                  className="multi-form-select"
                /> 
                  </>
                  :''}
              </div>
            </div>
      <div className="col searchRight">
        {
          initialRender ? (<>
           <SearchedReplacements
              hideFilters={state.hideFilters && filterExist}
              addReplacementToList={addReplacementToList}
              deleteReplacementToList={deleteReplacementToList}
              records={ state.search || state.food_category.length  ? replacementRecords : replacementRecords.slice(0, 10)}
              search={searchByName}
              encryptedProductId={params.product_id}
              toggleFilters={() => toggleValue('hideFilters')}
            />
          
          </>) :(<>
            <SearchedReplacements
              hideFilters={state.hideFilters && filterExist}
              addReplacementToList={addReplacementToList}
              deleteReplacementToList={deleteReplacementToList}
              records={replacementRecords}
              search={searchByName}
              encryptedProductId={params.product_id}
              toggleFilters={() => toggleValue('hideFilters')}
            />
          
          </>)
        }
              {!initialRender && (
                  <SearchedReplacementsSuggestions 
                  records={suggestedReplacementRecords}
                  encryptedProductId={params.product_id}
                  addReplacementToList={addReplacementToList}
                  deleteReplacementToList={deleteReplacementToList}
                  hideFilters={state.hideFilters && filterExist}
                  toggleFilters={() => toggleValue("hideFilters")}
                />
              )  }
            
            </div>
          </div>
        </div>
      </section>
    </>
  );
};

interface MultiOptionProps {
  onChange: Function;
  value: number[] | string[] | null;
  options: number[] | string[] | null;
  title: string;
  classname?: string;
}

const MultiSelectOption = (props: MultiOptionProps) => {
  const { title, options, ...otherProps } = props;
  if (!(options && options.length > 0)) {
    return null;
  }

  return (
    <>
      <div className="form-outline mb-4 formInput">
        <label className="form-label">{title}</label>
        <MultipleSelect {...otherProps} options={options} />
      </div>
    </>
  );
};
