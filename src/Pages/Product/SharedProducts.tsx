import React, { useEffect, useState } from "react";
import InfiniteScroll from 'react-infinite-scroll-component';
import {
    getSharedProducts,
    SharedProductInterface,
    ProductCategoryInterface,
    getProductCategories,
    UserProductPhotosInterface
} from "../../slices";
import { useAppDispatch, useAppSelector } from "../../hooks";
import {encrypt, GetCategoryName, GetCategoryOption, GetFoodCategoryOption, Loader, S3ProductImage} from "../../helper";
import * as Images from "../../assets/images";
import { Link } from "react-router-dom";
import { productStateInterfaceType } from "./MyProductList";
import Select, { ReactSelectInterface } from "../../components/Select";
import { getFoodCategories } from "../../slices/foodCategory";

export const MySharedProducts = () => {
    const dispatch = useAppDispatch();
    const [search, setSearch] = useState<string>("");
    const [loading, setLoading] = useState<boolean>(false);
    const [state, setState] = useState<productStateInterfaceType>({
        productCategory: null,
        foodCategory: null ,
      });
      const [activeFilter, setActiveFilter] = useState<boolean>(false)

    useEffect(() => {
        async function getData(){
            await setLoading(true);
            await dispatch(getProductCategories());
            await dispatch(getFoodCategories());
            await dispatch(getSharedProducts({ page: 1, limit: 10, hasSearched: true }));
            await setLoading(false);
        }
        if (!search) {
            getData();
        }
    }, [search])

    const productCategories = useAppSelector((state) => state.productCategories.data);
    const foodCategories = useAppSelector((state) => state.foodCategories.data);
    const { rows: products, count: totalProducts, currentPage } = useAppSelector((state) => state.product.sharedProducts);
    const filterCategoryOption =  GetCategoryOption(productCategories);
    const foodCategoryOptions = GetFoodCategoryOption(foodCategories);
    const loadNextData = () => {
        let keyword = search ? search : undefined;
        setTimeout(() => {
            dispatch(getSharedProducts({ keyword,  ...(state.foodCategory ? { foodCategory: state.foodCategory } : null),
            ...(state.productCategory ? { productCategory: state.productCategory } : null),page: currentPage + 1, limit: 10, hasSearched: false }));
        }, 500);
    }

    const handleChange = (event: React.ChangeEvent<HTMLInputElement>) => {
        const { value } = event.target;
        setSearch(value);
    }

    const handleSearch = async (event: React.FormEvent<HTMLButtonElement>) => {
        event.preventDefault();
        if (search) {
            await setLoading(true);
            await dispatch(getSharedProducts({ keyword: search,...(state.foodCategory ? { foodCategory: state.foodCategory } : null),
            ...(state.productCategory ? { productCategory: state.productCategory } : null), page: 1, limit: 10, hasSearched: true }));
            await setLoading(false);
        }
    }
    const handleSelect = async (e: ReactSelectInterface) => {
        const { name, value } = e.target;
        setState((prevState) => ({
            ...prevState,
            [name]: value
        }));
        await setLoading(true);
        await dispatch(getSharedProducts({ keyword: search, productCategory: Number(value), ...(state.foodCategory ? { foodCategory: state.foodCategory } : null), page: 1, limit: 10, hasSearched: true}));
        await setLoading(false);
    };
    const handleSelectFoodCategory = async (e: ReactSelectInterface) => {
        const { name, value } = e.target;
        setState((prevState) => ({
            ...prevState,
            [name]: value
        }));
        await setLoading(true);
        await dispatch(getSharedProducts({ keyword: search, foodCategory:Number(value), ...(state.productCategory ? { productCategory: state.productCategory } : null), page: 1, limit: 10, hasSearched: true}));
        await setLoading(false);
    };
    const handleClear = async () => {

        if (state.foodCategory || state.productCategory) {
            await setLoading(true);
            await dispatch(getSharedProducts({ keyword: search, page: currentPage, limit: 10, hasSearched: true}));
            await setLoading(false);
            setState({
                productCategory: null,
                foodCategory: null,
            })
        }
    }
    return(
        <>
            <section className="main-section">
                <div className="container-fluid">
                    <div className="inner-section">
                        <div className="d-flex w-100 product-search-header flex-wrap heading">
                            <h2>
                                Shared Products ({totalProducts})
                            </h2>
                            <form className="search-form ms-auto position-relative">
                                <input type="text"
                                       placeholder="Search an  product"
                                       name="search"
                                       disabled={!(totalProducts > 0 || search)}
                                       onChange={handleChange} />
                                <button className="background-transparent" onClick={handleSearch}>
                                    <img src={Images.SearchSvg} alt=""/>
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
                            <ProductItems sharedProducts={products}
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
    sharedProducts: SharedProductInterface[];
    productCategories: ProductCategoryInterface[];
    loading: boolean;
}

const ProductItems = (props: ProductItemsProps) =>{
    const { sharedProducts, productCategories, loading } = props;

    if(loading){
        return(<Loader loading={loading}/>)
    }
    return(
        <>
            {
                sharedProducts.length > 0 ? sharedProducts.map((sharedProduct: SharedProductInterface, index: number) => {
                        const product = sharedProduct.userProducts;
                        let product_photos = product.product_photos;
                        let image = product_photos && (product_photos.find((image: UserProductPhotosInterface) => image.default_image) ?? product_photos[0]);
                        let fullName = ([sharedProduct.shared_product_users.first_name ?? "", sharedProduct.shared_product_users.last_name ?? ""].join(" ")) ?? "";
                        return(
                            <div className="col-sm-6 col-md-3 products" key={index}>
                                <div className="slider-inner-product slider-inner my-product-screen">
                                    <Link to={`/productDetail/${product.id}`}>
                                        <S3ProductImage image={image} src={Images.DefaultProduct}
                                                        className="product-image" alt=""/>
                                    </Link>
                                    <div className={`overlay-text`}>
                                        <p className="text-capitalize">{product.product_name.toLowerCase()}</p>
                                        <span>{GetCategoryName(product.product_category_id, productCategories)}</span>
                                        <div className="shared">
                                            <div className="share-by">Shared By</div>
                                            <div className="share-Name">
                                                {fullName}
                                            </div>
                                        </div>
                                    </div>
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