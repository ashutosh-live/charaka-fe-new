import Swiper, {SwiperSlide} from "./Swiper";
import {ProductCategoryInterface, SharedProductInterface} from "../../slices";
import {GetCateoryName, S3ProductImage} from "../../helper";
import * as Images from "../../assets/images";

interface Props {
    products: SharedProductInterface[];
    productCategories: ProductCategoryInterface[];
    onDelete?: (id: number) => void;
    showDelete: boolean;
}

export const SharedProductSwiper = (props: Props) => {
    const {products, onDelete, productCategories, showDelete} = props;
    return (
        <Swiper>
            {products && products.map((sharedProduct: SharedProductInterface, index: number) => {
                let image = sharedProduct.user_product.product_photos && sharedProduct.user_product.product_photos[0];
                let fullName = ([sharedProduct.user_product.product_users.first_name ?? "", sharedProduct.user_product.product_users.last_name ?? ""].join(" ")) ?? "";
                return (
                    <SwiperSlide key={index}>
                        <div className="slider-inner full-width">
                            <S3ProductImage image={image} src={Images.NotFoundImage} alt=""/>
                            <div className={`overlay-text ${!image ? 'overlay-text-hover' : ''}`}>
                                {showDelete &&
                                <button className="delete-icon" onClick={() => onDelete && onDelete(sharedProduct.id)}>
                                    <img src={Images.DeleteSvg} alt=""/>
                                </button>
                                }
                                <p>{sharedProduct.user_product.product_name}</p>
                                <span>{GetCateoryName(sharedProduct.user_product.product_category_id, productCategories)}</span>
                                <div className="shared">
                                    <div className="share-by">Shared By</div>
                                    <div className="share-Name">
                                        {fullName}
                                    </div>
                                </div>
                            </div>
                        </div>
                    </SwiperSlide>
                )
            })}
        </Swiper>
    );
};
