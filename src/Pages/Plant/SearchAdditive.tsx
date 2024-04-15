import { Link, useLocation, useNavigate, useParams } from "react-router-dom";
import { useAppDispatch, useAppSelector } from "../../hooks";
import React, { useEffect, useState } from "react";
import { DecodeEntities, GetCategoryName, GetFilteredAdditives, NavigateWithToaster, getFoodCategoryId, getProductCategoryId } from "../../helper";
import { SearchedAdditive } from "../../components/Plant";
import { closeDialog, getSearchedAdditiveData, linkProductIngredientWithAdditive, openDialog, setProductFormulationsTabMenu, setProductTabMenu, startAnimation, stopAnimation } from "../../slices";
import { LINK_INGREDIENT } from "../../components/DialogComponents";
import Select, { MultipleSelect } from "../../components/Select";

interface IObjectKeys {
  [key: string]: any;
}

interface SearchAdditiveState extends IObjectKeys {
  productName: string;
  functionalities: string[];
  functionalityOptions: string[];
  selectedIngredients: number[];
  hideFilters: boolean;
  search: string;
  searchedIds: number[];
}

export interface urlStateAdditiveInterface  {
  user_product_additive_id: number;
  additive_name: string;
}
export const SearchAdditive = () => {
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
  const { page, rowList, totalResultCount } = useAppSelector(
    (state) => state.searchReplacement.searchedAdditiveData
  );
  const [initialRender, setInitialRender] = useState(false);
  const [state, setState] = useState<SearchPlantPreparationState>({
    productName: '',
    productCategory: '',
    cds: [],
    functionalityOptions: [],
    selectedIngredients: [],
    hideFilters: false,
    search: '',
    searchedIds: [],
    ingredientData: [],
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
      await dispatch(getSearchedAdditiveData( { keyword: state.search }));
      await dispatch(stopAnimation());
    }
    GetData();
    setInitialRender(true)
  }, [getLocation, urlState]);

  const searchByName = async (search: string) => {

    if(search){
      await dispatch(startAnimation());
      await dispatch(getSearchedAdditiveData( {keyword: search  || "" }, async(response: any) => {
        if (!!response.status) {
       await dispatch(stopAnimation());
        }
      }));
    } else {
      setState({ ...state, search: search});
    }
  };

  const handleLinkToIngredient = async (additive_name:string, additive_id:number,user_product_additive_id:number) => {

    dispatch(
        openDialog({
          config: LINK_INGREDIENT,
          options: {
            confirmationText: (<>
              {`Do you want to link ${urlState && urlState?.additive_name} and ${additive_name}?`}
                
              </>)
            ,
            submit: async () => {
              closeDialogBox();
              await dispatch(startAnimation());
              await dispatch(
                linkProductIngredientWithAdditive({
              additive_name: additive_name,
              productId: productId,
              additive_id:additive_id,
              productAdditiveId:user_product_additive_id,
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

  const searchedAdditivesRecords = GetFilteredAdditives(rowList, {
    search: state.search,
    functionalityOptions: state.functionalities,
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
              <SearchedAdditive
                records={searchedAdditivesRecords && searchedAdditivesRecords.length > 0 ? searchedAdditivesRecords : []}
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