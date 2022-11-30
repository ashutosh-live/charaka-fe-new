import React, {useEffect, useState} from "react";
import * as Images from "../../assets/images";
import {SearchedReplacements, CheckBoxData} from "../../components/Plant";
import Select, { MultipleSelect, ReactMultiSelectInterface } from "../../components/Select";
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
    DeleteReplacementToList, pushAlertMessage, getSuggestedSearchReplacementData,
} from "../../slices";
import { useAppDispatch, useAppSelector } from "../../hooks";
import {Link, useNavigate, useParams, useSearchParams} from "react-router-dom";
import {
    decryptNumber, GetCategoryName, GetFilteredReplacements, GetSuggestedFilteredReplacementsData, NavigateWithToaster, ReplacementOptions, SuggestedReplacementOptions
} from "../../helper";
import { ADD_INGREDIENTS } from "../../components/DialogComponents";
import _ from "lodash";
import { SearchedReplacementsSuggestions } from "../../components/Plant/SearchReplacement/SearchedReplacementSuggestions";

interface IObjectKeys {
    [key: string]: any;
}

interface SearchReplacementState extends IObjectKeys {
    productName: string;
    productCategory: string;
    functionalities: string[];
    functionalityOptions: string[];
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
}

export const SearchReplacement = () => {
    const dispatch = useAppDispatch();
    const params = useParams();
    const navigate = useNavigate();
    const productId = decryptNumber(params.product_id);
    if(isNaN(productId)){
        return(<NavigateWithToaster  message={"product.invalidId"} type={'error'} to={'/'} replace={true}/>);
    }

    const [searchParams, setSearchParams] = useSearchParams();
    let selectedIds = [] as number[], selectedData = searchParams && searchParams.get('selected');
    if (selectedData) {
        selectedIds = selectedData.split(",").map((id: string) => parseInt(id));
    }

    const [state, setState] = useState<SearchReplacementState>({
        productName: "",
        productCategory: "",
        functionalities: [],
        functionalityOptions: [],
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
        search: "",
        searchedIds: [],
        ingredientData: []
    });

    const currentUser  = useAppSelector((state) => state.auth.userDetails);
    const productData = useAppSelector((state) => state.product.product);
    const productCategories = useAppSelector((state) => state.productCategories.data);
    const { ingredients } = useAppSelector((state) => state.ingredients);
    const { count: totalRecords, rows: replacementData } = useAppSelector((state) => state.searchReplacement.searchReplacements);
    const { count: totalSuggestedRecords, rows: suggestedReplacementData } = useAppSelector((state) => state.searchReplacement.suggestedSearchReplacements);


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
            if(currentUser && currentUser.id !== productData.user_id){
                dispatch(pushAlertMessage({type: "error", message: "permission.denied"}))
                navigate('/', {replace: true});
            }
        }
    }, [productData]);


    useEffect(() => {
        setState(prevState => ({...prevState, ingredientData: ingredients}))
    }, [ingredients]);

    useEffect(() => {
        async function GetData() {
            await dispatch(startAnimation());
            await GetReplacementFromApi(state.selectedIngredients);
            await dispatch(stopAnimation());
        }
        GetData();
    }, [state.ingredientData || state.selectedIngredients]);

    const GetReplacementFromApi = async (selectedIngredients: number[] = state.selectedIngredients, ingredients: IngredientInterface[] = state.ingredientData) =>{
        let additivesIds: number[] = [];
        ingredients && ingredients.map(({additive_id, id})=>{
            if(selectedIngredients.includes(id) && additive_id){
                additivesIds.push(additive_id);
            }
        });
        additivesIds = _.uniq(additivesIds);
        if(state.searchedIds && additivesIds && !(_.isEqual(state.searchedIds.sort(), additivesIds.sort()))){
            if(additivesIds.length > 0){
                await dispatch(getSearchReplacementData(productId,{additivesId: additivesIds}));
                await dispatch(getSuggestedSearchReplacementData(productId,{additivesId: additivesIds}));
            } else {
                await dispatch(setDefaultSearchReplacementData());
            }
            setState(prevState => ({...prevState, searchedIds: additivesIds}));
        }
    }

    const addReplacementToList = async (extractionId: number) =>{
        await dispatch(startAnimation());
        await dispatch(AddReplacementToList(productId, extractionId));
        await dispatch(stopAnimation());
    }

    const deleteReplacementToList = async (plantAdditiveReplacementId: number) =>{
        await dispatch(startAnimation());
        await dispatch(DeleteReplacementToList(productId, plantAdditiveReplacementId));
        await dispatch(stopAnimation());
    }

    const navigateToDashboard = () => {
        navigate('/', {replace: true});
    }

    useEffect(() => {
        setReplacementData();
    }, [replacementData, suggestedReplacementData]);


    const setReplacementData = () => {
        setState(prevState => ({...prevState, smellOptions : [...(ReplacementOptions(replacementData)).smellOptions, ...SuggestedReplacementOptions(suggestedReplacementData).smellOptions], viscosityOptions: [...(ReplacementOptions(replacementData)).viscosityOptions, ...SuggestedReplacementOptions(suggestedReplacementData).viscosityOptions], functionalityOptions: [...(ReplacementOptions(replacementData)).functionalityOptions, ...SuggestedReplacementOptions(suggestedReplacementData).functionalityOptions], flavourOptions: [...(ReplacementOptions(replacementData)).flavourOptions, ...SuggestedReplacementOptions(suggestedReplacementData).flavourOptions], phOptions: [...(ReplacementOptions(replacementData)).phOptions, ...SuggestedReplacementOptions(suggestedReplacementData).phOptions]}));
    }

    useEffect(() => {
        setProductData();
    }, [productData]);

    const setProductData = () => {
        if (productData) {
            const {product_name, product_category_id} = productData;
            setState(prevState => ({
                ...prevState,
                productName: product_name, productCategory: GetCategoryName(product_category_id, productCategories)
            }));
        }
    }

    const handleSelect = (e: ReactMultiSelectInterface) => {
        const {name, value} = e.target;
        setState({...state, [name]: value});
    }

    const toggleValue = (name: any) => {
        setState({...state, [name]: !state[name]});
    }

    const setIngredients = async (selected: number[]) => {
        await setSearchParams({selected: selected.join(",")});
        await setState(prevProps => ({...prevProps, selectedIngredients: selected}));
        await dispatch(startAnimation());
        await GetReplacementFromApi(selected);
        await dispatch(stopAnimation());
    }

    const searchByName = (search: string) =>{
        setState({...state, search: search});
    }

    const openAddIngredientModal = () => {
        dispatch(openDialog({
            config: ADD_INGREDIENTS,
            options: {
                submit: async (tags: string[]) => {
                    if (tags.length > 0) {
                        let formData = new FormData();
                        formData.append(`ingredients`, tags.join(","));
                        formData.append("addIngredient", "true");
                        await dispatch(startAnimation());
                        await dispatch(saveIngredients(productId, formData, true, setNewIngredient));
                        await dispatch(stopAnimation());
                        closeDialogBox();
                    }
                },
                defaultTags: [],
                existingTags: []
            }
        }));
    }

    const setNewIngredient = (newIngredients: IngredientInterface[]) =>{
        const ids = newIngredients && newIngredients.map((ingredient: IngredientInterface)=> ingredient.id);
        setIngredients([...state.selectedIngredients,...ids]);
    }

    const closeDialogBox = () =>{
        dispatch(closeDialog());
    }


    const replacementRecords = GetFilteredReplacements(replacementData, {
        search: state.search,
        functionalityOptions: state.functionalities,
        flavourOptions: state.flavour,
        smellOptions: state.smell,
        viscosityOptions: state.viscosity,
        phOptions: state.ph_value
    });

    const suggestedReplacementRecords = GetSuggestedFilteredReplacementsData(suggestedReplacementData, {
        search: state.search,
        functionalityOptions: state.functionalities,
        flavourOptions: state.flavour,
        smellOptions: state.smell,
        viscosityOptions: state.viscosity,
        phOptions: state.ph_value
    });

    let filterExist = false;
    if(state.functionalityOptions && state.functionalityOptions.length){
        filterExist = true
    } else if(state.smellOptions && state.smellOptions.length){
        filterExist = true
    } else if(state.flavourOptions && state.flavourOptions.length){
        filterExist = true
    } else if(state.viscosityOptions && state.viscosityOptions.length){
        filterExist = true
    } else if(state.phOptions && state.phOptions.length){
        filterExist = true
    }

    return(
        <>
            <section className="search-banner searchBg">
                <div className="container">
                    <div className="d-flex mb-4">
                        <Link to={`/productDetail/${params.product_id}`} className="backBtn">
                            <i className="fa-solid fa-angle-left me-2"/> Back
                        </Link>
                    </div>
                    <div className="searchHeading d-flex flex-wrap mb-3">
                        <div className="text-capitalize searchText">{state.productName.toLowerCase()}</div>
                        <span className="text-capitalize">{state.productCategory.toLowerCase()}</span>
                    </div>

                    <CheckBoxData selected={state.selectedIngredients}
                                  ingredients={ingredients}
                                  submit={setIngredients}/>
                    {/*<a href="edit-ingredients.html" className="btn-primary searchBtn searchBtn1 padd50">Show More</a>*/}


                    <div className="row">
                        <div className="col-sm-12">
                            <div className="adIngredients">
                                <span className="addADDItive cursor-pointer" onClick={openAddIngredientModal}>
                                    <img className="me-1" src={Images.PlusGreenSvg}/>
                                    Add Ingredients
                                </span>
                            </div>
                        </div>
                    </div>

                </div>
            </section>

            <section className="searchResults">
                <div className="container">
                    <div className="row">
                        <div className={`col-sm-3 searchLeft ${state.hideFilters ? 'visually-hidden' : ''} ${filterExist ? '' : 'display-none'}`}>
                            <div className="filterHeading">
                                <span className="filterToggle ToggleIcon cursor-pointer"
                                      onClick={() => toggleValue("hideFilters")}>
                                    <img src={Images.LeftIconSvg} className="me-2"/> Filters
                                </span>
                                <span>
                                    <img src={Images.ToggleIconSvg} className="ms-2"/>
                                </span>
                            </div>

                            <div className="searchCardBox">
                                <MultiSelectOption selected={state.functionalities}
                                                   title={"Functionalities"}
                                                   placeholder={"Select Functionalities"}
                                                   name="functionalities"
                                                   onChange={handleSelect}
                                                   options={state.functionalityOptions}
                                                   className="multi-form-select"/>


                                <MultiSelectOption selected={state.smell}
                                                   title={"Smell"}
                                                   placeholder={"Select Smell"}
                                                   name="smell"
                                                   onChange={handleSelect}
                                                   options={state.smellOptions}
                                                   className="multi-form-select"/>

                                <MultiSelectOption selected={state.flavour}
                                                   title={"Flavour"}
                                                   placeholder={"Select Flavour"}
                                                   name="flavour"
                                                   onChange={handleSelect}
                                                   options={state.flavourOptions}
                                                   className="multi-form-select"/>

                                <MultiSelectOption selected={state.viscosity}
                                                   title={"Viscosity"}
                                                   placeholder={"Select Viscosity"}
                                                   name="viscosity"
                                                   onChange={handleSelect}
                                                   options={state.viscosityOptions}
                                                   className="multi-form-select"/>

                                <MultiSelectOption selected={state.ph_value}
                                                   title={"pH"}
                                                   placeholder={"Select pH"}
                                                   name="ph_value"
                                                   onChange={handleSelect}
                                                   options={state.phOptions}
                                                   className="multi-form-select"/>
                            </div>
                        </div>
                        <SearchedReplacements hideFilters={state.hideFilters && filterExist}
                                              addReplacementToList={addReplacementToList}
                                              deleteReplacementToList={deleteReplacementToList}
                                              records={replacementRecords}
                                              search={searchByName}
                                              encryptedProductId={params.product_id}
                                              toggleFilters={() => toggleValue("hideFilters")}/>
                        <div className={`${replacementRecords.length ? 'd-block': 'd-block'}`}>
                                    <SearchedReplacementsSuggestions 
                                        records={suggestedReplacementRecords}
                                        encryptedProductId={params.product_id}
                                        addReplacementToList={addReplacementToList}
                                        deleteReplacementToList={deleteReplacementToList}
                                        hideFilters={state.hideFilters && filterExist}
                                        toggleFilters={() => toggleValue("hideFilters")}
                                    />
                        </div>

                    </div>
                </div>
            </section>
        </>
    )
}

interface MultiOptionProps {
    onChange: Function;
    value: number[] | string[] | null;
    options: number[] | string[] | null;
    title: string;
    classname?: string;
}

const MultiSelectOption = (props: MultiOptionProps) =>{

    const {title, options, ...otherProps} = props;
    if(!(options && options.length > 0)){
        return null;
    }


    return(
        <>
            <div className="form-outline mb-4 formInput">
                <label className="form-label">{title}</label>
                <MultipleSelect {...otherProps} options={options}/>
            </div>
        </>
    )
}