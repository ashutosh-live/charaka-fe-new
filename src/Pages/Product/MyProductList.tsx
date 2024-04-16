import React, { useEffect, useState } from "react";
import InfiniteScroll from 'react-infinite-scroll-component';
import { deleteProduct, getProducts, ProductInterface, openDialog, closeDialog, ProductCategoryInterface, getProductCategories, USERS_ROLES_CHARAKA_ADMIN, setProductTabMenu, setProductFormulationsTabMenu } from "../../slices";
import { useAppDispatch, useAppSelector } from "../../hooks";
import { CONFIRMATION_BOX } from "../../components/DialogComponents";
import { Camelize, encrypt, GetCategoryName, GetCategoryOption, GetFoodCategoryOption, Loader, S3ProductImage } from "../../helper";
import * as Images from "../../assets/images";
import { Link } from "react-router-dom";
import Switch from "react-switch";
import { DecodeEntities } from '../../helper'
import Select, {  ReactSelectInterface } from "../../components/Select";
import { getFoodCategories } from "../../slices/foodCategory";

export interface productStateInterfaceType{
    productCategory : number |null;
    foodCategory : number |null
    
}
export const MyProductList = () => {
    const dispatch = useAppDispatch();
    const [search, setSearch] = useState<string>("");
    const [hideTest, setHideTest] = useState<boolean>(false);
    const [loading, setLoading] = useState<boolean>(false);
    const [state, setState] = useState<productStateInterfaceType>({
        productCategory: null,
        foodCategory: null ,
      });
      

    const userDetails = useAppSelector((state) => state.auth.userDetails);
    useEffect(() => {
        async function getData() {
            await setLoading(true);
            await dispatch(getProductCategories());
            await dispatch(getFoodCategories());
            await dispatch(getProducts({ page: 1, limit: 10,...(state.productCategory ? {productCategory :state.productCategory} :null),...(state.foodCategory ? {foodCategory :state.foodCategory} :null) ,hasSearched: true, ...((userDetails as any).roleIds.includes(USERS_ROLES_CHARAKA_ADMIN) ? {isTest: false} : (hideTest ? {isTest: false} : null)) }));
            await setLoading(false);
        }
        if (!search && userDetails) {
            getData();
        }
    }, [search, userDetails])

    const productCategories = useAppSelector((state) => state.productCategories.data);
    const foodCategories = useAppSelector((state) => state.foodCategories.data);
    const [activeFilter, setActiveFilter] = useState<boolean>(false)
    const [isCharakAdmin, setIsCarakAdmin] = useState(false);
    useEffect(() => {
        if (userDetails) {
            setIsCarakAdmin(userDetails.roleIds.includes(USERS_ROLES_CHARAKA_ADMIN))
        }
    }, [userDetails])

    const { rows: products, count: totalProducts, currentPage } = useAppSelector((state) => state.product.products);
    const filterCategoryOption =  GetCategoryOption(productCategories);
    const foodCategoryOptions = GetFoodCategoryOption(foodCategories);
  
    const loadNextData = () => {
        let keyword = search ? search : undefined;
        setTimeout(() => {
            dispatch(getProducts({ keyword, page: currentPage + 1,...(state.productCategory ? {productCategory :state.productCategory} :null),...(state.foodCategory ? {foodCategory :state.foodCategory} :null), limit: 10, hasSearched: false, ...(isCharakAdmin ? {isTest: false} : (hideTest ? {isTest: false} : null)) }));
            // dispatch(getProducts({ keyword, page: currentPage + 1, limit: 10, hasSearched: false,  }));
        }, 500);
    }

    const deleteProductItem = (id: number, productName: string) => {
        dispatch(openDialog({
            config: CONFIRMATION_BOX,
            options: {
                confirmationText: `Are you sure you want to delete product (${productName})?`,
                submit: () => softDelete(id)
            }
        }));
    }

    const softDelete = (id: number) => {
        dispatch(deleteProduct({ id: id }));
        dispatch(closeDialog());
    }

    const handleChange = (event: React.ChangeEvent<HTMLInputElement>) => {
        const { value } = event.target;
        setSearch(value);
    }

    const handleSearch = async (event: React.FormEvent<HTMLButtonElement>) => {
        event.preventDefault();
        if (search) {
            await setLoading(true);
            await dispatch(getProducts({ keyword: search, page: 1,...(state.productCategory ? {productCategory :state.productCategory} :null),...(state.foodCategory ? {foodCategory :state.foodCategory} :null), limit: 10, hasSearched: true, ...(isCharakAdmin ? {isTest: false} : (hideTest ? {isTest: false} : null))}));
            await setLoading(false);

        }
    }

    const handleSwitch = async (checked: boolean) => {
        setHideTest(checked);
        await setLoading(true);
        await dispatch(getProducts({ keyword: search, page: 1,...(state.productCategory ? {productCategory :state.productCategory} :null),...(state.foodCategory ? {foodCategory :state.foodCategory} :null), limit: 10, hasSearched: true, ...(checked ? {isTest: false} : null) }));
        await setLoading(false);
    }

    const handleSelect = async (e: ReactSelectInterface) => {
        const { name, value } = e.target;
        setState((prevState) => ({
            ...prevState,
            [name]: value
        }));
        await setLoading(true);
        await dispatch(getProducts({ keyword: search, productCategory: Number(value), ...(state.foodCategory ? { foodCategory: state.foodCategory } : null), page: 1, limit: 10, hasSearched: true, ...(hideTest ? { isTest: false } : null) }));
        await setLoading(false);
    };
    const handleSelectFoodCategory = async (e: ReactSelectInterface) => {
        const { name, value } = e.target;
        setState((prevState) => ({
            ...prevState,
            [name]: value
        }));
        await setLoading(true);
        await dispatch(getProducts({ keyword: search, foodCategory: Number(value), ...(state.productCategory ? { productCategory: state.productCategory } : null), page: 1, limit: 10, hasSearched: true, ...(hideTest ? { isTest: false } : null) }));
        await setLoading(false);
    };
    const handleClear = async () => {

        if (state.foodCategory || state.productCategory) {
            await setLoading(true);
            await dispatch(getProducts({ keyword: search, page: currentPage, limit: 10, hasSearched: true, ...(hideTest ? { isTest: false } : null) }));
            setState({
                productCategory: null,
                foodCategory: null,
            })
            await setLoading(false);
        }
    }
    return (
        <>
            <section className="main-section">
                <div className="container-fluid">
                    <div className="inner-section">
                        <div className="d-flex w-100 product-search-header flex-wrap heading">
                            <h2>
                                My Products ({totalProducts})
                            </h2>
                            <form className="search-form ms-auto position-relative">
                                {!isCharakAdmin && <div className="d-inline-flex align-items-center me-3">

                                    <><label className="fw-bold me-2">Hide Test </label>
                                        <Switch onChange={handleSwitch} checked={hideTest} uncheckedIcon={false} checkedIcon={false} /></>
                                </div>}
                                <input type="text"
                                    placeholder="Search an  product"
                                    name="search"
                                    disabled={!(totalProducts > 0 || search)}
                                    onChange={handleChange} />
                                <button className="background-transparent" onClick={handleSearch}>
                                    <img src={Images.SearchSvg} alt="" />
                                </button>
                            </form>
                            <button className='filter-icon' onClick={() => { setActiveFilter(!activeFilter) }}><i className="fa-solid fa-filter"></i>  Filter</button>
                        </div>
                        {
                                activeFilter ?
                        <div className="row">
                            <div className="col-md-6">                       
                             
                                <div className="filters">
                                <ul className="list-inline">
                                    <li className="list-inline-item">
                                        <label className="form-label" htmlFor="form2Example1">
                                            Product Category
                                        </label>
                                        <Select
                                        value={state.productCategory}
                                        placeholder={'Select Product Category'}
                                        name="productCategory"
                                        onChange={handleSelect}
                                        options={filterCategoryOption}
                                        className={`single-form-select`}
                                    />
                                    </li>
                                    <li className="list-inline-item">
                                    <label className="form-label" htmlFor="form2Example1">
                                            Food  Category
                                        </label>
                                        <Select
                                        value={state.foodCategory}
                                        placeholder={'Select Food Category'}
                                        name="foodCategory"
                                        onChange={handleSelectFoodCategory}
                                        options={foodCategoryOptions}
                                        className={`single-form-select`}
                                    />
                                    </li>
                                </ul>              
                            </div>
                               
                            </div>
                            <div className="col-md-6">
                                <div className="clear-btn float-right">
                                    <button type="button" className="btn btn-primary" onClick={handleClear}>Clear</button>
                                </div>
                            </div>
                        </div>:''
                              }
                                  

                        <InfiniteScroll className="row"
                            dataLength={products.length || 0}
                            next={loadNextData}
                            hasMore={products.length !== totalProducts}
                            loader={<Loader loading={!loading} />}>
                            <ProductItems products={products}
                                onDelete={deleteProductItem}
                                loading={loading}
                                productCategories={productCategories} />
                        </InfiniteScroll>

                    </div>
                </div>
            </section>
        </>
    )
}


interface ProductItemsProps {
    products: ProductInterface[];
    onDelete: Function;
    productCategories: ProductCategoryInterface[];
    loading: boolean;
}

const ProductItems = (props: ProductItemsProps) => {
    const dispatch = useAppDispatch();
    const { products, onDelete, productCategories, loading } = props;
                  
    if (loading) {
        return (<Loader loading={loading} />)
    }
    return (
        <>
            {
                products.length > 0 ? products.map((product: ProductInterface, index: number) => {
                    let product_photos:any = null;
                    let imageObject:any = null;
                    if (product?.shared_with) { 
                        product_photos = product?.userProducts?.product_photos;
                        imageObject = product_photos && (product_photos.find((image:any) => image.default_image) ?? product_photos[0]);
                        
                    } else {
                        product_photos = product.product_photos;
                        imageObject = product_photos && (product_photos.find((image:any) => image.default_image) ?? product_photos[0]);
                    }
                    return (
                        <div className="col-sm-6 col-md-3 products" key={index} onClick={() => {
                            // dispatch(setProductTabMenu('product-ingredients'));
                            dispatch(setProductTabMenu('project-report')); 
                        dispatch(setProductFormulationsTabMenu('formulation-ingredients'));
                         
                         }}>
                            <div className="slider-inner-product slider-inner my-product-screen">

                                {
                                    product?.shared_with ? (
                                        <>
                                        <Link to={`/productDetail/${product?.userProducts?.id}`}>
                                            <S3ProductImage image={imageObject}
                                            src={Images.DefaultProduct}
                                            className="product-image" alt="" />
                                        </Link>
                                        <div className={`overlay-text`}>
                                            <button className="delete-icon" onClick={() => onDelete(product.id, Camelize(product?.userProducts?.product_name))}>
                                                <img src={Images.DeleteSvg} alt="" />
                                            </button>
                                            {product?.userProducts?.product_name ? <p>{DecodeEntities(product?.userProducts?.product_name).toLowerCase()}</p> : ""}
                                            {product?.userProducts?.product_category_id ? <span>{GetCategoryName(product?.userProducts?.product_category_id, productCategories)}</span> : ''}
                                            {
                                                product?.shared_product_users?.first_name && product?.shared_product_users?.last_name ? <span className="" style={{fontSize:"12px"}}>Shared By {DecodeEntities(`${product?.shared_product_users?.first_name} ${product?.shared_product_users?.last_name}`).toLowerCase() }</span> : ''
                                            }

                                        </div>
                                            </>
                                    ) : (
                                        <>
                                        <Link to={`/productDetail/${product?.id}`}>
                                            <S3ProductImage image={imageObject}
                                            src={Images.DefaultProduct}
                                            className="product-image" alt="" />
                                        </Link>
                                        <div className={`overlay-text`}>
                                            <button className="delete-icon" onClick={() => onDelete(product.id, Camelize(product.product_name))}>
                                                <img src={Images.DeleteSvg} alt="" />
                                            </button>
                                            {product.product_name ? <p>{DecodeEntities(product.product_name).toLowerCase()}</p> : ""}
                                            {product.product_category_id ? <span>{GetCategoryName(product.product_category_id, productCategories)}</span> : ''}
                                        </div>
                                            </>
                                    )
                                }
                            </div>
                        </div>
                    )
                }) :
                    (<div className="col-12 text-center">
                        <h3>No Data Found</h3>
                    </div>)
            }
        </>
    )
}