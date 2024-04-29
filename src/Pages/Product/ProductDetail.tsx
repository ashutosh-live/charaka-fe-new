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
  setProductTabMenu,
  getComparedFormulationsList,
  deleteComparedFormulation,
} from '../../slices';
import {
  ComparedFormulations,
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
import { getKPIByProductId, getProductKpi } from '../../slices/productKpis';
import { PRODUCT_TAB_MENU } from '../../helper/Constants';
import { ProjectReport } from '../../components/Product/ProjectReport';
import { getProductVersion } from '../../slices/productVersion';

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
  const productFormulationList = useAppSelector(
    (state) => state.searchReplacement.productFormulationList
  );
  const productTeamMemberData = useAppSelector(
    (state) => state.productTeamMembers.teamMemberData
  );
  const productVersion = useAppSelector(
    (state) => state.productVersion
  )
  

  const { activeProductTabMenu } = useAppSelector((state) => state.tabMenu);
  const { comparedFormulationsListData } = useAppSelector((state) => state.comparedFormulations);
  const searchProductFormulationList = useAppSelector(
    (state) => state.searchReplacement.productFormulationList
  );
  const productKpiData = useAppSelector((state) => state.productKpis.productKpiData);
  
  useEffect(() => {
    async function GetData() {
      async function GetReportDetails() {
        await dispatch(getProduct(productId))
        await dispatch(GetProductFormulations(productId));
         await dispatch(getKPIByProductId(productId));
         await dispatch(getProductVersion())
       // await dispatch(getProductKpi())
      }
      await dispatch(startAnimation());
      if (activeProductTabMenu === 'product-ingredients') {
        await dispatch(getProductCategories());
        await handleProductDetailsAction("ingredients");
      } else if (activeProductTabMenu === 'selected-replacements') {
        await handleProductDetailsAction("selectedReplacements");
      } else if (activeProductTabMenu === 'replacement-groups') {
        await handleReplacementGroupsAction();
      } else if (activeProductTabMenu === 'compared-formulations') {
        await handleComparedFormulationsAction();
      }
      else if (activeProductTabMenu === 'project-report'){
        await GetReportDetails()
      }
      if (activeProductTabMenu === 'product-formulations' && (productFormulationList && productFormulationList.length === 0)) {
        await handleProductDetailsAction("");

      }
      await dispatch(stopAnimation());
    }
    GetData();
  }, [activeProductTabMenu]);


  async function handleProductDetailsAction(type: string) {
    await dispatch(getProduct(productId, () => navigate('/', { replace: true })));
    if (["ingredients"].includes(type)) {
      await dispatch(getProductTeamMembersByProductId(productId));
    }
    if (productFormulationList && productFormulationList.length === 0) {
      await handleProductFormulationsAction();
    }
  }

  async function handleReplacementGroupsAction() {
    await handleProductDetailsAction("");
    await dispatch(GetPlantReplacementGroups(productId, () => navigate('/', { replace: true })));
  }

  async function handleProductFormulationsAction() {
    await dispatch(GetProductFormulations(productId, {}, () => navigate('/', { replace: true })));
    await dispatch(GetPlantReplacementGroups(productId));
    await dispatch(getKPIByProductId(productId));
  }

  async function handleComparedFormulationsAction() {
    await handleProductDetailsAction("");
    await dispatch(getComparedFormulationsList(productId));
  }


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

  const openDeleteComparedFormulationModal = (ids: number[], name: string) => {
    dispatch(
      openDialog({
        config: CONFIRMATION_BOX,
        options: {
          confirmationText: `Are you sure you want to delete Compared Formulation (${name})?`,
          submit: async () => {
            if (activeProductTabMenu === 'compared-formulations') {
              dispatch(closeDialog());
              await dispatch(startAnimation());
              await dispatch(deleteComparedFormulation(productId, ids));
              await handleComparedFormulationsAction();
              await dispatch(stopAnimation());
            }
          },
        },
      })
    );
  };

  const viewComparedFormulations = async (comparedId: number, ids: any, parameters: any) => {
    const formualtionIds = ids.split(',').map(Number);
    const formulationParameter = parameters.split(',')
    navigate(`/viewComparedFormulation/${comparedId}`, { state: { productId: productId, formulation: formualtionIds, formulationParameter } })

  }

  const renderTab = () => {
    if (activeProductTabMenu === 'product-ingredients') {
      return (
        <IngredientList
          title="Ingredients"
          limit={10}
          searchAvailable={true}
          productId={productId}
          productTeamMemberData={productTeamMemberData}
          projectSettingsFlag={projectSettings.length ? fetchProjectSettings(projectSettings) : false}
        />
      );
    } else if (activeProductTabMenu === 'selected-replacements') {
      return <SearchReplacementComponent
        productId={productId}
        deleteSearchAdditive={openDeleteSearchAdditiveModal}
      />;
    } else if (activeProductTabMenu === 'replacement-groups') {
      return <ReplacementGroups
        productId={productId}
        encryptedProductId={params.product_id ?? ''}
      />;
    } else if (activeProductTabMenu === 'product-formulations') {
      return <ProductFormuations
        productId={productId}
        encryptedProductId={params.product_id ?? ''}
      />;
    } else if (activeProductTabMenu === 'compared-formulations') {
      return <ComparedFormulations
        data={comparedFormulationsListData || []}
        handleDeleteModal={openDeleteComparedFormulationModal}
        handleViewComparison={viewComparedFormulations}
      />;
    } else if (activeProductTabMenu ==='project-report'){
      return <ProjectReport productId={productId} searchProductFormulationList={searchProductFormulationList} productKpiData={productKpiData}  productVersion={productVersion.data}/>
    }
  };

  return (
    <>
      <section className="main-section">
        <div className="container-fluid">
          <div className="inner-section">
            <ProductDetailComponent
              disabled={state.loading}
              showButtons={true}
              encryptedProductId={params.product_id ?? ''}
              productId={productId}
            />
          </div>
          <div className="inner-section">
            <div className="inner-tabs">
              <div className="nav flex-column nav-pills" id="v-pills-tab" role="tablist" aria-orientation="vertical">
                {PRODUCT_TAB_MENU.length > 0 && PRODUCT_TAB_MENU.map(({ ID, LABEL }) => {
                  return (
                    <button
                      key={ID}
                      className={`nav-link ${activeProductTabMenu === ID ? 'active' : ''}`}
                      id={`v-pills-${ID}-tab`}
                      data-bs-toggle="pill"
                      data-bs-target={`#v-pills-${ID}`}
                      type="button" role="tab"
                      aria-controls="v-pills-ingredients" aria-selected="true"
                      onClick={() => dispatch(setProductTabMenu(ID))}>
                     <span>{LABEL} {['All Formulations'].includes(LABEL) ? productFormulationList && productFormulationList.length > 0 && ['All Formulations'].includes(LABEL) ? <div className='formulation-count'>({productFormulationList && productFormulationList.length})</div> : <div className='formulation-count'>({productFormulationList && productFormulationList.length})</div> : ''}</span>
                      <img src={Images.ArrowWhiteSvg} alt="" />
                    </button>
                  )
                })}
                {/* <button className="nav-link" id="v-pills-replacements-tab" data-bs-toggle="pill" data-bs-target="#v-pills-replacements" type="button" role="tab" aria-controls="v-pills-replacements" aria-selected="false" onClick={() => handleProductDetailsAction("selectedReplacements")}><span>Selected Replacements</span> <img src={Images.ArrowWhiteSvg} alt="" /></button>
                <button className="nav-link" id="v-pills-replacement_groups-tab" data-bs-toggle="pill" data-bs-target="#v-pills-replacement_groups" type="button" role="tab" aria-controls="v-pills-replacement_groups" aria-selected="false" onClick={handleReplacementGroupsAction}><span>Replacement Groups</span> <img src={Images.ArrowWhiteSvg} alt="" /></button>
                <button className="nav-link" id="v-pills-formulations-tab" data-bs-toggle="pill" data-bs-target="#v-pills-formulations" type="button" role="tab" aria-controls="v-pills-formulations" aria-selected="false" onClick={() => { handleProductFormulationsAction() }}><span>Formulations</span> <img src={Images.ArrowWhiteSvg} alt="" /></button> */}
              </div>

              <div className="tab-content" id="v-pills-tabContent">
                <div className={'tab-pane fade show active'} id={`v-pills-${activeProductTabMenu}`} role="tabpanel" aria-labelledby={`v-pills-${activeProductTabMenu}-tab`} tabIndex={0}>
                  <div className="additivesList">
                    {renderTab()}
                  </div>
                </div>
                {/* <div className="tab-pane fade" id="v-pills-replacements" role="tabpanel" aria-labelledby="v-pills-replacements-tab" tabIndex={0}>
                  <div className="additivesList">
                    <SearchReplacementComponent
                      productId={productId}
                      deleteSearchAdditive={openDeleteSearchAdditiveModal}
                    />
                  </div>
                </div>
                <div className="tab-pane fade" id="v-pills-replacement_groups" role="tabpanel" aria-labelledby="v-pills-replacement_groups-tab" tabIndex={0}>
                  <div className="additivesList">
                    <ReplacementGroups
                      productId={productId}
                      encryptedProductId={params.product_id ?? ''}
                    />
                  </div>
                </div>
                <div className="tab-pane fade" id="v-pills-formulations" role="tabpanel" aria-labelledby="v-pills-formulations-tab" tabIndex={0}>
                  <div className="additivesList">
                    <ProductFormuations
                      productId={productId}
                      encryptedProductId={params.product_id ?? ''}
                    />
                  </div>
                </div> */}
              </div>
            </div>

            <div className="additivesList footer-btn">
              {state.comment === '' && state.commentBoxOpened == false ? (
                <div className="d-flex mt-0 d-flex justify-content-end align-items-center flex-wrap">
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
                      <div className="form-outline mb-4 mt-3 formInput">
                        <label
                          className="d-flex justify-content-between form-label cursor-pointer"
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
                      <div className="form-outline mb-4 mt-3 formInput">
                        <label className="form-label">
                          {state.commentState === 'new' ? 'Add' : 'Edit'}{' '}
                          Comment
                        </label>
                        <textarea
                          name="comment"
                          className={`form-control ${state.commentError ? 'error' : ''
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
                      <div className="d-flex mt-0 d-flex justify-content-end align-items-center flex-wrap">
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
