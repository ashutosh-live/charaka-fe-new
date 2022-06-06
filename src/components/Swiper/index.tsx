import SwiperCore, {Navigation, Pagination} from "swiper";
import {Swiper as SwiperView, SwiperSlide} from "swiper/react";
import { ProductCategoryInterface, ProductInterface, SharedProductInterface } from "../../slices";
import {GetCateoryName, ImageWithUrl, S3ProductImage} from "../../helper";
import * as Images from '../../assets/images';
import React from "react";

SwiperCore.use([Navigation, Pagination]);

interface Props {
    component: string;
    products: ProductInterface[] | SharedProductInterface[];
    productCategories: ProductCategoryInterface[];
    onDelete?: (id: number) => void;
    showDelete: boolean;
}

const Swiper = (props: Props) => {
    const { component, products, onDelete, productCategories, showDelete } = props;
    return (
        <>
            <SwiperView
                slidesPerView={2}
                slidesPerGroup={1}
                centeredSlides={true}
                loop={false}
                autoHeight={true}
                navigation={{
                    nextEl: '.swiper-button-next',
                    prevEl: '.swiper-button-prev',
                }}
                className="swiper-container"
                breakpoints={{
                    300: {
                        slidesPerView: 1,
                        slidesPerGroup: 1,
                        spaceBetween: 15,
                        centeredSlides: false
                    },
                    340: {
                        slidesPerView: 2,
                        slidesPerGroup: 2,
                        spaceBetween: 15,
                        centeredSlides: false
                    },

                    // when window width is >= 600px
                    600: {
                        slidesPerView: 2,
                        slidesPerGroup: 2,
                        spaceBetween: 15,
                        centeredSlides: false
                    },
                    // when window width is >= 900px
                    900: {
                        slidesPerView: 3,
                        slidesPerGroup: 3,
                        spaceBetween: 15,
                        centeredSlides: false
                    },
                    // when window width is >= 1200px
                    1200: {
                        slidesPerView: 4,
                        slidesPerGroup: 4,
                        spaceBetween: 15,
                        centeredSlides: false
                    },
                    // when window width is >= 1500px
                    1500: {
                        slidesPerView: 5,
                        slidesPerGroup: 5,
                        spaceBetween: 15,
                        centeredSlides: false
                    },
                    // when window width is >= 1800px
                    1800: {
                        slidesPerView: 5,
                        slidesPerGroup: 5,
                        spaceBetween: 15,
                        centeredSlides: false
                    }
                }}>
                <>
                    {component === "products" && products && products.map((product: ProductInterface | any, index: number) => {
                    let image = product.product_photos && product.product_photos[0];
                        return (
                            <SwiperSlide key={index}>
                                <div className="slider-inner">
                                    <ImageWithUrl src={image?.photo_path} alt="" />
                                    <div className={`overlay-text ${!image ? 'overlay-text-hover' : ''}`}>
                                        {showDelete && <button className="delete-icon" onClick={() => onDelete && onDelete(product.id)}>
                                            <img src={Images.DeleteSvg} alt="" />
                                        </button>}
                                        <p>{product.product_name}</p>
                                        <span>{GetCateoryName(product.product_category_id, productCategories)}</span>
                                    </div>
                                </div>
                            </SwiperSlide>
                        )
                    })}
                    {component === "sharedProducts" && products && products.map((sharedProduct: SharedProductInterface | any, index: number) => {
                        let image = sharedProduct.user_product.product_photos && sharedProduct.user_product.product_photos[0];
                        return (
                            <SwiperSlide key={index}>
                                <div className="slider-inner">
                                    <ImageWithUrl src={image?.photo_path} alt="" />
                                    <div className={`overlay-text ${!image ? 'overlay-text-hover' : ''}`}>
                                        {showDelete && <button className="delete-icon" onClick={() => onDelete && onDelete(sharedProduct.id)}>
                                            <img src={Images.DeleteSvg} alt="" />
                                        </button>}
                                        <p>{sharedProduct.user_product.product_name}</p>
                                        <span>{GetCateoryName(sharedProduct.user_product.product_category_id, productCategories)}</span>
                                        {
                                            // sharedProduct?.sharedBy &&
                                            <div className="shared">
                                                <div className="share-by">Shared By</div>
                                                <div className="share-Name">{sharedProduct.user_product.product_users.first_name + " " + sharedProduct.user_product.product_users.last_name || ""}</div>
                                        </div>
                                    }
                                </div>
                            </div>
                        </SwiperSlide>
                    )
                })}
                </>
                <div className="swiper-button-next">
                    <img src={Images.ChevronRightSvg} alt=""/>
                </div>
                <div className="swiper-button-prev">
                    <img src={Images.ChevronRightSvg} alt=""/>
                </div>
            </SwiperView>
        </>
    );
};

export default Swiper;