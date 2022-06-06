import Swiper from "../../components/Swiper";
import { Link } from "react-router-dom";
import {useAppDispatch, useAppSelector} from "../../hooks";
import { useEffect } from "react";
import { 
    getSharedProductData, 
    getProductData, 
    getPopularReplacementProductData, 
    getAdditivesData, 
    getPlantsData, 
    getTrendingReplacementData, 
    getProductCategories
} from "../../slices";
import * as Images from '../../assets/images';

export const Dashboard = () => {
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
            {
                products && products.length > 0 &&
                <section className="slider-section">
                    <div className="container-fluid">
                        <h2 className="mb-3 d-flex align-items-center">
                            My Products
                            <Link to="/products">
                                <span className="me-3">View All</span>
                                <img src={Images.ArrowRightSvg} alt="" />
                            </Link>
                        </h2>
                            <Swiper
                                component={"products"}
                                products={products}
                                productCategories={productCategories}
                                showDelete={false}
                            />
                    </div>
                </section>
            }

            {
                sharedProducts && sharedProducts.length > 0 &&
                <section className="slider-section">
                    <div className="container-fluid">
                        <h2 className="mb-3 d-flex align-items-center">
                            Shared Products
                            <a href="#"><span className="me-3">View All</span>
                                <img src={Images.ArrowRightSvg} alt="alt" />
                            </a>
                        </h2>
                            <Swiper
                                component={"sharedProducts"}
                                products={sharedProducts}
                                productCategories={productCategories}
                                showDelete={false}
                            />
                    </div>
                </section>
            }

            {
                popularReplacement && popularReplacement.length > 0 &&
                <section className="slider-section">
                    <div className="container-fluid">
                        <h2 className="mb-3 d-flex align-items-center">
                            Popular Replacements
                            <a href="#"><span className="me-3">View All</span>
                                <img src={Images.ArrowRightSvg} />
                            </a>
                        </h2>
                            <Swiper
                                component={"products"}
                                products={popularReplacement}
                                productCategories={productCategories}
                                showDelete={false}/>
                    </div>
                </section>
            }

            {
                additives && additives.length > 0 &&
                <section className="slider-section">
                    <div className="container-fluid">
                        <h2 className="mb-3 d-flex align-items-center">
                            Additives
                            <a href="#"><span className="me-3">View All</span>
                                <img src={Images.ArrowRightSvg} />
                            </a>
                        </h2>
                            <Swiper
                                component={"products"}
                                products={additives}
                                productCategories={productCategories}
                                showDelete={false}/>
                    </div>
                </section>
            }

            {
                plants && plants.length > 0 &&
                <section className="slider-section">
                    <div className="container-fluid">
                        <h2 className="mb-3 d-flex align-items-center">
                            Plants
                            <a href="#"><span className="me-3">View All</span>
                                <img src={Images.ArrowRightSvg} />
                            </a>
                        </h2>
                            <Swiper
                                component={"products"}
                                products={plants}
                                productCategories={productCategories}
                                showDelete={false}/>
                    </div>
                </section>
            }

            {
                plants && plants.length > 0 &&
                <section className="slider-section">
                    <div className="container-fluid">
                        <h2 className="mb-3 d-flex align-items-center">
                            Trending Replacements
                            <a href="#"><span className="me-3">View All</span>
                                <img src={Images.ArrowRightSvg} />
                            </a>
                        </h2>
                            <Swiper
                                component={"products"}
                                products={trendingReplacement}
                                productCategories={productCategories}
                                showDelete={false}/>
                    </div>
                </section>
            }

        </>
    )
}
