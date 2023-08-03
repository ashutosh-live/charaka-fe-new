/* eslint-disable jsx-a11y/label-has-associated-control */
import React, { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useAppDispatch, useAppSelector } from '../../hooks';
import {
  DeleteReplacementToList,
  getProduct,
  getProductCategories,
  GetProductFormulations,
  GetPlantReplacementGroups,
  openDialog,
  closeDialog,
  startAnimation,
  stopAnimation,
  SaveProductComment,
} from '../../slices';
import {
  IngredientList,
  ProductDetailComponent,
  ProductFormuations,
  ReplacementGroups,
  SearchReplacementComponent,
} from '../../components/Product';
import {
  decryptNumber,
  fetchProjectSettings,
  MessageAlertDiv,
  NavigateWithToaster,
} from '../../helper';
import * as Images from '../../assets/images';
import { CONFIRMATION_BOX } from '../../components/DialogComponents';
import { getProductTeamMembersByProductId } from '../../slices/productTeamMembers';
import { getKPIByProductId } from '../../slices/productKpis';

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
  comment: '',
  commentError: '',
  commentState: 'new',
};

export const ProductDetail = () => {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const params = useParams();
  const productId = +params.product_id;
  if (isNaN(productId)) {
    return (
      <NavigateWithToaster
        message={'product.invalidId'}
        type={'error'}
        to={'/'}
        replace={true}
      />
    );
  }
  const [state, setState] = useState<ProductDetailStateInterface>(
    DefaultProductDetailState
  );
  const productComment = useAppSelector(
    (state) => state.product.productComment
  );
  const { projectSettings } = useAppSelector(
    (state) => state.projectSettings
  );
  const productTeamMemberData = useAppSelector(
    (state) => state.productTeamMembers.teamMemberData
  );

  useEffect(() => {
    async function GetData() {
      await dispatch(startAnimation());
      await dispatch(getProductCategories());
      await dispatch(
        getProduct(productId, () => navigate('/', { replace: true }))
      );
      await dispatch(GetProductFormulations(productId,null,null, () => navigate('/', { replace: true }))
      );
      await dispatch(GetPlantReplacementGroups(productId, () => navigate('/', { replace: true }))
      );
      await dispatch(getProductTeamMembersByProductId(productId)
      );
      await dispatch(getKPIByProductId(productId)
      );
      await dispatch(stopAnimation());
    }

    GetData();
  }, []);

  useEffect(() => {
    if (productComment && productComment.comment) {
      setState((prevState) => ({
        ...prevState,
        DefaultProductDetailState,
        comment: productComment.comment,
      }));
    } else {
      setState((prevState) => ({ ...prevState, DefaultProductDetailState }));
    }
  }, [productComment]);

  const handleChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setState((prevState) => ({ ...prevState, [name]: value }));
  };

  const resetErrorMessage = (e: React.FocusEvent<HTMLTextAreaElement>) => {
    const { name } = e.target;
    setState((prevState) => ({ ...prevState, [`${name}Error`]: '' }));
  };

  const toggleValue = (name: string) => {
    setState((prevState) => ({ ...prevState, [name]: !state[name] }));
  };

  const handleSubmit = async (event: React.MouseEvent<HTMLButtonElement>) => {
    event.preventDefault();
    if (state.comment.trim().length === 0) {
      setState((prevState) => ({
        ...prevState,
        commentError: 'comment.required',
      }));
    } else {
      await dispatch(startAnimation());
      await dispatch(
        SaveProductComment(productId, state.comment, () => {
          setState((prevState) => ({
            ...prevState,
            commentError: '',
            commentBoxOpened: false,
            commentState: 'save',
          }));
        })
      );
      await dispatch(stopAnimation());
    }
  };

  const deleteSearchAdditive = async (plantAdditiveReplacementId: number) => {
    dispatch(closeDialog());
    await dispatch(startAnimation());
    await dispatch(
      DeleteReplacementToList(productId, plantAdditiveReplacementId)
    );
    await dispatch(stopAnimation());
  };

  const openDeleteSearchAdditiveModal = (
    plantAdditiveReplacementId: number
  ) => {
    dispatch(
      openDialog({
        config: CONFIRMATION_BOX,
        options: {
          confirmationText:
            'Are you sure you want to delete this selected replacement?',
          submit: async () =>
            await deleteSearchAdditive(plantAdditiveReplacementId),
        },
      })
    );
  };

  return (
    <>
      <section className="main-section">
        <div className="container">
          <div className="inner-section">
            <ProductDetailComponent
              disabled={state.loading}
              showButtons={true}
              encryptedProductId={params.product_id ?? ''}
              productId={productId}
            />

            <div className="additivesList">
              <IngredientList
                title="Ingredients"
                limit={10}
                searchAvailable={true}
                productId={productId}
                productTeamMemberData={productTeamMemberData}
                projectSettingsFlag={projectSettings.length ? fetchProjectSettings(projectSettings) : false}
              />

              <SearchReplacementComponent
                productId={productId}
                deleteSearchAdditive={openDeleteSearchAdditiveModal}
              />

              <ReplacementGroups
                productId={productId}
                encryptedProductId={params.product_id ?? ''}
              />

              <ProductFormuations
                productId={productId}
                encryptedProductId={params.product_id ?? ''}
              />

              {state.comment === '' && state.commentBoxOpened == false ? (
                <div className="d-flex mt-4 d-flex justify-content-end align-items-center flex-wrap">
                  <button
                    className="btn-primary ms-3"
                    onClick={() => toggleValue('commentBoxOpened')}
                  >
                    Add Comment
                  </button>
                </div>
              ) : (
                <>
                  {state.commentBoxOpened == false ? (
                    <>
                      <div className="form-outline mb-4 mt-5 formInput">
                        <label
                          className="form-label cursor-pointer"
                          onClick={() => toggleValue('commentBoxOpened')}
                          aria-hidden={true}
                        >
                          Comment
                          <img
                            src={Images.EditGreenSvg}
                            className="edit-comment"
                            alt=""
                          />
                        </label>
                        <hr className="m-2 mr-0 ml-0" />
                        <span>{state.comment}</span>
                      </div>
                    </>
                  ) : (
                    <>
                      <div className="form-outline mb-4 mt-5 formInput">
                        <label className="form-label">
                          {state.commentState === 'new' ? 'Add' : 'Edit'}{' '}
                          Comment
                        </label>
                        <textarea
                          name="comment"
                          className={`form-control ${
                            state.commentError ? 'error' : ''
                          }`}
                          placeholder="Enter your comment"
                          onChange={handleChange}
                          disabled={state.loading}
                          onFocus={resetErrorMessage}
                          value={state.comment}
                          rows={2}
                        />
                        <MessageAlertDiv
                          message={state.commentError}
                          type={'error'}
                        />
                      </div>
                      <div className="d-flex mt-4 d-flex justify-content-end align-items-center flex-wrap">
                        <button
                          className="btn-primary ms-3"
                          onClick={handleSubmit}
                        >
                          {state.commentState === 'new' ? 'Submit' : 'Update'}
                        </button>
                      </div>
                    </>
                  )}
                </>
              )}
            </div>
          </div>
        </div>
      </section>
    </>
  );
};
