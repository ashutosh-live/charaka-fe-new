import { Link, useLocation, useNavigate, useParams } from 'react-router-dom';
import * as Images from '../../assets/images';
import Slider from 'react-slick';
import _ from 'lodash';
import {
  Camelize,
  encrypt,
  GetCategoryName,
  S3ProductImage,
} from '../../helper';
import { Tooltip } from '@mui/material';
import {
  closeDialog,
  createSharedProducts,
  deleteProduct,
  GetProductFormulations,
  openDialog,
  formulationWorkflowStatus,
  formulationWorkflowStatusInterface,
  startAnimation,
  stopAnimation,
  UserProductPhotosInterface,
  UserProductDocumentsInterface,
} from '../../slices';
import { CONFIRMATION_BOX, Formulation_Status, SHARE_PRODUCT } from '../DialogComponents';
import { useAppDispatch, useAppSelector } from '../../hooks';
import { useEffect, useState } from 'react';
import { DecodeEntities } from '../../helper'
import { getProductTeamMembersByProductId, productTeamMemberLeadRoleId } from '../../slices/productTeamMembers';
import { addNotification } from '../../slices/notifications';
import { FormulationInterface } from '../DialogComponents/AddFormulationStatus';
const sliderSetting = {
  slidesToShow: 1,
  slidesToScroll: 1,
  arrows: false,
  dots: true,
};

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
  documents: UserProductDocumentsInterface[];
  userProductId: number;
}

const DefaultProductState: ProductDetailStateInterface = {
  productName: '',
  productCategory: '',
  productDescription: '',
  images: [],
  documents: [],
  userProductId: -1,
};
interface ProductFormulation {
  formulationName: string;
  worksFlowStatus: string;
  formulationId: number;
  createdBy: number;
}

export const ProductDetailComponent = (props: ProductDetailPropsInterface) => {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const location = useLocation();
  const params = useParams();
  const currentProductId = params.productId
  const currentFormulationId = params.productFormulationId
  const [state, setState] =
    useState<ProductDetailStateInterface>(DefaultProductState);

  const currentUser = useAppSelector((state) => state.auth.userDetails);
  const productData = useAppSelector((state) => state.product.product);
  const productFormulationList = useAppSelector(
    (state) => state.searchReplacement.productFormulationList
  );
  const productTeamMemberList = useAppSelector(
    (state) => state.productTeamMembers.teamMemberData
  );
  const productTeamLeadId = useAppSelector(
    (state) => state.productTeamMembers.productTeamLeadId
  );

  const userId = useAppSelector(
    (state) => state.auth?.userDetails?.id);
  const productCategories = useAppSelector(
    (state) => state.productCategories.data
  );

  const findTeamLeadStatus = productTeamLeadId && userId ? productTeamLeadId === userId : false

  useEffect(() => {
    setProductData();
  }, [productData]);


  useEffect(()=>{
   async function GetTeamMemberlist(){
      await dispatch(getProductTeamMembersByProductId(productId));
    }
  if(location.pathname.includes('productFormulationLog'))
  {
    GetTeamMemberlist()
  }
  },[])

  const setProductData = () => {
    if (productData) {
      const {
        product_name,
        product_category_id,
        description,
        product_photos,
        product_files,
        user_id,
      } = productData;
      let images = [] as UserProductPhotosInterface[];
      product_photos &&
        _.map(product_photos, (data, index: number) => {
          images.push(data);
        });
      let documents = [] as UserProductDocumentsInterface[];
        product_files &&
          _.map(product_files, (data, index: number) => {
            documents.push(data);
          });
      setState((prevState) => ({
        ...prevState,
        productName: product_name,
        productCategory: GetCategoryName(
          product_category_id,
          productCategories
        ),
        productDescription: description,
        images: images,
        documents: documents,
        userProductId: user_id,
      }));
    } else {
      setState((prevState) => ({ ...prevState, ...DefaultProductState }));
    }
  };

  const {
    images,
    documents,
    productName,
    productCategory,
    productDescription,
    userProductId,
  } = state;
  const { disabled, productId, showButtons, encryptedProductId } = props;

  const openSharedProductModal = () => {
    if (!encryptedProductId) {
      return null;
    }
    dispatch(
      openDialog({
        config: SHARE_PRODUCT,
        options: {
          productId,
          submit: async (tags: string[], callback: Function) => {
            if (tags.length > 0) {
              await dispatch(
                createSharedProducts(
                  productId,
                  encryptedProductId,
                  tags,
                  callback
                )
              );
            }
          },
          handleRevokeCancel: openSharedProductModal,
        },
      })
    );
  };

  const openDeleteProductModal = (id: number, productName: string) => {
    dispatch(
      openDialog({
        config: CONFIRMATION_BOX,
        options: {
          confirmationText: `Are you sure you want to delete product (${productName})?`,
          submit: () => softDeleteProduct(id),
        },
      })
    );
  };

  const softDeleteProduct = async (id: number) => {
    closeDialogBox();
    await dispatch(startAnimation());
    await dispatch(
      deleteProduct({ id: id }, () => navigate('/products', { replace: true }))
    );
    await dispatch(stopAnimation());
  };

  const closeDialogBox = () => {
    dispatch(closeDialog());
  };
  const handlePreviousFormulation = (data: any, currentFormulationId: number) => {
    try {
      const currentIndex = data.findIndex((item: any) => item.formulationId === currentFormulationId);
      const previousIndex = currentIndex - 1;
      if (previousIndex >= 0) {
        const previousFormulationId = data[previousIndex].formulationId;
        navigate(`/productFormulationLog/${currentProductId}/${previousFormulationId}`);
        if (window !== undefined)
          window.location.reload();
      }

    } catch (error) {
      // console.log(error)
    }
  }
  const handleNextFormulation = (data: any, currentFormulationId: number) => {
    try {
      const currentIndex = data.findIndex((item: any) => item.formulationId === currentFormulationId);

      const nextIndex = currentIndex + 1;

      if (nextIndex >= 0 && nextIndex < data.length) {
        const nextFormulationId = data[nextIndex].formulationId;
        navigate(`/productFormulationLog/${currentProductId}/${nextFormulationId}`)
        if (window !== undefined)
          window.location.reload();
      }
    } catch (error) {
      // console.log(error)
    }

  }
  const currentIndex = productFormulationList && productFormulationList.findIndex((item: any) => item.formulationId == currentFormulationId);
  const previousIndex = currentIndex - 1;
  const nextIndex = currentIndex + 1;
  const formulationData = (productFormulationList && productFormulationList.find(
    (item: any) => item.formulationId == currentFormulationId
  )) as FormulationInterface | undefined;
 
  const handleDraft = ( user_id: number | undefined,productTeamLeadId:number,formulationData:FormulationInterface) => {
    const { formulationId ,createdBy,worksFlowStatus} =formulationData
    let disableButton = false;
    if (!findTeamLeadStatus) {
      if (
        (['Draft', 'trial_complete'].includes(worksFlowStatus)) ||
        (userId !== createdBy && worksFlowStatus !== 'Approved') ||
        (userId === createdBy && worksFlowStatus === 'documentation_complete') ||
        (userId !== createdBy && findTeamLeadStatus && worksFlowStatus === 'Rejected')
      ) {
        disableButton = true;
      }
    }
    if(findTeamLeadStatus)
     {
      if(userId !== createdBy && findTeamLeadStatus && worksFlowStatus === 'Rejected')
      {
        disableButton = true;
      }
     }

    if (disableButton || worksFlowStatus === 'trial_complete') {
      return;
    }
    const findTeamMemberIds = productTeamMemberList
    .filter((el, index, arr) =>
      arr.findIndex((t) => t.user_id === el.user_id) === index
    )
    .map((el) => el.user_id);
    dispatch(
      openDialog({
        config: Formulation_Status,
        options: {
          findTeamLeadStatus,
          user_id,
          worksFlowStatus,
          formulationCreatedBy: createdBy,
          formulationData,
          submit: async (data: formulationWorkflowStatusInterface) => {
            try {
             await dispatch(startAnimation());
              await dispatch(formulationWorkflowStatus(productId, formulationId, data, async (response: any) => {
                 const {status, data }= response
                if (!!status) {
                    dispatch(closeDialog());
                  const workFlowStatus = data.workflow_status === 'documentation_complete' ? 'Documentation Completed' : data.workflow_status ==='trial_complete' ? 'Trial Completed': data.workflow_status;
                  const notificationMessage = `The Status of this Formulation <a href='productFormulationLog/${productId}/${formulationId}'> ${Camelize(data.formulationName)} </a> has been updated to ${workFlowStatus} under the <a href='/productDetail/${productId}'> ${Camelize(data.productName)}</a> Product.`;
                  const notificationComment = data.comment || ""
                  if (data.workflow_status === 'Rejected') {
                    await dispatch(addNotification(notificationMessage, notificationComment, [createdBy]));
                  } else if (data.workflow_status === 'Approved' || data.workflow_status === 'trial_complete') {
                    await dispatch(addNotification(notificationMessage, notificationComment, findTeamMemberIds));
                  } else if (data.workflow_status === 'documentation_complete' ) {
                    await dispatch(addNotification(notificationMessage, notificationComment, [productTeamLeadId]));
                  }else if(data.workflow_status ==='Draft')
                  {
                    await dispatch(addNotification(notificationMessage, notificationComment, [productTeamLeadId]));
                  }else if(data.workflow_status ==='documentation_resolved')
                  {
                    await dispatch(addNotification(notificationMessage, notificationComment, [productTeamLeadId]));
                  }else if(data.workflow_status ==='documentation_pending')
                  {
                    await dispatch(addNotification(notificationMessage, notificationComment, [productTeamLeadId]));
                  }                
                  await dispatch(GetProductFormulations(productId));
                  await dispatch(stopAnimation());
                }
                if(!status)
                {
                   dispatch(closeDialog());
                  await dispatch(stopAnimation());
                }
              }))
            } catch (error) {
              dispatch(stopAnimation());
            }
          }
        },
      })
    );
  }

  return (
    <>
      <div className="row">
        {
          !showButtons && location.pathname.includes('productFormulationLog') ?
            <div className='d-flex mb-3 justify-content-between align-items-center'>
              <div>
                <button className='btn btn-light previousFormulation' disabled={previousIndex < 0} onClick={() => handlePreviousFormulation(productFormulationList, Number(currentFormulationId))}> <i className="fa-solid fa-angle-left me-2" />Previous Formulation </button>
              </div>
              <div>
                <button className='btn btn-light previousFormulation' disabled={nextIndex == productFormulationList.length} onClick={() => handleNextFormulation(productFormulationList, Number(currentFormulationId))}>Next Formulation  <i className="fa-solid fa-angle-right ms-2" /></button>
              </div>
            </div> : ''
        }

        <div className="col-sm-3 productImg">

          <div className="upImg">
            <Slider {...sliderSetting} className="slider">
              {images && images.length > 0 ? (
                _.map(images, (image, key) => (
                  <div key={key} className="upload-label-images">
                    <S3ProductImage image={image} className="wh-176" />
                    {image.default_image && (
                      <label className={`markDefaultBtn "default-marked"`}>
                        <Tooltip title="Default Image">
                          <img src={Images.StarGreenSvg} />
                        </Tooltip>
                      </label>
                    )}
                  </div>
                ))
              ) : (
                <>
                  <img src={Images.DefaultProduct} className="wh-176" />
                </>
              )}
            </Slider>
          </div>
        </div>

        <div className="col-sm-9 col-12 productDetail">
          <div className='row'>
            <div className='col-md-6 col-sm-12'>
              <div className='d-flex'>
                {!showButtons ? <Link to={`/productDetail/${productId}`}>
                  <h4><u>{DecodeEntities(productName)}</u></h4>
                </Link> : <h4>{DecodeEntities(productName)}</h4>}
               {!showButtons && location.pathname.includes('productFormulationLog')&& formulationData && formulationData?.formulationName  ? <span className='formulation-label text-black ms-3 pt-1'>({formulationData?.formulationName})</span> :'' }
              </div>
            </div>
            {
              !showButtons && location.pathname.includes('productFormulationLog') && formulationData && formulationData.worksFlowStatus?
              <div className='col-md-6 col-sm-12 cursor-pointer'>
              <div className='float-end' onClick={()=>handleDraft(userId,productTeamLeadId,formulationData)}>
                {
                 formulationData?.worksFlowStatus?
                 <h5 className={`detail-${['Approved', 'documentation_complete', 'trial_complete'].includes(formulationData.worksFlowStatus) ? 'approved-workflow' : formulationData.worksFlowStatus === 'Rejected' ? 'reject-workflow' : 'workflow'}`}>{formulationData.worksFlowStatus === 'documentation_complete' ? 'Documentation Completed' : formulationData.worksFlowStatus ==='trial_complete' ? 'Trial Completed': formulationData.worksFlowStatus}</h5> :''
                }
               
              </div>
              </div>:''
            }
           
          </div>

          <span>{productCategory}</span>
          <p>{DecodeEntities(productDescription)}</p>
          {showButtons && currentUser && (
            <div className="productBtnOuter">
              <Link
                to={`/editProduct/${productId}`}
                state={{
                  fromUploadLabelScreen: !!(
                    location.pathname &&
                    location.pathname.includes('/uploadLabel')
                  ),
                }}
                className={`productBtn transparent ${disabled ? 'disabled' : ''
                  }`}
              >
                Edit Product
                <img src={Images.EditSvg} alt="" />
              </Link>
              <button
                className="productBtn transparent"
                disabled={disabled}
                onClick={() =>
                  openDeleteProductModal(productId, Camelize(productName))
                }
              >
                Delete Product <img src={Images.DeleteBlackSvg} alt="" />
              </button>
              <button
                className="productBtn transparent"
                disabled={disabled}
                onClick={() => openSharedProductModal()}
              >
                Share Product <img src={Images.ShareSvg} alt="" />
              </button>
            </div>
          )}

        </div>
      </div>
    </>
  );
};
