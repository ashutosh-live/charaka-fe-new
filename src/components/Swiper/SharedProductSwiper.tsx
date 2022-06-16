import Swiper, {SwiperSlide} from "./Swiper";
import {ProductCategoryInterface, SharedProductInterface, UserProductPhotosInterface} from "../../slices";
import {GetCategoryName, S3ProductImage} from "../../helper";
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
                const product = sharedProduct.userProducts;
                let product_photos = product.product_photos;
                let image = product_photos && (product_photos.find((image: UserProductPhotosInterface) => image.default_image) ?? product_photos[0]);
                let fullName = ([product.product_users.first_name ?? "", product.product_users.last_name ?? ""].join(" ")) ?? "";
                return (
                    <SwiperSlide key={index}>
                        <div className="slider-inner-product slider-inner full-width">
                            <S3ProductImage image={image} src={Images.NotFoundImage} alt=""/>
                            <div className={`overlay-text shared-overlay-text`}>
                                {showDelete &&
                                <button className="delete-icon" onClick={() => onDelete && onDelete(sharedProduct.id)}>
                                    <img src={Images.DeleteSvg} alt=""/>
                                </button>
                                }
                                <p>{product.product_name.toLowerCase()}</p>
                                <span>{GetCategoryName(product.product_category_id, productCategories)}</span>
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
