import React, {useEffect, useState} from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useAppDispatch } from "../../hooks";
import {
    DeleteReplacementToList,
    getProduct,
    getProductCategories,
    openDialog,
    closeDialog,
    startAnimation,
    stopAnimation
} from "../../slices";
import { IngredientList, ProductDetailComponent, SearchReplacementComponent } from "../../components/Product";
import { decryptNumber, MessageAlertDiv, NavigateWithToaster } from "../../helper";
import * as Images from "../../assets/images";
import {CONFIRMATION_BOX} from "../../components/DialogComponents";

interface IObjectKeys {
    [key: string]: any;
}

interface ProductDetailStateInterface extends IObjectKeys {
    loading: boolean;
    commentBoxOpened: boolean;
    comment: string;
    commentError: string;
    commentState: string;
}

const DefaultProductDetailState: ProductDetailStateInterface = {
    loading: false,
    commentBoxOpened: false,
    comment: "",
    commentError: "",
    commentState: "new",
}

export const ProductDetail = () => {
    const dispatch = useAppDispatch();
    const navigate = useNavigate();
    const params = useParams();
    const productId = decryptNumber(params.product_id);
    if(isNaN(productId)){
        return(<NavigateWithToaster  message={"product.invalidId"} type={'error'} to={'/'} replace={true}/>);
    }
    const [state, setState] = useState<ProductDetailStateInterface>(DefaultProductDetailState);

    useEffect(() => {
        async function GetData() {
            await dispatch(startAnimation());
            await dispatch(getProductCategories());
            await dispatch(getProduct(productId, () => navigate('/', {replace: true})));
            await dispatch(stopAnimation());
        }

        GetData();
    }, []);

    const handleChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
        const {name, value} = e.target;
        setState(prevState => ({...prevState, [name]: value}))
    }

    const resetErrorMessage = (e: React.FocusEvent<HTMLTextAreaElement>) => {
        const {name} = e.target;
        setState(prevState => ({...prevState, [`${name}Error`]: ""}))
    }

    const toggleValue = (name: string) => {
        setState(prevState => ({...prevState, [name]: !state[name]}));
    }

    const handleSubmit = (event: React.MouseEvent<HTMLButtonElement>) => {
        event.preventDefault();
        if(state.comment.trim().length === 0){
            setState(prevState => ({...prevState, commentError: "comment.required"}));
        } else {
            setState(prevState => ({...prevState, commentError: "", commentBoxOpened: false, commentState: "save"}));
        }
    }

    const deleteSearchAdditive = async (plantAdditiveReplacementId: number) =>{
        dispatch(closeDialog())
        await dispatch(startAnimation());
        await dispatch(DeleteReplacementToList(productId, plantAdditiveReplacementId));
        await dispatch(stopAnimation());
    }

    const openDeleteSearchAdditiveModal = (plantAdditiveReplacementId: number) =>{
        dispatch(openDialog({
            config: CONFIRMATION_BOX,
            options: {
                confirmationText: "Are you sure you want to delete this selected replacement?",
                submit: async () => await deleteSearchAdditive(plantAdditiveReplacementId)
            }
        }));
    }

    return (
        <>
            <section className="main-section">
                <div className="container">
                    <div className="inner-section">
                        <ProductDetailComponent disabled={state.loading}
                                                showButtons={true}
                                                encryptedProductId={params.product_id ?? ""}
                                                productId={productId}/>

                        <div className="additivesList">
                            <IngredientList title="Ingredients"
                                            limit={10}
                                            searchAvailable={true}
                                            productId={productId}/>

                            <SearchReplacementComponent productId={productId}
                                                        deleteSearchAdditive={openDeleteSearchAdditiveModal}/>


                            {
                                state.comment === "" && state.commentBoxOpened == false ?
                                    <div
                                        className="d-flex mt-4 d-flex justify-content-end align-items-center flex-wrap">
                                        <button className="btn-primary ms-3"
                                                onClick={() => toggleValue('commentBoxOpened')}>Add Comment
                                        </button>
                                    </div>
                                    :
                                    <>
                                        {
                                            state.commentBoxOpened == false ?
                                                <>
                                                    <div className="form-outline mb-4 mt-5 formInput">
                                                        <label className="form-label cursor-pointer"
                                                               onClick={() => toggleValue('commentBoxOpened')}>
                                                            Comment
                                                            <img src={Images.EditGreenSvg} className="edit-comment" alt=""/>
                                                        </label>
                                                        <hr className="m-2 mr-0 ml-0"/>
                                                        <p>
                                                            {state.comment}
                                                        </p>

                                                    </div>
                                                </>
                                                :
                                                <>
                                                    <div className="form-outline mb-4 mt-5 formInput">
                                                        <label className="form-label">
                                                            {state.commentState === "new" ? "Add" : "Edit"} Comment
                                                        </label>
                                                        <textarea name="comment"
                                                                  className={`form-control ${state.commentError ? "error" : ""}`}
                                                                  placeholder="Enter your comment"
                                                                  onChange={handleChange}
                                                                  disabled={state.loading}
                                                                  onFocus={resetErrorMessage}
                                                                  value={state.comment}
                                                                  rows={2}/>
                                                        <MessageAlertDiv message={state.commentError} type={'error'} />
                                                    </div>
                                                    <div className="d-flex mt-4 d-flex justify-content-end align-items-center flex-wrap">
                                                        <button className="btn-primary ms-3"
                                                                onClick={handleSubmit}>
                                                            {state.commentState === "new" ? "Submit" : "Update"}
                                                        </button>
                                                    </div>
                                                </>
                                        }

                                    </>
                            }
                        </div>
                    </div>
                </div>
            </section>
        </>
    )
}
