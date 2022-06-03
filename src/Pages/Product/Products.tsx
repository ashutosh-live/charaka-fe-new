import React, { useEffect, useState } from "react";
import InfiniteScroll from 'react-infinite-scroll-component';
import { deleteProduct, getProducts, ProductInterface, openDialog, closeDialog, ProductCategoryInterface, getProductCategories } from "../../slices";
import { useAppDispatch, useAppSelector } from "../../hooks";
import { CONFIRMATION_BOX } from "../../components/DialogComponents";
import {GetCateoryName, ImageWithUrl, S3ProductImage} from "../../helper";
import * as Images from "../../assets/images";
import {Link} from "react-router-dom";

export const Products = () => {
    const dispatch = useAppDispatch();
    const [search, setSearch] = useState<string>("");

    useEffect(() => {
        async function getData(){
            await dispatch(getProductCategories());
            await dispatch(getProducts({ page: 1, limit: 10, hasSearched: true }));
        }
        if (!search) {
            getData();
        }
    }, [search])

    const productCategories = useAppSelector((state) => state.productCategories.data);
    const { products, count: totalProducts, currentPage } = useAppSelector((state) => state.product);

    const loadNextData = () => {
        let keyword = search ? search : undefined;
        setTimeout(() => {
            dispatch(getProducts({ keyword, page: currentPage + 1, limit: 10, hasSearched: false }));
        }, 500);
    }

    const deleteProductItem = (id: number) => {
        dispatch(openDialog({
            config: CONFIRMATION_BOX,
            options: {
                confirmationText: "Are you sure you want to delete this product?",
                submit: ()=> softDelete(id)
            }
        }));
    }

    const softDelete = (id: number) =>{
        dispatch(deleteProduct({id: id}));
        dispatch(closeDialog());
    }

    const handleChange = (event: React.ChangeEvent<HTMLInputElement>) => {
        const { value } = event.target;
        setSearch(value);
    }

    const handleSearch = (event: React.FormEvent<HTMLButtonElement>) => {
        event.preventDefault();
        if (search) {
            dispatch(getProducts({ keyword: search, page: 1, limit: 10, hasSearched: true }));
        }
    }

    return(
        <>
            <section className="main-section">
                <div className="container">
                    <div className="inner-section">
                        <div className="d-flex w-100 mb-4 flex-wrap heading">
                            <h2>
                                My Products ({totalProducts})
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
                                        loader={<></>}>
                            <ProductItems products={products}
                                          onDelete={deleteProductItem}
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
    onDelete: (id :number) => void;
    productCategories: ProductCategoryInterface[];
}

const ProductItems = (props: ProductItemsProps) =>{
    const { products, onDelete, productCategories } = props;

    return(
        <>
            {
                products.length > 0 ? products.map((product: ProductInterface, index: number) => {
                    let product_photos = product.product_photos;
                    let imageObject = product_photos && (product_photos.find((image) => image.default_image) ?? product_photos[0]);
                            return(
                                <div className="col-sm-6 col-md-3 products" key={index}>
                                    <Link to={`/productDetail/${product.id}`}
                                          className={`slider-inner-product slider-inner my-product-screen`}>
                                        <ImageWithUrl src={imageObject?.photo_path}
                                                      className="w-100 product-image" alt="" />
                                        <div className={`overlay-text ${!imageObject ? 'overlay-text-hover' : 'product-overlay-text'}`}>
                                            <button className="delete-icon" onClick={()=> onDelete(product.id)}>
                                                <img src={Images.DeleteSvg} alt=""/>
                                            </button>
                                            <p>{product.product_name}</p>
                                            <span>{GetCateoryName(product.product_category_id, productCategories)}</span>
                                        </div>
                                    </Link>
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