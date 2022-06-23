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
import {encrypt, GetCategoryName, Loader, S3ProductImage} from "../../helper";
import * as Images from "../../assets/images";
import { Link } from "react-router-dom";

export const MySharedProducts = () => {
    const dispatch = useAppDispatch();
    const [search, setSearch] = useState<string>("");
    const [loading, setLoading] = useState<boolean>(false);

    useEffect(() => {
        async function getData(){
            await setLoading(true);
            await dispatch(getProductCategories());
            await dispatch(getSharedProducts({ page: 1, limit: 10, hasSearched: true }));
            await setLoading(false);
        }
        if (!search) {
            getData();
        }
    }, [search])

    const productCategories = useAppSelector((state) => state.productCategories.data);
    const { rows: products, count: totalProducts, currentPage } = useAppSelector((state) => state.product.sharedProducts);

    const loadNextData = () => {
        let keyword = search ? search : undefined;
        setTimeout(() => {
            dispatch(getSharedProducts({ keyword, page: currentPage + 1, limit: 10, hasSearched: false }));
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
            await dispatch(getSharedProducts({ keyword: search, page: 1, limit: 10, hasSearched: true }));
            await setLoading(false);
        }
    }

    return(
        <>
            <section className="main-section">
                <div className="container">
                    <div className="inner-section">
                        <div className="d-flex w-100 product-search-header flex-wrap heading">
                            <h2>
                                Shared Products ({totalProducts})
                            </h2>
                            <form className="search-form ms-auto position-relative">
                                <input type="text"
                                       placeholder="Search a Product"
                                       name="search"
                                       disabled={!(totalProducts > 0 || search)}
                                       onChange={handleChange} />
                                <button className="background-transparent" onClick={handleSearch}>
                                    <img src={Images.SearchSvg} alt=""/>
                                </button>
                            </form>
                        </div>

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
                        let fullName = ([product.product_users.first_name ?? "", product.product_users.last_name ?? ""].join(" ")) ?? "";
                        return(
                            <div className="col-sm-6 col-md-3 products" key={index}>
                                <div className="slider-inner-product slider-inner my-product-screen">
                                    <Link to={`/productDetail/${encrypt(product.id)}`}>
                                        <S3ProductImage image={image} src={Images.DefaultProduct}
                                                        className="w-100 product-image" alt=""/>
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