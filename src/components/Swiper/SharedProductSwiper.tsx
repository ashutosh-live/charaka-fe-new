import Swiper, {SwiperSlide} from "./Swiper";
import {ProductCategoryInterface, SharedProductInterface, UserProductPhotosInterface} from "../../slices";
import {encrypt, GetCategoryName, S3ProductImage} from "../../helper";
import * as Images from "../../assets/images";
import {Link} from "react-router-dom";
import React from "react";

interface Props {
    products: SharedProductInterface[];
    productCategories: ProductCategoryInterface[];
}

export const SharedProductSwiper = (props: Props) => {
    const { products, productCategories } = props;
    return (
        <Swiper>
            {products && products.length > 0 && products.map((sharedProduct: SharedProductInterface, index: number) => {
                const product = sharedProduct.userProducts;
                if(!product){
                    return null;
                }
                let product_photos = product.product_photos? product.product_photos : [];
                let image = product_photos && (product_photos.find((image: UserProductPhotosInterface) => image.default_image) ?? product_photos[0]);
                let fullName = ([sharedProduct.shared_product_users.first_name ?? "", sharedProduct.shared_product_users.last_name ?? ""].join(" ")) ?? "";
                return (
                    <SwiperSlide key={index}>
                        <Link className="slider-inner-product slider-inner full-width"
                              to={`/productDetail/${product.id}`}>
                            <S3ProductImage image={image} src={Images.DefaultProduct} alt=""/>
                            <div className={`overlay-text shared-overlay-text`}>
                                <p>{product.product_name.toLowerCase()}</p>
                                <span>{GetCategoryName(product.product_category_id, productCategories)}</span>
                                <div className="shared">
                                            <div className="share-by">Shared By</div>
                                            <div className="share-Name">
                                                {fullName}
                                            </div>
                                            
                                        </div>
                            </div>
                        </Link>
                    </SwiperSlide>
                )
            })}
        </Swiper>
    );
};
