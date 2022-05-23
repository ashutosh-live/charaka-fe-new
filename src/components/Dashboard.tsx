import Swiper from "./swiper";
import { Link } from "react-router-dom";
import {useAppDispatch, useAppSelector} from "../hooks";
import { useEffect } from "react";
import { 
    getSharedProductData, 
    getProductData, 
    getPopularReplacementProductData, 
    getAdditivesData, 
    getPlantsData, 
    getTrendingReplacementData, 
    getProductCategories
} from "../slices";

const Dashboard = () => {
    const dispatch = useAppDispatch();

    useEffect(() => {
        async function UseEffect() {
            await dispatch(getProductCategories());
            await dispatch(getProductData());
            await dispatch(getSharedProductData());
            await dispatch(getPopularReplacementProductData());
            await dispatch(getAdditivesData());
            await dispatch(getPlantsData());
            await dispatch(getTrendingReplacementData());
        }
        UseEffect();
    }, []);

    const productCategories = useAppSelector((state) => state.productCategories.data);
    const { products, sharedProducts, popularReplacement, additives, plants, trendingReplacement } = useAppSelector((state) => state.dashboard);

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
                    <Swiper
                        products={products}
                        productCategories={productCategories}
                        showDelete={false}
                    />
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
                    <Swiper
                        products={sharedProducts}
                        productCategories={productCategories}
                        showDelete={false}
                    />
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
                    <Swiper
                        products={popularReplacement}
                        productCategories={productCategories}
                        showDelete={false}
                    />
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
                    <Swiper
                        products={additives}
                        productCategories={productCategories}
                        showDelete={false}
                    />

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
                    <Swiper
                        products={plants}
                        productCategories={productCategories}
                        showDelete={false}
                    />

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
                    <Swiper
                        products={trendingReplacement}
                        productCategories={productCategories}
                        showDelete={false}
                    />
                </div>
            </section>
        </>
    )
}

export default Dashboard;
