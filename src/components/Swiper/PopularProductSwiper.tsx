import React from "react";
import Swiper, { SwiperSlide } from "./Swiper";
import { ProductCategoryInterface, ProductInterface, UserProductPhotosInterface } from "../../slices";
import { GetCategoryName, S3ProductImage } from "../../helper";
import * as Images from '../../assets/images';

interface Props {
    products: ProductInterface[];
    productCategories: ProductCategoryInterface[];
    onDelete?: (id: number) => void;
    showDelete: boolean;
}

export const PopularProductSwiper = (props: Props) => {
    const { products, onDelete, productCategories, showDelete } = props;
    return (
        <Swiper>
            {products && products.map((product: ProductInterface | any, index: number) => {
                let product_photos = product.product_photos;
                let image = product_photos && (product_photos.find((image: UserProductPhotosInterface) => image.default_image) ?? product_photos[0]);
                return (
                    <SwiperSlide key={index}>
                        <div className="slider-inner-product slider-inner full-width pointer-events-none">
                            <S3ProductImage image={image} alt=""/>
                            <div className={`overlay-text`}>
                                {showDelete &&
                                <button className="delete-icon" onClick={() => onDelete && onDelete(product.id)}>
                                    <img src={Images.DeleteSvg} alt=""/>
                                </button>}
                                <p>{product.product_name.toLowerCase()}</p>
                                <span>{GetCategoryName(product.product_category_id, productCategories)}</span>
                            </div>
                        </div>
                    </SwiperSlide>
                )
            })}
        </Swiper>
    );
};
