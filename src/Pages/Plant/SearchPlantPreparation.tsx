import { Link, useLocation, useNavigate, useParams } from "react-router-dom";
import { useAppDispatch, useAppSelector } from "../../hooks";
import React, { useEffect, useState } from "react";
import { DecodeEntities, GetCategoryName, GetFilteredPlantPreparations, NavigateWithToaster, getFoodCategoryId, getProductCategoryId } from "../../helper";
import { SearchedPlantPreparation } from "../../components/Plant";
import { closeDialog, getSearchedPlantPreparationData, linkProductIngredient, openDialog, setProductFormulationsTabMenu, setProductTabMenu, startAnimation, stopAnimation } from "../../slices";
import { LINK_INGREDIENT } from "../../components/DialogComponents";
import Select, { MultipleSelect } from "../../components/Select";

interface IObjectKeys {
  [key: string]: any;
}

interface SearchPlantPreparationState extends IObjectKeys {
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
  productCategoryOptions: string[];
  product_category: string[];
  food_category: string[];
  foodCategoryOptions: string[];
}

export interface urlStateInterface  {
  user_product_additive_id: number;
  additive_name: string;
  plant_extraction_id:number;
}
export const SearchPlantPreparation = () => {
  const dispatch = useAppDispatch();
  const params = useParams();
  const navigate = useNavigate();
  const productId = +(params?.product_id || 0);
  const location = useLocation();
  const getLocation = location.pathname;
  const urlState: urlStateInterface | {} | null = location.state || null;
  const productData = useAppSelector((state) => state.product.product);
  const productCategories = useAppSelector(
    (state) => state.productCategories.data
  );
  const { count, rows } = useAppSelector(
    (state) => state.searchReplacement.searchedPlantPreparationData
  );
  const [initialRender, setInitialRender] = useState(false);
  const [state, setState] = useState<SearchPlantPreparationState>({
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
    selectedIngredients: [],
    hideFilters: false,
    search: '',
    searchedIds: [],
    ingredientData: [],
    productCategoryOptions: [],
    product_category: [],
    food_category: [],
    foodCategoryOptions: [],
  });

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

  useEffect(() => {
    async function GetData() {
      await dispatch(startAnimation());
      await dispatch(getSearchedPlantPreparationData(productId, {
        keyword: state.search || (urlState && urlState?.additive_name)
      }));
      await dispatch(stopAnimation());
    }
    GetData();
    setInitialRender(true)
  }, [getLocation, urlState]);

  const searchByName = async (search: string) => {

    if(location.pathname.includes('searchPlantPreparation') || search){
      await dispatch(startAnimation());
      await dispatch(getSearchedPlantPreparationData(productId, {
        keyword: search  || ""
      }, async(response: any) => {
        if (!!response.status) {
       await dispatch(stopAnimation());
        }
      }));
    } else {
      setState({ ...state, search: search});
    }
  };

  const handleLinkToIngredient = async (plantName:string, plant_extraction_id:number, functionalities: any[]) => {
    let selectedFunctionality: any = null;
    if (functionalities.length) {
      selectedFunctionality = functionalities[0].functionality_id;
    }
    dispatch(
        openDialog({
          config: LINK_INGREDIENT,
          options: {
            confirmationText: (<>
              {functionalities.length>0 ? `Please select functionality to link with ${urlState && urlState?.additive_name}`:`Do you want to link ${urlState && urlState?.additive_name} and ${plantName}?`}
                {functionalities.length > 0 && (<div style={{marginTop: '15px'}}>
                  <Select
                    value={selectedFunctionality}
                    placeholder={'Select Functionality'}
                    name="functionality"
                    onChange={(e)=>{
                      console.log(e.target.value)
                      selectedFunctionality = e.target.value;
                    }}
                    options={functionalities.map((functionality)=>({
                      value: functionality.functionality_id,
                      label: functionality.functionality.functionality_name,
                    }))}
                    className="single-form-select"
                  />
                </div>)}
              </>)
            ,
            submit: async () => {
              closeDialogBox();
              await dispatch(startAnimation());
              await dispatch(
                linkProductIngredient({
                  productAdditiveId:urlState && urlState?.user_product_additive_id,
              additive_name: plantName,
              productId: productId,
              plant_extraction_id,
              isPlantLinked:1,
              ...(functionalities.length ? {
                functionality_id: +selectedFunctionality,
                //(document.getElementById('popup-functionality-select') as HTMLSelectElement).value
                } : {}) 
               })
             );
              await dispatch(stopAnimation());
              navigate(`/productDetail/${productId}`)
            },
          },
        })
      );
  };

  const closeDialogBox = () => {
    dispatch(closeDialog());
  };

  const searchedPlantPreparationRecords = GetFilteredPlantPreparations(rows, {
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
          <div className="searchHeading d-flex flex-wrap">
            <div className="text-capitalize searchText">
              {DecodeEntities(state.productName.toLowerCase())}
            </div>
            <span className="text-capitalize">
              {state.productCategory.toLowerCase()}
            </span>
          </div>
        </div>
      </section>
      <section className="searchResults">
        <div className="container-fluid">
          <div className="row">
            <div className="col searchRight">
              <SearchedPlantPreparation
                records={searchedPlantPreparationRecords && searchedPlantPreparationRecords.length > 0 ? searchedPlantPreparationRecords : []}
                search={searchByName}
                encryptedProductId={params.product_id}
                handleLinkToIngredient={handleLinkToIngredient}
                searched_additive_name={urlState && Object.keys(urlState).length > 0 ? urlState?.additive_name : ""}
                searched_data={urlState && Object.keys(urlState).length > 0 ? urlState : {}}
              />
            </div>
          </div>
        </div>
      </section>
    </>
  );
}