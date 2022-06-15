import React, {useEffect, useState} from "react";
import Select from "../../components/Select";
import _ from "lodash";
import {Link, useNavigate, useParams} from "react-router-dom";
import {useAppDispatch, useAppSelector} from "../../hooks";
import {
    addProductImages,
    deleteProductImage,
    getProduct,
    getProductCategories,
    ProductWithAdditivesState,
    pushAlertMessage,
    SetProductDefaultImage,
    startAnimation,
    stopAnimation,
    updateProduct,
    UpdateProductInterface,
    UserProductPhotosInterface
} from "../../slices";
import {convertError} from "../../utils";
import * as Images from "../../assets/images";
import { LoaderButtonIcon, MessageAlertDiv, S3ProductImage } from "../../helper";
import {Tooltip} from "@mui/material";

interface OptionType {
    label: string;
    value: string | number;
}

interface DefaultImageInterface {
    type: string;
    id: string | number | undefined;
}

interface productDataInterfaceType {
    productName: string;
    productCategory: string | number | undefined;
    productDescription: string;
    existingImages: UserProductPhotosInterface[];
    imageFiles: File[];
    defaultImage: DefaultImageInterface;
}

interface productStateType extends productDataInterfaceType {
    existingImagesDeletedIds: number[],
    imageFilesError: string;
    productNameError: string;
    productCategoryError: string;
    productDescriptionError: string;
    loading: boolean;
    defaultImage: DefaultImageInterface;
    defaultImageId: undefined | number;
}

export const EditProduct = () => {

    const dispatch = useAppDispatch();
    const navigate = useNavigate();
    const params = useParams();
    let existingProductData = null as any;

    const [state, setState] = useState<productStateType>({
        imageFiles: [],
        defaultImageId: undefined,
        defaultImage: {type: "existing", id: undefined},
        existingImages: [],
        existingImagesDeletedIds: [],
        imageFilesError: "",
        productName: "",
        productNameError: "",
        productCategory: "",
        productCategoryError: "",
        productDescription: "",
        productDescriptionError: "",
        loading: false
    });

    const productData = useAppSelector((state) => state.product.product);
    const productCategories = useAppSelector((state) => state.productCategories.data);
    const productCategoryOptions = productCategories && _.map(productCategories, (category, index) => ({
        label: category.name,
        value: category.id
    }));

    useEffect(() => {
        async function GetData() {
            const {id} = params;
            await dispatch(startAnimation());
            await dispatch(getProduct(id, () => navigate('/', {replace: true})));
            await dispatch(getProductCategories());
            await dispatch(stopAnimation());
        }

        GetData();
    }, []);


    useEffect(() => {
        if (productData !== existingProductData) {
            existingProductData = productData;
            setProductData();
        }
    }, [productData]);

    const setProductData = () => {
        if (productData) {
            const productStateData: productDataInterfaceType = getProductStateData(productData);
            setState(prevState => ({...prevState, ...productStateData}));
        }
    }

    const getProductStateData = (productData: ProductWithAdditivesState) => {
        const {product_name, product_category_id, description, product_photos} = productData;
        let existingImages = [] as UserProductPhotosInterface[], defaultId = undefined as number | undefined;
        product_photos && _.map(product_photos, (data, index: number) => {
            existingImages.push(data);
            if (data.default_image) {
                defaultId = data.id;
            }
        });
        return ({
            productName: product_name, productCategory: product_category_id,
            productDescription: description, existingImages: existingImages,
            defaultImage: {type: "existing", id: defaultId},
            defaultImageId: defaultId,
            imageFiles: []
        })
    }

    const uploadImage = (event: React.ChangeEvent<HTMLInputElement>) => {
        const {files} = event.target;
        if (files) {
            let fileData = _.map(files, (file) => file);
            let fixSizeExceeded = fileData.find((data) => data.size > 20 * 1024000);
            if (fixSizeExceeded) {
                dispatch(pushAlertMessage({message: "imageUpload.exceedSizeLimit20mb", type: "error"}));
                return;
            }
            if ([...state.imageFiles, ...fileData, ...existingImages].length > 10) {
                let remainingCount = (10 - [...state.imageFiles, ...existingImages].length);
                const remainingFiles = fileData.filter((data, index)=> index < remainingCount );
                setState(prevState => ({...prevState,
                    imageFiles: [...prevState.imageFiles, ...remainingFiles],
                    imageFilesError: ""}));
                dispatch(pushAlertMessage({message: "imageUpload.limit10", type: "error"}));
            } else {
                setState(prevState => ({
                    ...prevState,
                    imageFiles: [...prevState.imageFiles, ...fileData],
                    imageFilesError: ""
                }));
            }
        }
        event.target.files = null;
    };

    const removeImage = (key: number, defaultImage: boolean) => {
        const imageFiles = [...state.imageFiles.slice(0, key).concat(...state.imageFiles.slice(key + 1))];
        if (defaultImage) {
            if (state.existingImages.length > 0) {
                markDefaultImage('existing', state.existingImages[0].id)
            } else {
                markDefaultImage('new', 0)
            }
        }
        setState(prevState => ({...prevState, imageFiles: imageFiles}));
    }

    const markDefaultImage = (type: 'existing' | 'new', id: number | string | undefined) => {
        setState(prevState => ({...prevState, defaultImage: {type, id}}));
    }

    const removeExistingImage = (key: number, id: number, defaultImage: boolean) => {
        const existingImages = [...state.existingImages.slice(0, key).concat(...state.existingImages.slice(key + 1))];
        if (defaultImage) {
            if(existingImages.length > 0){
                markDefaultImage('existing', existingImages[0].id);
            } else {
                markDefaultImage('new', 0);
            }
        }
        setState(prevState => ({
            ...prevState,
            existingImages: existingImages,
            existingImagesDeletedIds: [...state.existingImagesDeletedIds, id]
        }));
    }

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
        const {name, value} = e.target;
        setState(prevState => ({...prevState, [name]: value, [`${name}Error`]: ""}))
    }

    const checkValidation = (e: React.FocusEvent<HTMLInputElement>) => {
        const {name, value} = e.target;
        if (value.length === 0) {
            setState(prevState => ({...prevState, [`${name}Error`]: `${name}.required`}));
        }
    }

    const resetErrorMessage = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
        const {name} = e.target;
        setState(prevState => ({...prevState, [`${name}Error`]: ""}));
    }

    const startLoading = () =>{
        setState(prevState => ({...prevState, loading: true}));
    }

    const stopLoading = () =>{
        setState(prevState => ({...prevState, loading: false}));
    }

    const handleUpdateProduct = async (event: React.MouseEvent<HTMLButtonElement>) => {
        event.preventDefault();
        const {id: productId} = params;
        if (!validate() || !productId) return null;

        const ImageDataChanged = ValidateImageDataChanged(),
              ProductDataChanged = validateChanges(),
              DefaultImageChanged = validateDefaultImageChange();

        if(ImageDataChanged || ProductDataChanged || DefaultImageChanged){

            if(DefaultImageChanged){
                startLoading();
                const onlyDefaultImageChanged = !(ImageDataChanged || ProductDataChanged);
                await dispatch(SetProductDefaultImage(productId,{image_id: state.defaultImage.id}, onlyDefaultImageChanged, (response)=>{
                    if(!!response.status && onlyDefaultImageChanged){
                        navigateToUploadLabel(true);
                        stopLoading();
                    }
                }));
            }

            if(ImageDataChanged){
                const { existingImagesDeletedIds, imageFiles, defaultImage } = state;
                startLoading();
                const newImageUploaded = imageFiles && imageFiles.length > 0;
                if (existingImagesDeletedIds.length > 0) {
                    await dispatch(deleteProductImage({product_id: productId, image_ids: existingImagesDeletedIds}, !newImageUploaded, (response)=>{
                        if(!!response.status && !newImageUploaded){
                            navigateToUploadLabel(true);
                            stopLoading();
                        }
                    }));
                }
                if (imageFiles && imageFiles.length > 0) {
                    let newImagesParams = new FormData();
                    _.map(imageFiles, async (imageFile: File, index: number) => {
                        if(defaultImage.type === 'new' && defaultImage.id == index){
                            newImagesParams.append(`default_image`, imageFile);
                        } else {
                            newImagesParams.append(`images${index + 1}`, imageFile);
                        }
                    });
                    await dispatch(addProductImages({id: productId, imageParams: newImagesParams}, !ProductDataChanged, (response)=>{
                        if(!!response.status && !ProductDataChanged){
                            navigateToUploadLabel(true);
                            stopLoading();
                        }
                    }));
                }
            }

            if(ProductDataChanged) {
                const {productName, productCategory, productDescription} = state;
                startLoading();
                const paramsData: UpdateProductInterface = {
                    product_name: productName.trim(),
                    product_category_id: productCategory,
                    product_description: productDescription.trim()
                }
                await dispatch(updateProduct(productId, paramsData, ()=> navigateToUploadLabel(true)));
                stopLoading();
            }
        } else {
            navigateToUploadLabel(true)
        }
    }

    const navigateToUploadLabel = (replace?: boolean) =>{
        const { id: productId} = params;
        navigate(`/uploadLabel/${productId}`, {replace: !!replace});
    }

    const ValidateImageDataChanged = () => {
        const { existingImagesDeletedIds, imageFiles } = state;
        return(existingImagesDeletedIds.length > 0 || imageFiles.length > 0);
    }

    const validateDefaultImageChange = () =>{
        const { defaultImage, defaultImageId } = state;
        return (defaultImage.type === 'existing' && defaultImage.id != defaultImageId);
    }

    const validateChanges = () => {
        if (!productData) return false;
        const {productName, productCategory, productDescription } = state;
        const productStateData: productDataInterfaceType = getProductStateData(productData);
        if (productName.trim() !== productStateData.productName.trim()) {
            return true;
        }
        if (productDescription.trim() !== productStateData.productDescription.trim()) {
            return true;
        }
        if (productCategory !== productStateData.productCategory) {
            return true;
        }
        return false;
    }

    const validate = () => {
        let error = false;
        setState(prevState => ({
            ...prevState,
            productNameError: "", productCategoryError: "", productDescriptionError: "", imageFilesError: ""
        }));
        if (state.productName.length === 0) {
            setState(prevState => ({...prevState, productNameError: convertError('productName.required')}));
            error = true;
        }
        if (state.productCategory === "") {
            setState(prevState => ({...prevState, productCategoryError: convertError('productCategory.required')}));
            error = true;
        }
        if (state.productDescription === "") {
            setState(prevState => ({
                ...prevState,
                productDescriptionError: convertError('productDescription.required')
            }));
            error = true;
        }
        if (!state.imageFiles?.length && !state.existingImages?.length) {
            setState(prevState => ({...prevState, imageFilesError: convertError('imageFile.required')}));
            error = true;
        }
        return !error;
    }

    const {imageFiles, existingImages} = state;

    return (
        <>
            <section className="main-section">
                <div className="container">
                    <div className="inner-section">
                        <div className="d-flex w-100 mb-3 flex-wrap heading">
                            <h2>
                                <Link to={'/products'} className={state.loading ? 'disabled' : ''}>
                                    <img src={Images.ChevronLeftSvg} className="me-3"/>
                                </Link>
                                Edit Product
                            </h2>
                        </div>

                        <form id={"login-form"} role="form">
                            <div className="row">
                                <div className="col-sm-5 uploadImage uploadImage1">

                                    <input className="form-control"
                                           type="file"
                                           value=""
                                           accept={"image/png, image/jpg, image/jpeg, image/tif"}
                                           multiple={true}
                                           id="formFile"
                                           onChange={uploadImage}/>

                                    {
                                        !((imageFiles && imageFiles.length !== 0) || (existingImages && existingImages.length !== 0)) ?
                                            <>
                                                <div
                                                    className={`multipleUpload uploadSec ${state.imageFilesError ? "error" : ""}`}>
                                                    <label className="uploadBtn1 cursor-pointer" htmlFor="formFile">
                                                        <img className="dummy" src={Images.DummySvg} alt=""/>
                                                        <div>
                                                            <span className="mt-2">UPLOAD PHOTOS</span>
                                                        </div>
                                                    </label>
                                                </div>
                                                <MessageAlertDiv message={state.imageFilesError} type={"error"}/>
                                            </>
                                            :
                                            <div className="multipleUpload">
                                                <div className="row">
                                                    {
                                                        existingImages && _.map(existingImages, (image, key) => {
                                                                const defaultImage = (state.defaultImage.type === 'existing' && state.defaultImage.id == image.id);
                                                                return (
                                                                    <div className="col-sm-4" key={key}>
                                                                        <div className="multiImg">
                                                                            <S3ProductImage image={image}
                                                                                            className="fullImg"
                                                                                            alt=""/>
                                                                            {
                                                                                !state.loading &&
                                                                                <>
                                                                                    {
                                                                                        defaultImage ?
                                                                                            <label className={`markDefaultBtn default-marked`}>
                                                                                                <img src={Images.StarGreenSvg}/>
                                                                                            </label>
                                                                                            :
                                                                                            <Tooltip title="Mark default Image">
                                                                                                <label className={`markDefaultBtn default-unmarked`}
                                                                                                    onClick={() => markDefaultImage("existing", image.id)}>
                                                                                                    <img src={Images.StarOutlineSvg}/>
                                                                                                </label>
                                                                                            </Tooltip>
                                                                                    }
                                                                                    <Tooltip title="Delete Image">
                                                                                        <label className="removeBtn"
                                                                                               onClick={() => removeExistingImage(key, image.id, defaultImage)}>
                                                                                                <img src={Images.CloseImageIcon}/>
                                                                                        </label>
                                                                                    </Tooltip>
                                                                                </>
                                                                            }
                                                                        </div>
                                                                    </div>
                                                                )
                                                            }
                                                        )
                                                    }
                                                    {
                                                        imageFiles && _.map(imageFiles, (image, key) => {
                                                                const defaultImage = (state.defaultImage.type === 'new' && state.defaultImage.id == key);
                                                                return (
                                                                    <div className="col-sm-4" key={key}>
                                                                        <div className="multiImg">
                                                                            <img className="fullImg"
                                                                                 alt=""
                                                                                 src={image ? URL.createObjectURL(image) : ""}/>
                                                                            {
                                                                                !state.loading &&
                                                                                <>
                                                                                    {
                                                                                        defaultImage ?
                                                                                            <label className={`markDefaultBtn default-marked`}>
                                                                                                <img src={Images.StarGreenSvg}/>
                                                                                            </label>
                                                                                            :
                                                                                            <Tooltip title="Mark default Image">
                                                                                                <label className={`markDefaultBtn default-unmarked`}
                                                                                                       onClick={() => markDefaultImage("new", key)}>
                                                                                                        <img src={Images.StarOutlineSvg}/>
                                                                                                </label>
                                                                                            </Tooltip>
                                                                                    }
                                                                                    <Tooltip title="Delete Image">
                                                                                        <label className="removeBtn"
                                                                                               onClick={() => removeImage(key, defaultImage)}>
                                                                                                <img src={Images.CloseImageIcon}/>
                                                                                        </label>
                                                                                    </Tooltip>
                                                                                </>
                                                                            }
                                                                        </div>
                                                                    </div>
                                                                )

                                                            }
                                                        )
                                                    }
                                                    {
                                                        ((existingImages.length + imageFiles.length) < 10 && !state.loading) &&
                                                        <div className="col-sm-4">
                                                            <div className="multiImg">
                                                                <div className="d-flex align-items-center justify-content-center flex-column">
                                                                    <Tooltip title="Upload Images">
                                                                        <label className="uploadBtn1 cursor-pointer" htmlFor="formFile">
                                                                            <img className="dummy" src={Images.DummySvg}/>
                                                                            <div>
                                                                                <span className="mt-2">Add More</span>
                                                                            </div>
                                                                        </label>
                                                                    </Tooltip>
                                                                </div>
                                                            </div>
                                                        </div>
                                                    }
                                                </div>
                                            </div>
                                    }
                                    <MessageAlertDiv message={"uploadFile.limit.files10.size20mb"} className={"font-12px"} type={"success"}/>
                                </div>

                                <div className="col-sm-7 form-section-outer1">
                                    <div className="row">
                                        <div className="col-sm-6">
                                            <div className="form-outline mb-4 formInput">
                                                <label className="form-label">
                                                    Product Name
                                                    <b className="text-danger m-lg-1">*</b>
                                                </label>
                                                <input type="text"
                                                       placeholder="Enter Product Name"
                                                       className={`form-control ${state.productNameError ? "error" : ""}`}
                                                       name="productName"
                                                       required={true}
                                                       maxLength={50}
                                                       onBlur={checkValidation}
                                                       onFocus={resetErrorMessage}
                                                       onChange={handleChange}
                                                       disabled={state.loading}
                                                       value={state.productName}/>
                                                <MessageAlertDiv message={state.productNameError} type={"error"}/>
                                            </div>
                                        </div>

                                        <div className="col-sm-6">
                                            <div className="form-outline mb-4 formInput">
                                                <label className="form-label" htmlFor="form2Example1">
                                                    Product Category
                                                    <b className="text-danger m-lg-1">*</b>
                                                </label>
                                                <Select value={state.productCategory}
                                                        name="productCategory"
                                                        onChange={handleChange}
                                                        required={true}
                                                        disabled={state.loading}
                                                        options={productCategoryOptions}
                                                        className={`form-select ${state.productCategoryError ? "error" : ""}`}/>
                                                <MessageAlertDiv message={state.productCategoryError} type={"error"}/>
                                            </div>
                                        </div>

                                        <div className="col-sm-12">
                                            <div className="form-outline mb-4 formInput">
                                                <label className="form-label" htmlFor="form2Example1">
                                                    Product Description
                                                    <b className="text-danger m-lg-1">*</b>
                                                </label>
                                                <textarea name="productDescription"
                                                          className={`form-control ${state.productDescriptionError ? "error" : ""}`}
                                                          placeholder="Add Description"
                                                          onChange={handleChange}
                                                          onFocus={resetErrorMessage}
                                                          onBlur={checkValidation}
                                                          disabled={state.loading}
                                                          maxLength={5000}
                                                          value={state.productDescription}
                                                          rows={5}/>
                                                <MessageAlertDiv message={state.productDescriptionError}
                                                                 type={"error"}/>
                                            </div>
                                        </div>


                                        <div
                                            className="col-sm-12 mt-2 d-flex justify-content-end w-100 align-items-center flex-wrap">
                                            <button onClick={handleUpdateProduct}
                                                    className="btn-primary  ms-3 mb-2 "
                                                    disabled={state.loading}>
                                                Update
                                                <LoaderButtonIcon loading={state.loading}/>
                                            </button>
                                            <Link to={`/uploadLabel/${params.id}`} className="btn-outline ms-3 mb-2 ">
                                                Edit Ingredients
                                            </Link>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </form>
                    </div>
                </div>
            </section>
        </>
    )
}
