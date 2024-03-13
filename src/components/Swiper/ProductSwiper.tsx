import Swiper, { SwiperSlide } from "./Swiper";
import { ProductCategoryInterface, ProductInterface, UserProductPhotosInterface, setProductFormulationsTabMenu, setProductTabMenu } from "../../slices";
import {encrypt, GetCategoryName, S3ProductImage} from "../../helper";
import * as Images from '../../assets/images';
import { Link } from "react-router-dom";
import React from "react";
import {DecodeEntities} from '../../helper'
import { useAppDispatch } from "../../hooks";

interface Props {
    products: ProductInterface[];
    productCategories: ProductCategoryInterface[];
    onDelete?: (id: number) => void;
    showDelete: boolean;
}

export const ProductSwiper = (props: Props) => {
    const dispatch = useAppDispatch();
    const { products, onDelete, productCategories, showDelete } = props;
    return (
        <Swiper>
            {products && products.map((product: ProductInterface | any, index: number) => {
                let product_photos = product.product_photos;
                let image = product_photos && (product_photos.find((image: UserProductPhotosInterface) => image.default_image) ?? product_photos[0]);
                return (
                    <SwiperSlide key={index}>
                        <Link className="slider-inner-product slider-inner full-width"
                              to={`/productDetail/${product.id}`} onClick={() => {
                                // dispatch(setProductTabMenu('product-ingredients')); 
                                dispatch(setProductTabMenu('project-report')); 
                              dispatch(setProductFormulationsTabMenu('formulation-ingredients')); 
                              
                              }}>
                            <S3ProductImage image={image}  src={Images.DefaultProduct} alt=""/>
                            <div className={`overlay-text`}>
                                {showDelete &&
                                <button className="delete-icon" onClick={() => onDelete && onDelete(product.id)}>
                                    <img src={Images.DeleteSvg} alt=""/>
                                </button>}
                                {product.product_name ? <p>{DecodeEntities(product.product_name).toLowerCase()}</p> : ""}
                                {product.product_category_id ? <span>{GetCategoryName(product.product_category_id, productCategories)}</span> : ''}
                            </div>
                        </Link>
                    </SwiperSlide>
                )
            })}
        </Swiper>
    );
};
