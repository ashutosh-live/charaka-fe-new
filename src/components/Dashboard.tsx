import Swiper from "./Swiper";
import { Link } from "react-router-dom";
import {useAppDispatch, useAppSelector} from "../hooks";
import {useEffect} from "react";
import { deleteProduct, getProducts, getSharedProducts, closeDialog, openDialog } from "../slices";
import {CONFIRMATION_BOX} from "./DialogComponents";

const Dashboard = () => {
    const dispatch = useAppDispatch();

    useEffect(() => {
        dispatch(getProducts());
        dispatch(getSharedProducts());
    })

    const products = useAppSelector((state) => state.products.products);
    const sharedProducts = useAppSelector((state) => state.sharedProducts.products);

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
            <section className="slider-section">
                <div className="container-fluid">
                    <h2 className="mb-3 d-flex align-items-center">
                        My Products
                        <Link to="/product">
                            <span className="me-3">View All</span>
                            <img src="images/arrowRight.svg" alt=""/>
                        </Link>
                    </h2>
                    <Swiper products={products} onDelete={deleteProductItem}/>
                </div>
            </section>

            <section className="slider-section">
                <div className="container-fluid">
                    <h2 className="mb-3 d-flex align-items-center">
                        Shared Products
                        <a href="#"><span className="me-3">View All</span>
                            <img src="images/arrowRight.svg" alt="alt"/>
                        </a>
                    </h2>
                    <Swiper products={sharedProducts} onDelete={()=> {}}/>
                </div>
            </section>

            <section className="slider-section">
                <div className="container-fluid">
                    <h2 className="mb-3 d-flex align-items-center">
                        Popular Replacements
                        <a href="#"><span className="me-3">View All</span>
                            <img src="images/arrowRight.svg"/>
                        </a>
                    </h2>
                    <Swiper products={products} onDelete={()=> {}}/>
                </div>
            </section>

            <section className="slider-section">
                <div className="container-fluid">
                    <h2 className="mb-3 d-flex align-items-center">
                        Additives
                        <a href="#"><span className="me-3">View All</span>
                            <img src="images/arrowRight.svg"/>
                        </a>
                    </h2>
                    <Swiper products={products} onDelete={()=> {}}/>
                </div>
            </section>

            <section className="slider-section">
                <div className="container-fluid">
                    <h2 className="mb-3 d-flex align-items-center">
                        Plants
                        <a href="#"><span className="me-3">View All</span>
                            <img src="images/arrowRight.svg"/>
                        </a>
                    </h2>
                    <Swiper products={products} onDelete={()=> {}}/>
                </div>
            </section>

            <section className="slider-section">
                <div className="container-fluid">
                    <h2 className="mb-3 d-flex align-items-center">
                        Trending Replacements
                        <a href="#"><span className="me-3">View All</span>
                            <img src="images/arrowRight.svg"/>
                        </a>
                    </h2>
                    <Swiper products={products} onDelete={()=> {}}/>
                </div>
            </section>
        </>
    )
}

export default Dashboard;
