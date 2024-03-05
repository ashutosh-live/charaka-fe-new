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
  updateIngredients,
  linkProductIngredient,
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
import { ADD_INGREDIENTS, LINK_INGREDIENT } from '../../components/DialogComponents';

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
  loading:boolean;
}

export const IngredientReplacementList = () => {
  const dispatch = useAppDispatch();
  const params = useParams();
  const navigate = useNavigate();
  const productId  = +(params?.product_id || 0);
  const location = useLocation();
  const getLocation = location.pathname;
  const additiveId = +(params?.additive_id || 0 )


  const [initialRender, setInitialRender] = useState(false);
  const [ingredientsList,setIngredientsList] = useState(false)
  const [searchIngredients,setSearchIngredients] = useState('')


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
    loading: false,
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

  const startLoading = () => {
    setState((prevState) => ({ ...prevState, loading: true }));
  };

  const stopLoading = () => {
    setState((prevState) => ({ ...prevState, loading: false }));
  };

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
        const fetchIngrediant =state?.ingredientData.find((el)=> el.id == additiveId)
        const firstWord = fetchIngrediant && fetchIngrediant.additive_name.split(' ')[0];
         if(firstWord?.length)
         {
            setSearchIngredients(firstWord)
            setIngredientsList(true)
         }
        await GetReplacementFromApi(additiveIdsNotNull);
        if(location.pathname.includes('ingredientReplacementlist')){
          startLoading()
           await dispatch(getPlantPreparationReplacementData(productId, {
            keyword: firstWord},async(response: any)=>{
              const { status }= response
             if(!!status)
             {
              stopLoading()
             }
            }));
        }else{
          await dispatch(getSearchReplacementTagsData(productId, { additivesId: additiveIdsNotNull,orderBy:'id' }));
          await dispatch(getSuggestedSearchReplacementData(productId,{additivesId: additiveIdsNotNull}));
        }
      }
    }

    if (getLocation.includes("ingredientReplacementlist")) {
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

  useEffect(() => {
    if (productData && productData.id === productId) {
      if (currentUser && currentUser.id !== productData.user_id) {
        dispatch(
          pushAlertMessage({ type: 'error', message: 'permission.denied' })
        );
        navigate('/', { replace: true });
      }
    }
  }, [productData]);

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
        if(projectSettings && projectSettings.length && fetchProjectSettings(projectSettings)) {
          await dispatch(
            getSearchReplacementTagsData(productId, { additivesId: additivesIds ,orderBy:'plant_extraction_id'})
          );
        } else {
          await dispatch(
            getSearchReplacementData(productId, { additivesId: additivesIds })
          );
        }
        if(location.pathname.includes('ingredientReplacementlist')){
          await dispatch(getPlantPreparationReplacementData(productId, {
            keyword: state.search,
            }));
        }else{
          await dispatch(
            getSearchReplacementTagsData(productId, { additivesId: additivesIds ,orderBy:'plant_extraction_id'}));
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
  
  const linkIngredient = async (id: number,plantName:string,plant_extraction_id:number) => {
    dispatch(
        openDialog({
          config: LINK_INGREDIENT,
          options: {
            confirmationText: `Do you want to link ${searchIngredients} and ${plantName}?`,
            submit: async () => {
              closeDialogBox();
              await dispatch(startAnimation());
              await dispatch(
                linkProductIngredient({
              additive_name: plantName,
              additiveId,
              productId: productId,
              plant_extraction_id
               })
             );
              await dispatch(stopAnimation());
              navigate(`/productDetail/${productId}`)
            },
          },
        })
      );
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
    const foodCategoryOptionsArr = [...(ReplacementOptions(replacementData).foodCategoryOptions)]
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
      foodCategoryOptions: [...foodCategoryOptionsArr.filter((item, index) => foodCategoryOptionsArr.indexOf(item) === index)]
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
    if(location.pathname.includes('ingredientReplacementlist')){
      const findIngredients = search ? search : searchIngredients
      await dispatch(startAnimation());
      await dispatch(getPlantPreparationReplacementData(productId, {
        keyword: findIngredients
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
              onClick={() => {dispatch(setProductTabMenu('product-ingredients')); 
              // dispatch(setProductFormulationsTabMenu('formulation-ingredients'));
              dispatch(setProductFormulationsTabMenu('project-report'));
            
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

            
            </div>
    
      <div className="col searchRight">
        {
          initialRender ? (<>
           <SearchedReplacements
              hideFilters={state.hideFilters && filterExist}
              addReplacementToList={addReplacementToList}
              deleteReplacementToList={deleteReplacementToList}
              linkIngredient={linkIngredient}
              records={ state.search ? replacementRecords : replacementRecords.slice(0, 20)}
              search={searchByName}
              encryptedProductId={params.product_id}
              toggleFilters={() => toggleValue('hideFilters')}
              searchIngredients={searchIngredients}
              ingredientsList={ingredientsList}
              loading={state.loading}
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
              searchIngredients={searchIngredients}
              ingredientsList={ingredientsList}
              loading={state.loading}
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

