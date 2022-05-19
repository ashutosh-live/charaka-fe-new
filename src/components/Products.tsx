import { useEffect } from "react";
import InfiniteScroll from 'react-infinite-scroller';
import { deleteProduct, getPaginatedProducts, getProducts, ProductInterface } from "../slices";
import { openDialog, closeDialog } from "../slices/dialog";
import { useAppDispatch, useAppSelector } from "../hooks";
import { CONFIRMATION_BOX } from "./DialogComponents";

const Products = () => {

    const dispatch = useAppDispatch();

    useEffect(() => {
        dispatch(getProducts());
    },[])

    const products = useAppSelector((state) => state.product.products);
    const totalProducts = useAppSelector((state) => state.product.count);

    const loadNextData = (offset: number) =>{
        dispatch(getPaginatedProducts({offset: offset + 1}));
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
                            <ProductItems products={products} onDelete={deleteProductItem} />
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
}
const ProductItems = (props: ProductItemsProps) =>{
    const { products, onDelete } = props;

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
                                            <p>{product.name}</p>
                                            <span>{product.type}</span>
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
