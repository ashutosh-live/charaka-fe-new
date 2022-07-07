import { Link, useLocation, useNavigate } from "react-router-dom";
import * as Images from "../../assets/images";
import Slider from "react-slick";
import _ from "lodash";
import { Camelize, encrypt, GetCategoryName, S3ProductImage } from "../../helper";
import { Tooltip } from "@mui/material";
import {
    closeDialog,
    createSharedProducts,
    deleteProduct,
    openDialog,
    startAnimation, stopAnimation,
    UserProductPhotosInterface
} from "../../slices";
import { CONFIRMATION_BOX, SHARE_PRODUCT } from "../DialogComponents";
import { useAppDispatch, useAppSelector } from "../../hooks";
import { useEffect, useState } from "react";


const sliderSetting = {
    slidesToShow: 1,
    slidesToScroll: 1,
    arrows: false,
    dots: true
}

interface ProductDetailPropsInterface {
    disabled: boolean;
    productId: number;
    showButtons?: boolean;
    encryptedProductId: string;
}

interface ProductDetailStateInterface {
    productName: string;
    productCategory: string;
    productDescription: string;
    images: UserProductPhotosInterface[];
    userProductId: number;
}

const DefaultProductState: ProductDetailStateInterface = {
    productName: "",
    productCategory: "",
    productDescription: "",
    images: [],
    userProductId: -1,
}


export const ProductDetailComponent = (props: ProductDetailPropsInterface) => {
    const dispatch = useAppDispatch();
    const navigate = useNavigate();
    const location = useLocation();

    const [state, setState] = useState<ProductDetailStateInterface>(DefaultProductState);

    const currentUser = useAppSelector((state) => state.auth.userDetails);
    const productData = useAppSelector((state) => state.product.product);
    const productCategories = useAppSelector((state) => state.productCategories.data);

    useEffect(() => {
        setProductData();
    }, [productData]);

    const setProductData = () => {
        if(productData){
            const { product_name, product_category_id, description, product_photos, user_id } = productData;
            let images = [] as UserProductPhotosInterface[];
            product_photos && _.map(product_photos, (data, index: number)=>{
                images.push(data);
            });
            setState(prevState => ({...prevState,
                productName: product_name, productCategory: GetCategoryName(product_category_id, productCategories),
                productDescription: description, images: images,
                userProductId: user_id
            }));
        } else {
            setState(prevState => ({...prevState, ...DefaultProductState}))
        }
    }

    const { images, productName, productCategory, productDescription, userProductId } = state;
    const { disabled, productId, showButtons, encryptedProductId } = props;

    const openSharedProductModal = () => {
        if(!encryptedProductId) {
            return null;
        }
        dispatch(openDialog({
            config: SHARE_PRODUCT,
            options: {
                productId,
                submit: async (tags: string[], callback: Function) => {
                    if (tags.length > 0) {
                        await dispatch(createSharedProducts(productId, encryptedProductId, tags, callback));
                    }
                },
                handleRevokeCancel: openSharedProductModal
            }
        }));
    }

    const openDeleteProductModal = (id: number, productName: string) => {
        dispatch(openDialog({
            config: CONFIRMATION_BOX,
            options: {
                confirmationText: `Are you sure you want to delete product (${productName})?`,
                submit: ()=> softDeleteProduct(id)
            }
        }));
    }

    const softDeleteProduct = async (id: number) =>{
        closeDialogBox();
        await dispatch(startAnimation());
        await dispatch(deleteProduct({id: id}, () => navigate('/products', {replace: true})));
        await dispatch(stopAnimation());
    }

    const closeDialogBox = () => {
        dispatch(closeDialog());
    }

    return(
        <>
            <div className="row">
                <div className="col-sm-3 productImg">
                    <div className="upImg">
                        <Slider {...sliderSetting} className="slider">
                            {
                                (images && images.length > 0 ) ? _.map(images, (image, key) => (
                                        <div key={key} className="upload-label-images">
                                            <S3ProductImage image={image} className="wh-176"/>
                                            {
                                                image.default_image &&
                                                <label className={`markDefaultBtn "default-marked"`}>
                                                    <Tooltip title="Default Image">
                                                        <img src={Images.StarGreenSvg}/>
                                                    </Tooltip>
                                                </label>
                                            }
                                        </div>
                                    ))
                                    :
                                    <>
                                        <img src={Images.DefaultProduct} className="wh-176"/>
                                    </>
                            }
                        </Slider>
                    </div>
                </div>

                <div className="col-sm-9 productDetail">
                    <h4>{productName}</h4>
                    <span>{productCategory}</span>
                    <p>
                        {productDescription}
                    </p>
                    {
                        showButtons &&
                        <div className="productBtnOuter">
                            <Link to={`/editProduct/${encrypt(productId)}`}
                                  state={{ fromUploadLabelScreen: !!(location.pathname && location.pathname.includes("/uploadLabel")) }}
                                  className={`productBtn transparent ${disabled ? 'disabled' : ''}`}>
                                Edit Product
                                <img src={Images.EditSvg} alt=""/>
                            </Link>
                            {
                                (currentUser && currentUser.id === userProductId) &&
                                <>
                                    <button className="productBtn transparent"
                                            disabled={disabled}
                                            onClick={() => openDeleteProductModal(productId,Camelize(productName))}>
                                        Delete Product <img src={Images.DeleteBlackSvg} alt=""/>
                                    </button>
                                    <button className="productBtn transparent"
                                            disabled={disabled}
                                            onClick={() => openSharedProductModal()}>
                                        Share Product <img src={Images.ShareSvg} alt=""/>
                                    </button>
                                </>
                            }
                        </div>
                    }
                </div>
            </div>
        </>
    )
}