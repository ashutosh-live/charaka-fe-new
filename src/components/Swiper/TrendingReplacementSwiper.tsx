import Swiper, { SwiperSlide } from "./Swiper";
import { ProductCategoryInterface, ProductInterface } from "../../slices";
import { GetCateoryName, S3ProductImage } from "../../helper";
import * as Images from '../../assets/images';

interface Props {
    products: ProductInterface[];
    productCategories: ProductCategoryInterface[];
    onDelete?: (id: number) => void;
    showDelete: boolean;
}

export const TrendingReplacementSwiper = (props: Props) => {
    const { products, onDelete, productCategories, showDelete } = props;
    return (
        <Swiper>
            {products && products.map((product: ProductInterface | any, index: number) => {
                let image = product.product_photos && product.product_photos[0];
                return (
                    <SwiperSlide key={index}>
                        <div className="slider-inner full-width">
                            <S3ProductImage image={image} alt=""/>
                            <div className={`overlay-text ${!image ? 'overlay-text-hover' : ''}`}>
                                {showDelete &&
                                <button className="delete-icon" onClick={() => onDelete && onDelete(product.id)}>
                                    <img src={Images.DeleteSvg} alt=""/>
                                </button>}
                                <p>{product.product_name}</p>
                                <span>{GetCateoryName(product.product_category_id, productCategories)}</span>
                            </div>
                        </div>
                    </SwiperSlide>
                )
            })}
        </Swiper>
    );
};
