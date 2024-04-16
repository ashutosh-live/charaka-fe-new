import {useAppDispatch, useAppSelector} from "../../hooks";
import {useEffect, useState} from "react";
import {
    getSharedProductData,
    getProductData,
    getPopularProductData,
    getAdditivesData,
    getPlantsData,
    getTrendingReplacementData,
    getProductCategories,
    USERS_ROLES_CHARAKA_ADMIN,
    startAnimation,
    stopAnimation
} from "../../slices";
import {
    AdditiveSwiper,
    PlantSwiper,
    PopularProductSwiper,
    ProductSwiper,
    SharedProductSwiper,
    TrendingReplacementSwiper,
    SwiperContainer
} from "../../components/Swiper";
import Switch from "react-switch";
import * as Images from '../../assets/images';

export const Dashboard = () => {
    const dispatch = useAppDispatch();

    // useEffect(() => {
        
    // }, []);

    const productCategories = useAppSelector((state) => state.productCategories.data);
    const {
        products,
        sharedProducts,
        popularProducts,
        additives,
        plants,
        trendingReplacement
    } = useAppSelector((state) => state.dashboard);


    const productsData = products?.length ? products?.filter((product:any)=> !product?.shared_with) : products;

    // const [isCharakAdmin, setIsCarakAdmin] = useState(false);
    const userDetails = useAppSelector((state) => state.auth.userDetails);
    useEffect(() => {
        if (userDetails) {
            (async () => {
                await dispatch(startAnimation());
                await dispatch(getProductCategories());
                await dispatch(getProductData(userDetails.roleIds.includes(USERS_ROLES_CHARAKA_ADMIN)))
                await dispatch(getSharedProductData());
                await dispatch(getPopularProductData());
                await dispatch(getAdditivesData());
                await dispatch(getPlantsData());
                await dispatch(getTrendingReplacementData());
                await dispatch(stopAnimation());
                setIsCarakAdmin(userDetails.roleIds.includes(USERS_ROLES_CHARAKA_ADMIN))
            })()
        }
    }, [userDetails])
    const [hideTest, setHideTest] = useState(false);
    const [isCharakAdmin, setIsCarakAdmin] = useState(false);
    const handleSwitchChange = async (checked: boolean) => {
        setHideTest(checked);
        await dispatch(getProductData(checked));
    }

    return (
        <>
            {/* ------------ My Products ------------*/}
            <SwiperContainer url={'/products'}
                             show={productsData && productsData.length > 0}
                             title={"My Products"}>
                                {!isCharakAdmin && <div className="form-outline mb-4 formInput d-flex align-items-center" style={{columnGap: '15px'}}>
                        <label className="form-label m-0 w-auto" htmlFor="form2Example1">
                          Hide Test
                        </label>
                                <Switch onChange={handleSwitchChange} checked={hideTest} />
                                </div>}
                <ProductSwiper products={productsData}
                               productCategories={productCategories}
                               showDelete={false}/>
            </SwiperContainer>

            {/* ------------ Shared Products ------------*/}
            <SwiperContainer url={'/sharedProducts'}
                             show={sharedProducts && sharedProducts.length > 0}
                             title={"Shared Products"}>
                <SharedProductSwiper products={sharedProducts}
                                     productCategories={productCategories}/>
            </SwiperContainer>

            {/* ------------ Popular Replacements ------------*/}
            <SwiperContainer url={'#'}
                             show={popularProducts && popularProducts.length > 0}
                             title={"Popular Products"}>
                <PopularProductSwiper products={popularProducts}
                                      productCategories={productCategories}
                                      showDelete={false}/>
            </SwiperContainer>

            {/* ------------ Additives ------------*/}
            <SwiperContainer url={'/additives'}
                             show={additives && additives.length > 0}
                             title={"Additives"}>
                <AdditiveSwiper additives={additives}
                                showDelete={false}/>
            </SwiperContainer>

            {/* ------------ Plant ------------*/}
            <SwiperContainer url={'/plants'}
                             show={plants && plants.length > 0}
                             title={"Plants"}>
                <PlantSwiper plants={plants}
                             showDelete={false}/>
            </SwiperContainer>


            {/* ------------ Trending Replacements ------------*/}
            <SwiperContainer url={'#'}
                             show={trendingReplacement && trendingReplacement.length > 0}
                             title={"Trending Replacements"}>
                <TrendingReplacementSwiper products={trendingReplacement}
                                           productCategories={productCategories}
                                           showDelete={false}/>
            </SwiperContainer>

        </>
    )
}