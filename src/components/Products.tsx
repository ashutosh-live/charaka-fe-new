import { useEffect } from "react";
import InfiniteScroll from 'react-infinite-scroller';
import { deleteProduct, getPaginatedProducts, getProducts, ProductInterface, openDialog, closeDialog, ProductCategoryInterface, getProductCategories } from "../slices";
import { useAppDispatch, useAppSelector } from "../hooks";
import { CONFIRMATION_BOX } from "./DialogComponents";
import { GetCateoryName } from "../helper";

const Products = () => {

    const dispatch = useAppDispatch();

    useEffect(() => {
        async function getData(){
            await dispatch(getProductCategories());
            await dispatch(getProducts());
        }
        getData();
    },[])

    const productCategories = useAppSelector((state) => state.productCategories.data);
    const { products, count: totalProducts } = useAppSelector((state) => state.product);

    const loadNextData = (offset: number) =>{
        dispatch(getPaginatedProducts({page: offset + 1}));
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

    return(
        <>
            <section className="main-section">
                <div className="container">
                    <div className="inner-section">
                        <div className="d-flex w-100 mb-2 flex-wrap heading">
                            <h2>
                                My Products ({totalProducts})
                            </h2>
                            <form className="search-form ms-auto position-relative">
                                <input type="text" placeholder="Search a Product"/>
                                    <img src="images/search.svg" alt=""/>
                            </form>
                        </div>

                        <InfiniteScroll pageStart={0}
                                        className="row"
                                        loadMore={loadNextData}
                                        hasMore={products.length < totalProducts}>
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
                        products && products.map((product :ProductInterface, index :number)=>{
                            return(
                                <div className="col-sm-6 col-md-3 mb-4 products" key={index}>
                                    <div className="slider-inner">
                                        <img src={product.image_url} className="w-100" alt=""/>
                                        <div className="overlay-text">
                                            <button className="delete-icon" onClick={()=> onDelete(product.id)}>
                                                <img src="images/delete.svg" alt=""/>
                                            </button>
                                            <p>{product.product_name}</p>
                                            <span>{GetCateoryName(product.product_category_id, productCategories)}</span>
                                        </div>
                                    </div>
                                </div>
                            )
                        })
                
            }
        </>
    )
}

export default Products;
