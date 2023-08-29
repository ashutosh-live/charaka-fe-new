import React, { useEffect, useState } from 'react';
import { Link, useNavigate, useParams, useLocation } from 'react-router-dom';
import { useAppDispatch, useAppSelector } from '../../hooks';
import {
  AddProductFormulationLog,
  getProductCategories,
  GetProductFormulationById,
  GetProductFormulations,
  GetProductFormulationLog,
  GetProductFormulationLogTags,
  ProductFormulationLogsFileInterface,
  pushAlertMessage,
  setDefaultProductFormulationLog,
  startAnimation,
  stopAnimation,
  UpdateProductFormulation,
  UpdateProductFormulationLog,
  getRefreshProduct,
  GetPlantReplacementGroups,
  deleteProductFormulationKPI,
  openDialog,
  closeDialog
} from '../../slices';
import { ProductDetailComponent } from '../../components/Product';
import {
  decrypt,
  FilterReplacementListData,
  LoaderButtonIcon,
  MessageAlertDiv,
  NavigateWithToaster,
  ProductFormulationImage,
  S3PlantImage,
  S3ProductFormulationImage,
} from '../../helper';
import * as Images from '../../assets/images';
import { FileUploader } from 'react-drag-drop-files';
import _ from 'lodash';
import TinyMCEEditor, { ReadOnlyEditor } from '../../components/Editor';
import Select, {
  MultipleSelect,
  MultipleSelectTag,
  ReactMultiSelectInterface,
  ReactSelectInterface,
} from '../../components/Select';
import { SensoryTable } from '../../components/Product/SensoryTable';
import { SensoryForm } from '../../components/Product/SensoryForm';
import { SensoryTrialTable } from '../../components/Product/SensoryTrialTable';
import ApexChart from '../../components/Product/TrialGraph';
import { getProductTeamMembersByProductId, getUsers } from '../../slices/productTeamMembers';
import { deleteProductKPI, getKPIByProductId, getProductKpi, getSensoryEvaluationKPIByProductId, getTrialByFormulationId } from '../../slices/productKpis';
import { EditProductFormulationTable } from '../../components/Product/ProductFormulationDetail/EditProductFormulationTable';
import { CONFIRMATION_BOX } from '../../components/DialogComponents';

interface IObjectKeys {
  [key: string]: any;
}

interface ProductFormulationStateInterface extends IObjectKeys {
  loading: boolean;
  comment: string;
  commentError: string;
  commentState: string;
  tags: string[];
  newDocuments: File[];
  existingDocuments: ProductFormulationLogsFileInterface[];
  existingDocumentDeletedIds: number[];
  documentsError: string;
  editForm: boolean;
  productFormulationData: any;
  productFormulationLogId: null | number;
}

const DefaultProductFormulationState: ProductFormulationStateInterface = {
  loading: false,
  comment: '',
  commentError: '',
  commentState: 'new',
  tags: [],
  newDocuments: [],
  existingDocuments: [],
  existingDocumentDeletedIds: [],
  documentsError: '',
  editForm: true,
  productFormulationLogId: null,
  productFormulationData: null,
};


export const setAdditiveIdsFunc = (currentEditGroup: any) => {
  const userProductadditiveIds: any = {};
  if (
    currentEditGroup &&
    currentEditGroup.formulationData &&
    currentEditGroup.formulationId > 0
  ) {
    currentEditGroup.formulationData.map((grp: any) => {
      if (grp.productAdditives) {
        Object.assign(userProductadditiveIds, {
          [grp.productAdditives.id]: {
            checked: true,
            percent: grp.percentage,
          },
        });
      }


    });
  }
  return userProductadditiveIds;
};


export const ProductFormulationLogs = () => {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const params = useParams();
  const productId = +params?.productId;
  const productFormulationId = +params?.productFormulationId;
  const windowHistory = window.history;
  const [state, setState] = useState<ProductFormulationStateInterface>(
    DefaultProductFormulationState
  );
  const location = useLocation();

  const [grp, setGrp] = useState<any>(null);
  const [alertShow, setAlertShow] = useState<boolean>(true);


  const searchProductFormulationList = useAppSelector(
    (state) => state.searchReplacement.productFormulationList
  );
  const sensoryEvaluationData = useAppSelector((state) => state.productKpis.sensoryKPIData);
  const productFormulationTrialList = useAppSelector(
    (state) => state.productKpis.productSensoryTrialList
  );

  const productKPIList: any = useAppSelector(
    (state) => state.productKpis.productKpiData
  );
  const productTeamMemberList = useAppSelector(
    (state) => state.productTeamMembers.teamMemberData
  );
  const { alerts } = useAppSelector((state: any) => state.alerts);


  const [userProductadditiveIds, setAdditiveIds] = useState<any>(
    setAdditiveIdsFunc(grp)
  );

  const formulationData = {
    groupIds: {},
    additivePlantReplacementIds: {},
    userProductadditiveIds: userProductadditiveIds,
  };


  const [kpiDataProp, setkpiDataProp] = useState<any>({
    preparedByUserId: 0,
    conductedByUserId: 0,
    preparationSteps: '',
    objective:'',
    inference:'',
    approvedByUserId: 0,
    formulationResult: 0,
    preparedByUserIdError: '',
    conductedByUserIdError: '',
    preparationStepsError: '',
    objectiveError:'',
    inferenceError:'',
    approvedByUserIdError: '',
    formulationResultError: '',
    kpis: [],
    kpisError: '',
    workFlowStatus:''
  });

  const handleSelectProp = (e: ReactSelectInterface) => {
    const { name, value } = e.target;
    setkpiDataProp({ ...kpiDataProp, [name]: value });
  };
  const resetSelectError = (name: string) => {
    setkpiDataProp((prevState: any) => ({ ...prevState, [`${name}Error`]: `` }));
  };
  const checkValidation = (name: string) => {
    if (!kpiDataProp[name] || kpiDataProp[name] === '') {
      setkpiDataProp((prevState: any) => ({
        ...prevState,
        [`${name}Error`]: `kpi.${name}Error`,
      }));
    }
  };
  const {
    productFormulationLogData,
    searchReplacementList,
    replacementGroupList,
    productFormulationDatas
  } = useAppSelector((state) => state.searchReplacement);

  const {
    formulationDataForProduct, kpis
  } = useAppSelector((state) => state.searchReplacement.productFormulationDatas);
  const productData = useAppSelector((state) => state.product.product);


  const replacementTags = useAppSelector(
    (state) => state.product.productFormulationTags
  );

  const replacementData: any = FilterReplacementListData(searchReplacementList);

  useEffect(() => {
    async function GetData() {
      await dispatch(startAnimation());
      await dispatch(getProductCategories());
      await dispatch(GetProductFormulationLog(productId, productFormulationId));
      await dispatch(GetProductFormulationLogTags(productId));
      await dispatch(getProductTeamMembersByProductId(productId));
      await dispatch(getSensoryEvaluationKPIByProductId(productId))
      await dispatch(GetProductFormulationById(productFormulationId))
      await dispatch(getKPIByProductId(productId))
      await dispatch(getUsers());
      await dispatch(GetPlantReplacementGroups(productId))
      await dispatch(GetProductFormulations(productId));
      await dispatch(getRefreshProduct(productId))
      await dispatch(getTrialByFormulationId(productFormulationId))
      await dispatch(stopAnimation());
    }
    GetData();
  }, []);

  useEffect(() => {
    if (formulationDataForProduct) {
      setGrp(formulationDataForProduct);
      const {
        approved_by_user_id,
        conducted_by_user_id,
        formulation_result,
        prepration_steps,
        prepared_by_user_id,
        objective,
        inference,
        workflow_status
      } = formulationDataForProduct;
      setkpiDataProp({
        ...kpiDataProp,
        approvedByUserId: approved_by_user_id,
        conductedByUserId: conducted_by_user_id,
        formulationResult: formulation_result,
        preparationSteps: prepration_steps,
        objective: objective,
        inference: inference,
        workFlowStatus:workflow_status,
        preparedByUserId: prepared_by_user_id,
        kpis:
          kpis &&
          kpis.map((val: any) => {
            return {
              label: val.name,
              id: val.id,
              value: val.user_product_kpi_lookup_id,
              isQuantify: val.is_quantify,
              lookupValue: val.user_product_kpi_lookup_value === null ? '' : val.user_product_kpi_lookup_value,
              lookupResult: val.user_product_kpi_lookup_result === null ? '' : val.user_product_kpi_lookup_result,
              observationLog: val.observation_log === null ? '' : val.observation_log,
              is_tested_in_external_lab: val.is_tested_in_external_lab
            };
          }),
      });
    }
  }, [formulationDataForProduct, kpis])


  useEffect(() => {
    const newData = searchProductFormulationList;
    let dataNotFound = false;
    if (newData.length > 0) {
      newData.map((data: any) => {
        if (data.formulationId === productFormulationId) {
          dataNotFound = false;
          setState((prevState) => ({
            ...prevState,
            productFormulationData: data,
          }));
        }
      });
    }
    if (dataNotFound && productData) {
      dispatch(
        pushAlertMessage({
          message: 'product.productReplacementAdditiveId',
          type: 'error',
        })
      );
      navigate('/', { replace: true });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchProductFormulationList]);

  useEffect(() => {
    const isLength = alerts.filter((obj: any) => obj.type === 'error').length > 0
    if (isLength) {
      setAlertShow(false);
    } else {
      setAlertShow(true);
    }

  }, [alerts.length])

  const handleIsestedByExternalLabCheckbox = (e: React.ChangeEvent<HTMLInputElement>, index: number) => {
    const { name, checked } = e.target;
    const cloned: any = [...kpiDataProp.kpis];
    if (checked) {
      cloned[index] = {
        ...cloned[index],
        [name]: "y",
      };
    } else {
      cloned[index] = {
        ...cloned[index],
        [name]: "n",
      };
    }
    setkpiDataProp({
      ...kpiDataProp,
      kpis: cloned,
    });
  }

  const handledeleteProductFormulationKPI = async (e: React.MouseEvent<HTMLIFrameElement>, index: number) => {
    dispatch(
      openDialog({
        config: CONFIRMATION_BOX,
        options: {
          confirmationText: `Are you sure you want to delete?`,
          submit: async () => {
            dispatch(closeDialog());
            const cloned: any = [...kpiDataProp.kpis];
            const id: number = cloned[index].id;
            await dispatch(startAnimation());
            await dispatch(deleteProductFormulationKPI(productId, productFormulationId, id, async (response: any) => {
              console.log(response)
              cloned.splice(index, 1);
              setkpiDataProp({
                ...kpiDataProp,
                kpis: cloned,
              });
            }));
            await dispatch(stopAnimation());
          },
        },
      })
    );
  };


  const handleSelectKPI = (e: React.ChangeEvent<HTMLInputElement>, index: number) => {
    const { name, value } = e.target;
    const cloned = [...kpiDataProp.kpis];
    if (name === 'lookupValue') {
      cloned[index] = {
        ...cloned[index],
        [name]: value,
        kpiValueError: '',
      };
    }
    else if (name === 'lookupResult') {
      cloned[index] = {
        ...cloned[index],
        [name]: value,
        kpiResultError: ''
      };
    } else if (name === 'observationLog') {
      cloned[index] = {
        ...cloned[index],
        [name]: value,
        kpiObservationError: ''
      };
    }

    if (name === 'value') {
      const selectedProductKPI = productKPIList.find((innerVal: any) => innerVal.productKPIDetails.id === value);

      if (selectedProductKPI && selectedProductKPI.productKPIDetails.is_quantify) {
        cloned[index].isQuantify = true;
        cloned[index].lookupResult = null;
      } else {
        cloned[index].isQuantify = false;
        cloned[index].lookupValue = null;
      }
    }
    setkpiDataProp({
      ...kpiDataProp,
      kpis: cloned,
    });
  };

  useEffect(() => {
    if (productFormulationLogData) {
      setState((prevState) => ({
        ...prevState,
        productFormulationLogId: productFormulationLogData?.id
          ? productFormulationLogData.id
          : null,
      }));
    }

    if (productFormulationLogData && productFormulationLogData?.id) {
      const {
        id,
        comment,
        productFormulationLogsFiles,
        productFormulationLogsTags,
      } = productFormulationLogData;
      let tags: string[] = [];
      if (productFormulationLogsTags && productFormulationLogsTags.length > 0) {
        tags = productFormulationLogsTags.map((tag) => tag.tag);
      }
      setState((prevState) => ({
        ...prevState,
        comment,
        existingDocuments: productFormulationLogsFiles ?? [],
        commentError: '',
        commentState: 'existing',
        tags,
        newDocuments: [],
        existingDocumentDeletedIds: [],
        documentsError: '',
        productFormulationLogId: id,
        editForm: false,
      }));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [productFormulationLogData]);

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

  if (isNaN(productFormulationId)) {
    return (
      <NavigateWithToaster
        message={'product.productFormulationId'}
        type={'error'}
        to={'/'}
        replace={true}
      />
    );
  }

  const handleErrorKpis = () => {
    let hasError = false;
    let errorMessage = false;
    let kpiError = false
    const updatedKpis = kpiDataProp.kpis.map((kpi: any) => {
      let updatedKpi = { ...kpi };
      if (updatedKpi.lookupValue === '') {
        updatedKpi.kpiValueError = true;
        hasError = true;
        kpiError = true
      }
      if (updatedKpi.lookupResult === '') {
        updatedKpi.kpiResultError = true;
        hasError = true;
        kpiError = true
      }
      if ((updatedKpi.observationLog === '') && updatedKpi.isQuantify) {
        updatedKpi.kpiObservationError = true;
        hasError = true;
        kpiError = true
      }
      return updatedKpi;
    });
    if (!kpiDataProp.objective || kpiDataProp.objective.trim().length < 20) {
      setkpiDataProp((prevState: any) => ({
        ...prevState,
        objectiveError: 'objective.length',
      }));
      hasError = true;
      errorMessage = true
    }
    if (!kpiDataProp.inference) {
      setkpiDataProp((prevState: any) => ({
        ...prevState,
        inferenceError: 'inference.length',
      }));
      hasError = true;
      errorMessage = true
    }
    if (hasError && alertShow) {
    if(errorMessage && !kpiError)
    {
         dispatch(
        pushAlertMessage({
          type: 'error',
          message:
            'Please Fill required fields ',
        }))
    }else if (kpiError && !errorMessage){
      window.scrollTo(0, document.body.scrollHeight / 2.5);
      dispatch(
        pushAlertMessage({
          type: 'error',
          message:
            'Please Fill required fields.',
        }))
    }else if(kpiError && errorMessage )
    {
     window.scrollTo(0, document.body.scrollHeight / 2.5);
      dispatch(
        pushAlertMessage({
          type: 'error',
          message:
            'Please Fill required fields.',
        }))
    }
    }
    setkpiDataProp((prevState: any) => ({
      ...prevState,
      kpis: updatedKpis,
    }));
    return !hasError;
  };
  const handleFocus = (index: number, field: string) => {
    let hasError = false;
    const updatedKpis = kpiDataProp.kpis.map((kpi: any, i: number) => {
      let updatedKpi = { ...kpi };
      if (updatedKpi.lookupValue === '' && i == index ) {
        updatedKpi.kpiValueError = true;
        hasError = true;
      }
      if (updatedKpi.lookupResult === '' && i == index) {
        updatedKpi.kpiResultError = true;
        hasError = true;
      }
      if ((updatedKpi.observationLog === '' && i == index) && updatedKpi.isQuantify) {
        updatedKpi.kpiObservationError = true;
        hasError = true;
      }
      return updatedKpi;
    });
    setkpiDataProp((prevState: any) => ({
      ...prevState,
      kpis: updatedKpis,
    }));
    return !hasError;
  }
  const handleBlur = (index: number, field: string) => {
    let hasError = false;
    const updatedKpis = kpiDataProp.kpis.map((kpi: any, i: number) => {
      let updatedKpi = { ...kpi };
      if (updatedKpi.lookupValue === '' && i == index ) {
        updatedKpi.kpiValueError = true;
        hasError = true;
      }
      if (updatedKpi.lookupResult === '' && i==index) {
        updatedKpi.kpiResultError = true;
        hasError = true;
      }
      if ((updatedKpi.observationLog === '' && i == index ) && updatedKpi.isQuantify) {
        updatedKpi.kpiObservationError = true;
        hasError = true;
      }
      return updatedKpi;
    });
    setkpiDataProp((prevState: any) => ({
      ...prevState,
      kpis: updatedKpis,
    }));
    return !hasError;
  }
  const handleCommentChange = (comment: any) => {
    setState((prevState) => ({ ...prevState, comment: comment }));
  };

 
  const toggleValue = (name: string) => {
    setState((prevState) => ({ ...prevState, [name]: !state[name] }));
  };

  const changeEvent = (event: ReactMultiSelectInterface) => {
    const { value } = event.target;
    const trimValue = value.length > 0 ? value.map((obj: any) => obj?.replace(/^\s+/g, '')) : [];
    setState((prevProps) => ({ ...prevProps, tags: trimValue }));
  };

  const handleSubmit = async (event: React.MouseEvent<HTMLButtonElement>) => {
    event.preventDefault();
    const {
      tags,
      comment,
      newDocuments,
      productFormulationLogId,
      existingDocumentDeletedIds,
    } = state;
    const formData = new FormData();
    const filterComment = comment ?? '';
    formData.append(`tags`, tags.join(','));
    newDocuments &&
      _.map(newDocuments, async (imageFile: File, index: number) => {
        formData.append(`file${index + 1}`, imageFile);
      });
    formData.append('comment', filterComment);

    if (existingDocumentDeletedIds.length) {
      formData.append('fileIds', existingDocumentDeletedIds.join(','));
    }
    await setState((prevState) => ({ ...prevState, loading: true }));
    if (productFormulationLogId) {
      await dispatch(
        UpdateProductFormulationLog(
          productId,
          productFormulationId,
          productFormulationLogId,
          formData,
          async () => {
            await dispatch(
              GetProductFormulationLog(productId, productFormulationId)
            );
            setState((prevState) => ({ ...prevState, editForm: false }));
            scrollTo(0, 0);
          }
        )
      );
    } else {
      await dispatch(
        AddProductFormulationLog(
          productId,
          productFormulationId,
          formData,
          async ({ id }: any) => {
            scrollTo(0, 0);
            setState((prevState) => ({
              ...prevState,
              editForm: false,
              productFormulationLogId: id,
            }));
          }
        )
      );
    }
    await setState((prevState) => ({ ...prevState, loading: false }));
  };

  const RemoveDocument = (key: number, newDocument?: boolean) => {
    if (newDocument) {
      const newDocuments = [
        ...state.newDocuments
          .slice(0, key)
          .concat(...state.newDocuments.slice(key + 1)),
      ];
      setState((prevState) => ({
        ...prevState,
        newDocuments: newDocuments,
        documentsError: '',
      }));
    } else {
      const existingDocuments = [
        ...state.existingDocuments
          .slice(0, key)
          .concat(...state.existingDocuments.slice(key + 1)),
      ];
      setState((prevState) => ({
        ...prevState,
        existingDocuments: existingDocuments,
        existingDocumentDeletedIds: [...state.existingDocumentDeletedIds, key],
      }));
    }
  };

  const handleDocument = (files: File[]) => {
    if (files && files.length > 0) {
      const maxSize = 100 * 1024 * 1024;
      const fileData = _.map(files, (file) => file);
      const fileName = fileData[0]?.name;
      const fileVideo = fileName && fileName.split('.');
      const fileExtension = fileVideo && fileVideo[fileVideo.length - 1];
      const fixSizeExceeded = fileData.find((data) => data.size > 10 * 1024000);
      const fixSizeExceededVideo = fileData.find((data) => data.size > maxSize);
      if (fixSizeExceeded && !['mp4', 'mov', 'quicktime', 'wmv', 'webm', 'mpg', 'mp2', 'mpge', 'mpe', 'mpv'].includes(fileExtension)) {
        dispatch(
          pushAlertMessage({
            message: 'documentUpload.exceedSizeLimit10mb',
            type: 'error',
          })
        );
        return;
      } else if (['mp4', 'mov', 'quicktime', 'wmv', 'webm', 'mpg', 'mp2', 'mpge', 'mpe', 'mpv'].includes(fileExtension) && fixSizeExceededVideo) {
        dispatch(
          pushAlertMessage({
            message: 'documentUpload.exceedSizeLimit100mb',
            type: 'error',
          })
        );
        return;
      }
      setState((prevState) => ({
        ...prevState,
        newDocuments: [...prevState.newDocuments, ...fileData],
        documentsError: '',
      }));
    }
  };

  const prepardListOption = Array.from(
    new Set(productTeamMemberList.map((val) => val.user_id))
  ).map((outerVal) => {
    const theOne: any = productTeamMemberList.find(
      (innerVal) => innerVal.user_id === outerVal
    );
    return {
      label: `${theOne.first_name} ${theOne.last_name || ''}`,
      value: theOne.id,
    };
  });
  const KPIListOptions: any = Array.from(
    new Set(productKPIList.map((val: any) => val.productKPIDetails.id))
  ).map((outerVal) => {
    const theOne = productKPIList.find(
      (innerVal: any) => innerVal.productKPIDetails.id === outerVal
    );
    return {
      label: theOne.productKPIDetails.name,
      value: theOne.productKPIDetails.id,
    };
  });

  const handleUpdate = async () => {
    if (handleErrorKpis()) {
      const {
        approvedByUserId,
        conductedByUserId,
        formulationResult,
        preparationSteps,
        objective,
        inference,
        preparedByUserId,
        kpis,
      } = kpiDataProp;

      const { comment } = state
      const update = {
        formulationId: grp.formulation_id,
        approvedByUserId,
        conductedByUserId,
        formulationResult,
        preparationSteps,
        objective,
        inference,
        formulationData,
        preparedByUserId,
        formulationName: grp.formulation_name,
        comment,
        formulationKPIData: kpis.map((val: any) => {
          return {
            id: val.id,
            user_product_kpi_lookup_id: val.value,
            user_product_kpi_lookup_value: val.lookupValue,
            user_product_kpi_lookup_result: val.lookupResult,
            observation_log: val.observationLog,
            is_tested_in_external_lab: val.is_tested_in_external_lab
          };
        })
      }
      // setReplacementGroupData(updatedData);
      await dispatch(startAnimation());
      await dispatch(
        UpdateProductFormulation(
          productId,
          grp.formulation_id,
          update
        )
      )
      await dispatch(stopAnimation());
    }
  };

  const navigateBack = () => {
    dispatch(setDefaultProductFormulationLog());
    if (windowHistory.state && windowHistory.state.idx > 0) {
      navigate(-1, { replace: true });
    } else {
      navigate(`/productDetail/${params.productId}`, { replace: true });
    }
  };

  const documentUploaded =
    state.existingDocuments.length + state.newDocuments.length > 0;
  const { productFormulationData } = state;

  interface UploadedDocumentViewPropInterface {
    existingDocuments: ProductFormulationLogsFileInterface[] | null;
    newDocuments?: any[];
    removeDocument: Function;
    disabled: boolean;
    deletedIds?: number[];
  }

  const UploadedDocumentView = (props: UploadedDocumentViewPropInterface) => {
    const {
      existingDocuments,
      newDocuments,
      removeDocument,
      disabled,
      deletedIds,
    } = props;
    return (
      <>
        <div className="docUpload">
          {existingDocuments &&
            existingDocuments.length > 0 &&
            existingDocuments.map((file: any, key: number) => {
              if (deletedIds && deletedIds.includes(file.id)) {
                return null;
              }
              return (
                <UploadedDocFile
                  onDelete={() => removeDocument(file.id)}
                  fileName={file.file}
                  image={file}
                  type={'existing'}
                  key={key}
                  disabled={disabled}
                  fileType={file.file}
                />
              );
            })}
          {newDocuments &&
            newDocuments.length > 0 &&
            newDocuments.map((file: File, key: number) => (
              <UploadedDocFile
                onDelete={() => removeDocument(key, true)}
                fileName={file.name}
                type={'new'}
                image={file}
                key={key}
                disabled={disabled}
                fileType={file.type}
              />
            ))}
        </div>
      </>
    );
  };

  const UploadedDocFile = (props: any) => {
    let { onDelete, fileName, fileType, disabled, image, type } = props;
    fileName = fileName;
    disabled = disabled;
    onDelete = onDelete;
    image = image;
    type = type;
    fileType =  fileType == null ?'':fileType.split('/').join('.').split('.');
    fileType = fileType[fileType.length - 1];

    return (
      <>
        {<div className="doc_wrap">
          <div className="docUploadInner">
            <div className="docImg">
              {!disabled && (
                <button className="removeBox" onClick={onDelete}>
                  <img src={Images.CrossGraySvg} alt="" />
                </button>
              )}
              {['png', 'jpg', 'jpeg', 'webp'].includes(fileType) ? (
                <>
                  {type === 'existing' ? (
                    <S3ProductFormulationImage
                      image={image}
                      src={Images.ImageFile}
                      className="document-image"
                    />
                  ) : (
                    <ProductFormulationImage
                      src={image ? URL.createObjectURL(image) : ''}
                      className="document-image"
                    />
                  )}
                </>
              ) : (
                <img
                  src={['mp4', 'mov', 'quicktime', 'wmv', 'webm', 'mpg', 'mp2', 'mpge', 'mpe', 'mpv'].includes(fileType) ? Images.VideoFileSvg : fileType === 'pdf' ? Images.PdfFileSvg : Images.DocFileSvg}
                  className="document-image"
                  alt=""
                />
              )}
            </div>
            <span className="file-name">{fileName}</span>
          </div>
        </div>}
      </>
    );
  };

  const calculateTable = () => {
    let data1 = [], data2 = [];
    if (productFormulationData && productFormulationData.isReplacementGroupExist) {
      data1 = productFormulationData.formulationData
        .map((formulationDt: any) => {
          const groupIndex = replacementGroupList.findIndex(
            (item: any) => item.groupId === formulationDt.groupId
          );
          const gData:any = replacementGroupList[groupIndex];
          return groupIndex > -1
            ? {
              groupName: formulationDt.replacementGroupName,
              groupPercentage: !!formulationDt.weight ? formulationDt.weight : formulationDt.percentage,
              measurement_type: formulationDt.measurement_type,
              groupId:gData.groupId,
              data: replacementData.reduce((acc, rData) => {
                const rgData: any = (gData?.groupData || []).find(
                  ({ additivesPlantReplacementId }) =>
                    additivesPlantReplacementId ===
                    rData.additives_plant_replacement_id
                );
                return rgData ? [...acc, { ...rData, ...rgData, formulationName: formulationDt.formulationName, weight: formulationDt.weight, measurement_type: formulationDt.measurement_type }] : acc;
                // return rgData ? [...acc, { ...rData, ...rgData, formulationName: formulationDt.formulationName, percentage: formulationDt.percentage, weight: formulationDt.weight, measurement_type: formulationDt.measurement_type}] : acc;
              }, []),
            }
            : null;
        })
        .filter((val:any) => val)
        .map((val:any) => {
          const groupData = {
            groupName: val.groupName,
            groupId: val.groupId,
          };
          return val.data.length === 0
            ? val.measurement_type === 'weight'
              ? [{ measurement_type: val.measurement_type || null,weight: val.groupPercentage, ...groupData }, ...val.data]
              : [{ measurement_type: val.measurement_type || null,percentage: val.groupPercentage, ...groupData }, ...val.data]
            : val.data;
        });


    }
    if (productFormulationData &&
      productFormulationData.isReplacementExist) {
      data2 = replacementData
        .reduce((acc: any, rData: any) => {
          const rgData: any = (
            productFormulationData?.formulationData || []
          ).find(
            ({ additivePlantReplacementId}) =>
              additivePlantReplacementId ===
              rData.additives_plant_replacement_id
          );

          return rgData
            ? [...acc, { ...rData, ...rgData }]
            : acc;
        }, [])
    }
    let additiveData = [];
    if (
      productFormulationData &&
      productFormulationData.formulationData.length
    ) {
      additiveData = productFormulationData.formulationData
        .filter((data: any) => data?.productAdditives?.id)
        .map((data: any) => {
          return {
            plantName: data.additiveName,
            plantForm: data.plantForm ?? 'N/A',
            percentage: data.weight === null ? data.percentage : "0.0",
            weight: data.weight || "0",
            measurement_type: data.measurement_type || null
          };
        });
    }
    let baseFormulationData = [];
    if (productFormulationData && productFormulationData.isBaseFormulationExist) {
      baseFormulationData = productFormulationData.formulationData
        .filter((data: any) => !data.isBaseformulation && data.baseProductFormulationId)
        .map((data: any) => {
          return {
            groupId: data.formulationId,
            groupName: data.baseFormulationName,
            percentage: data.weight === null ? data.percentage : "0.0",
            weight: data.weight || "0",
            measurement_type: data.measurement_type || null
          }
        })
    }
    const data = [...Array.prototype.concat.apply([], data1), ...data2, ...additiveData,...baseFormulationData];
    const totalWeight = data.reduce((total, item) => {
      if (item.measurement_type === "weight" && item.weight) {
        return total + parseFloat(item.weight);
      }
      return total;
    }, 0);

    return data.length === 0 ? null : <>
      <div className="primary-box">
        <h4>Formulation Ingredient Details{'  '}-{' '}{productFormulationData.formulationName}</h4>
        <table className="table withoutStrips">
          <thead>
            <tr>
              <th>S.no</th>
              <th>Ingredients</th>
              <th>Form</th>
              <th>{productFormulationData?.toggle ? "Weight" : "% Range"}</th>
            </tr>
          </thead>

          <tbody>
            {
              data.map((val, index) => {
                const lengthOfNumberAfterFixedSplit = val?.percentage && val?.percentage.toString().split('.').length

                if(lengthOfNumberAfterFixedSplit === 1 && val?.percentage) {
                  val.percentage = parseInt(val.percentage).toFixed(1)
                }

                return <tr key={index}>
                  <td>{index + 1}</td>
                  <td>
                    {val?.groupId ? `${val?.groupName} ${val?.name ? val?.name : ''}` : val?.plantName}
                  </td>
                  <td>
                    {val?.plantForm ? val?.plantForm : '-'}
                  </td>
                  <td>
                    {productFormulationData?.toggle ? Number(val?.weight).toFixed(3) : val?.percentage}
                    {/* {!productFormulationData?.toggle ? val?.percentage : productFormulationData?.toggle ? val?.weight : ""} */}
                  </td>
                </tr>
              })
            }
            {
              productFormulationData?.toggle ?
                <tr>
                  <td></td>
                  <td></td>
                  <td><b>Total Weight</b> </td>
                  <td>{totalWeight.toFixed(3)}</td>
                </tr> : ''
            }
          </tbody>
        </table>
      </div>
    </>
  }
  return (
    <>
      <section className="main-section">
        <div className="container">
          <div className="d-flex mb-4">
            <Link
              to="#"
              className="backBtn hover-effect"
              onClick={() => navigateBack()}
            >
              <i className="fa-solid fa-angle-left me-2" />
              Back
            </Link>
          </div>
          <div className="inner-section">
            <ProductDetailComponent
              disabled={state.loading}
              encryptedProductId={params.productId ?? ''}
              showButtons={false}
              productId={productId}
            />

            <div className="additivesList addLOgs">
              {calculateTable()}
              {/* {productFormulationData &&
                productFormulationData.formulationName && (
                  <h3>{productFormulationData.formulationName}</h3>
                )}
              {productFormulationData &&
                productFormulationData.isReplacementGroupExist &&
                productFormulationData.formulationData.map(
                  (formulationDt: any) => {
                    const groupIndex = replacementGroupList.findIndex(
                      (item) => item.groupId === formulationDt.groupId
                    );

                    const gData = replacementGroupList[groupIndex];
                    return (
                      groupIndex > -1 && (
                        <>
                          <div className="heading-small-New">
                            <div className="firstHead">
                              <strong>Group Name :</strong>
                              <span>{formulationDt.replacementGroupName}</span>
                            </div>
                            <div className="secHead">
                              <strong>Percentage: </strong>
                              <span>{formulationDt.percentage}%</span>
                            </div>
                          </div>
                          <div
                            className="smallBOx smallBOx-inner"
                            key={formulationDt.groupId}
                          >
                            <div className="prdcttext custom-3Col">
                              {replacementData
                                .reduce((acc, rData) => {
                                  const rgData = (gData?.groupData || []).find(
                                    ({ additivesPlantReplacementId }) =>
                                      additivesPlantReplacementId ===
                                      rData.additives_plant_replacement_id
                                  );

                                  return rgData
                                    ? [...acc, { ...rData, ...rgData }]
                                    : acc;
                                }, [])
                                .map((data, key) => (
                                  <div
                                    className="smallBOx smallBOx-inner"
                                    key={key}
                                  >
                                    <div className="prdctImg">
                                      <S3PlantImage
                                        image={data.plantImage}
                                        src={Images.DefaultProduct}
                                        alt=""
                                      />
                                    </div>
                                    <div className="prdcttext">
                                      <h6>{data.plantName}</h6>
                                      <span>
                                        <strong>Part of Plant: </strong>
                                        {data.plantParts ?? 'N/A'}
                                      </span>
                                      <span>
                                        <strong>Form: </strong>
                                        {data.plantForm ?? 'N/A'}
                                      </span>
                                      <span>
                                        <strong>Functionalities: </strong>
                                        {data.functionalities ?? 'N/A'}
                                      </span>
                                      <span>
                                        <strong>Percentage: </strong>
                                        {`${data.percentage}%`}
                                      </span>
                                    </div>
                                  </div>
                                ))}
                            </div>
                          </div>
                        </>
                      )
                    );
                  }
                )}

              {productFormulationData &&
                productFormulationData.isReplacementExist && (
                  <>
                    <div className="heading-small-New">
                      <div className="firstHead">
                        <strong>Replacements :</strong>
                      </div>
                    </div>

                    <div className="smallBOx">
                      <div className="prdcttext custom-3Col">
                        {replacementData
                          .reduce((acc, rData) => {
                            const rgData = (
                              productFormulationData?.formulationData || []
                            ).find(
                              ({ additivePlantReplacementId }) =>
                                additivePlantReplacementId ===
                                rData.additives_plant_replacement_id
                            );

                            return rgData
                              ? [...acc, { ...rData, ...rgData }]
                              : acc;
                          }, [])
                          .map((data: any) => {
                            return (
                              <div
                                className="smallBOx smallBOx-inner"
                                key={data.additives_plant_replacement_id}
                              >
                                <div className="prdctImg">
                                  <S3PlantImage
                                    image={data.plantImage}
                                    src={Images.DefaultProduct}
                                    alt=""
                                  />
                                </div>
                                <div className="prdcttext">
                                  <h6>{data.plantName}</h6>
                                  <span>
                                    <strong>Part of Plant: </strong>
                                    {data.plantParts ?? 'N/A'}
                                  </span>
                                  <span>
                                    <strong>Form: </strong>
                                    {data.plantForm ?? 'N/A'}
                                  </span>
                                  <span>
                                    <strong>Functionalities: </strong>
                                    {data.functionalities ?? 'N/A'}
                                  </span>
                                  <span>
                                    <strong>Percentage: </strong>
                                    {`${data.percentage}%`}
                                  </span>
                                </div>
                              </div>
                            );
                          })}
                      </div>
                    </div>
                  </>
                )} */}


              {sensoryEvaluationData.length ? <SensoryTable data={sensoryEvaluationData as any}></SensoryTable> : <div className='my-5'>
                No Sensory Evaluation found!
              </div>}
              <SensoryTrialTable workFlowStatus={kpiDataProp.workFlowStatus} productFormulationTrialList={productFormulationTrialList} formulationId={productFormulationId} />

              <ApexChart productFormulationTrialList={productFormulationTrialList}/>


              <div className="kpi-form row">
                <h4>Edit Formulation</h4>
                <div className="form-outline mb-4 formInput col-sm-12">
                  <EditProductFormulationTable handleFocus={handleFocus} workFlowStatus={kpiDataProp.workFlowStatus} handleErrorKpis={handleErrorKpis} kpisData={((kpiDataProp && kpiDataProp.kpis) || [])} handleSelectKPI={handleSelectKPI} handleIsestedByExternalLabCheckbox={handleIsestedByExternalLabCheckbox} loading={state.loading} KPIListOptions={KPIListOptions} handledeleteKPI={handledeleteProductFormulationKPI} handleBlur={handleBlur}/>
                  <MessageAlertDiv
                    message={kpiDataProp.kpisError}
                    type={'error'}
                  />
                </div>
                <div className="form-outline mb-4 formInput col-sm-6">
                  <label className="form-label" htmlFor="form2Example1">
                    Formulation Result
                    <b className="text-danger m-lg-1">*</b>
                  </label>
                  <Select
                    value={kpiDataProp.formulationResult}
                    placeholder={'Select Formulation Result'}
                    name="formulationResult"
                    onChange={handleSelectProp}
                    required={true}
                    disabled={state.loading || kpiDataProp.workFlowStatus ==='trial_complete'}
                    options={[
                      { label: 'Pass', value: 1 },
                      { label: 'Fail', value: 0 },
                    ]}
                    onFocus={() => resetSelectError('formulationResult')}
                    className={`single-form-select ${kpiDataProp.formulationResultError ? 'error' : ''
                      }`}
                  />
                  <MessageAlertDiv
                    message={kpiDataProp.formulationResultError}
                    type={'error'}
                  />
                </div>

                <div className="form-outline mb-4 formInput col-sm-6">
                  <label className="form-label" htmlFor="form2Example1">
                    Prepared By
                    <b className="text-danger m-lg-1">*</b>
                  </label>

                  <Select
                    value={kpiDataProp.preparedByUserId}
                    placeholder={'Select Prepared By'}
                    name="preparedByUserId"
                    onChange={handleSelectProp}
                    required={true}
                    disabled={state.loading || ['Approved','trial_complete'].includes(kpiDataProp.workFlowStatus)}
                    options={prepardListOption}
                    onFocus={() => resetSelectError('preparedByUserId')}
                    onBlur={() => checkValidation('preparedByUserId')}
                    className={`single-form-select ${kpiDataProp.preparedByUserIdError ? 'error' : ''
                      }`}
                  />
                  <MessageAlertDiv
                    message={kpiDataProp.preparedByUserIdError}
                    type={'error'}
                  />
                </div>
                <div className="form-outline mb-4 formInput col-sm-6">
                  <label className="form-label" htmlFor="form2Example1">
                    Conducted By
                    <b className="text-danger m-lg-1">*</b>
                  </label>
                  <Select
                    value={kpiDataProp.conductedByUserId}
                    placeholder={'Select Conducted By'}
                    name="conductedByUserId"
                    disabled={state.loading || ['Approved','trial_complete'].includes(kpiDataProp.workFlowStatus)}
                    onChange={handleSelectProp}
                    required={true}
                    options={prepardListOption}
                    onFocus={() => resetSelectError('conductedByUserId')}
                    onBlur={() => checkValidation('conductedByUserId')}
                    className={`single-form-select ${kpiDataProp.conductedByUserIdError ? 'error' : ''
                      }`}
                  />
                  <MessageAlertDiv
                    message={kpiDataProp.conductedByUserIdError}
                    type={'error'}
                  />
                </div>
                <div className="form-outline mb-4 formInput col-sm-6">
                  <label className="form-label" htmlFor="form2Example1">
                    Approved By
                    <b className="text-danger m-lg-1">*</b>
                  </label>
                  <Select
                    value={kpiDataProp.approvedByUserId}
                    placeholder={'Select Approved By'}
                    name="approvedByUserId"
                    onChange={handleSelectProp}
                    disabled={state.loading || ['Approved','trial_complete'].includes(kpiDataProp.workFlowStatus)}
                    required={true}
                    options={prepardListOption}
                    onFocus={() => resetSelectError('approvedByUserId')}
                    onBlur={() => checkValidation('approvedByUserId')}
                    className={`single-form-select ${kpiDataProp.approvedByUserIdError ? 'error' : ''
                      }`}
                  />
                  <MessageAlertDiv
                    message={kpiDataProp.approvedByUserIdError}
                    type={'error'}
                  />
                </div>
                <div className="form-outline mb-4 formInput col-sm-12 ">
                  <label className="form-label" htmlFor="form2Example1">
                    Preparation Steps
                    {/* <b className="text-danger m-lg-1">*</b> */}
                  </label>
                  <textarea
                    rows={7}
                    disabled={state.loading || ['Approved','trial_complete'].includes(kpiDataProp.workFlowStatus)}
                    name={'preparationSteps'}
                    value={kpiDataProp.preparationSteps}
                    onChange={handleSelectProp}
                    onFocus={() => resetSelectError('preparationSteps')}
                    className={`single-form-select d-block w-100 ${kpiDataProp.preparationStepsError ? 'error' : ''
                      }`}
                  />
                  <MessageAlertDiv
                    message={kpiDataProp.preparationStepsError}
                    type={'error'}
                  />
                </div>
                <div className="form-outline mb-4 formInput col-sm-12 ">
                  <label className="form-label" htmlFor="form2Example1">
                    Objective
                    <b className="text-danger m-lg-1">*</b>
                  </label>
                  <textarea
                    rows={7}
                    disabled={state.loading || ['Approved','trial_complete'].includes(kpiDataProp.workFlowStatus)}
                    name={'objective'}
                    value={kpiDataProp.objective}
                    onChange={handleSelectProp}
                    onBlur={handleErrorKpis}
                    onFocus={() => resetSelectError('objective')}
                    className={`w-100 ${kpiDataProp.objectiveError ? 'error' : ''
                      }`}
                  />
                  <MessageAlertDiv
                    message={kpiDataProp.objectiveError}
                    type={'error'}
                  />
                </div>
                <div className="form-outline mb-4 formInput col-sm-12 ">
                  <label className="form-label" htmlFor="form2Example1">
                    Inference
                    <b className="text-danger m-lg-1">*</b>
                  </label>
                  <textarea
                    rows={7}
                    disabled={state.loading || ['Approved','trial_complete'].includes(kpiDataProp.workFlowStatus)}
                    name={'inference'}
                    value={kpiDataProp.inference}
                    onBlur={handleErrorKpis}
                    onFocus={() => resetSelectError('inference')}
                    onChange={handleSelectProp}
                    className={`w-100 ${kpiDataProp.inferenceError ? 'error' : ''
                      }`}
                  />
                  <MessageAlertDiv
                    message={kpiDataProp.inferenceError}
                    type={'error'}
                  />
                </div>
              </div>
              <div className="d-flex flex-wrap justify-content-end">
                <button
                  type="button"
                  className="btn btn-primary ms-2"
                  onClick={handleUpdate}
                  disabled={state.loading || ['trial_complete'].includes(kpiDataProp.workFlowStatus)}
                >
                  Update
                </button>
              </div>


              {productFormulationData &&
                productFormulationData.isNonReplacedAdditiveExist && (
                  <>

                    {/*<div className="heading-small-New">
                      <div className="firstHead">
                        <strong>Non-Replaced Indregients :</strong>
                      </div>
                    </div>
                    <div className="smallBOx">
                      <div className="prdcttext custom-3Col">
                        {productFormulationData && productFormulationData.formulationData.length ? productFormulationData.formulationData.map(
                          (data: any, ind: any) => {
                            return (
                              data?.productAdditives?.id && (
                                <div
                                  className="smallBOx smallBOx-inner"
                                  key={ind}
                                >
                                  <div className="prdcttext">
                                    <h6>{data.additiveName}</h6>

                                    <span>
                                      <strong>Food Category: </strong>
                                      {data.additiveFoodCategoryName ?? 'N/A'}
                                    </span>
                                    <span>
                                      <strong>Functionality: </strong>
                                      {data.additiveFunctionalityName ?? 'N/A'}
                                    </span>
                                    <span>
                                      <strong>Percentage: </strong>
                                      {`${data.percentage}%`}
                                    </span>
                                  </div>
                                </div>
                              )
                            );
                          }
                        ):null}
                      </div>
                        </div>*/}
                  </>
                )}

              <h4>
                {state.productFormulationLogId && state.productFormulationData
                  ? 'Edit Logs'
                  : 'Add Logs'}
              </h4>

              {state.editForm ? (
                <>
                  <div className="addTables">
                    <div className="form-outline mb-4 position-relative">
                      <label htmlFor="comments">Comments</label>

                      {!state.loading ? (
                        <TinyMCEEditor
                          value={state.comment}
                          init={{
                            height: 250,
                            menubar: false,
                            branding: false,
                            setup: (editor: any) => {
                              editor.on('focus', function (e: any) {
                                const element = editor.getContainer();
                                if (element) {
                                  element.style.borderColor = '#eee';
                                }
                              });
                              // editor.on('blur', function (e: any) {
                              //   const element = editor.getContainer();
                              //   if (element) {
                              //     element.style.borderColor = 'red';
                              //   }
                              // });
                            },
                          }}
                          className={`error`}
                          onEditorChange={handleCommentChange}
                        />
                      ) : (
                        <>
                          <ReadOnlyEditor value={state.comment} />
                        </>
                      )}

                      <MessageAlertDiv
                        message={state.commentError}
                        type={'error'}
                      />
                    </div>

                    <div className="row docS">
                      {documentUploaded && (
                        <div className="col-sm-7">
                          <label htmlFor="Documents">Documents/Images</label>

                          <UploadedDocumentView
                            existingDocuments={state.existingDocuments}
                            newDocuments={state.newDocuments}
                            disabled={state.loading}
                            deletedIds={state.existingDocumentDeletedIds}
                            removeDocument={RemoveDocument}
                          />

                        </div>
                      )}

                      {!state.loading && (
                        <div className={'col-sm-5'}>
                          <div className="form-outline mb-4 position-relative">
                            {!documentUploaded && (
                              <label htmlFor="Documents">
                                Documents/Images
                              </label>
                            )}
                            <div className="dragAndDrop w-100">
                              <FileUploader
                                handleChange={handleDocument}
                                name="file"
                                multiple={true}
                                className="form-control"
                                id="formFile"
                                types={[
                                  'doc',
                                  'docx',
                                  'odt',
                                  'pdf',
                                  'rtf',
                                  'txt',
                                  'xls',
                                  'xlsx',
                                  'jpg',
                                  'jpeg',
                                  'png',
                                  'webp',
                                  'mp4',
                                  'mov',
                                  'wmv',
                                  'webm',
                                  'mpg',
                                  'mp2',
                                  'mpge',
                                  'mpe',
                                  'mpv',
                                  'video/quicktime'
                                ]}
                              >
                                <label
                                  className="cursor-pointer  combineDocument uploadSec cursor-pointer"
                                  htmlFor="formFile"
                                >
                                  <img
                                    className="dummy"
                                    src={Images.DocumentCombo}
                                    alt=""
                                  />
                                  <div>
                                    <div className="mt-2">
                                      Drag and drop documents or images or videos
                                    </div>
                                    <div>
                                      <span className="">
                                        Extensions allowed are doc, docx, odt,
                                        pdf, rtf, txt, xls, xlsx, jpg, jpeg, png,
                                        webp, mp4, mov, wmv, webm, mpg, mp2, mpge, mpe, and mpv.
                                      </span>
                                    </div>
                                  </div>
                                </label>
                              </FileUploader>
                            </div>
                          </div>
                        </div>
                      )}

                    </div>
                    <div className="form-outline mb-4 formInput">
                      <label className="form-label" htmlFor="form2Example1">
                        Tags
                      </label>
                      <div className="form-group Tag">
                        <MultipleSelectTag
                          disabled={state.loading}
                          placeholder={'Add Tags'}
                          name={'tag'}
                          className={'multi-select-tag'}
                          onChange={changeEvent}
                          value={state.tags}
                          options={replacementTags ?? []}
                        />
                      </div>
                    </div>

                    <div className="d-flex d-flex justify-content-end align-items-center flex-wrap">
                      <button
                        className="btn-primary ms-3"
                        disabled={state.loading}
                        onClick={handleSubmit}
                      >
                        {state.productFormulationLogId ? 'Update' : 'Submit'}
                        <LoaderButtonIcon loading={state.loading} />
                      </button>
                    </div>
                  </div>
                </>
              ) : (
                <>
                  <div className="addTables addLogs">
                    <div className="commentSec">
                      Comments
                      <span
                        className="EditICOn cursor-pointer"
                        onClick={() => toggleValue('editForm')}
                        aria-hidden="true"
                      >
                        Edit
                        <img
                          src={Images.EditGreenSvg}
                          className="edit-comment"
                          alt=""
                        />
                      </span>
                    </div>

                    <ReadOnlyEditor value={state.comment} />
                    <label htmlFor="Documents">Documents/Images</label>
                    {state.existingDocuments &&
                      state.existingDocuments.length ? (
                      <UploadedDocumentView
                        existingDocuments={state.existingDocuments}
                        disabled={true}
                        removeDocument={RemoveDocument}
                      />
                    ) : (
                      <div className={'mt-2 mb-4'}>No Document Available.</div>
                    )}

                    <label htmlFor="tags">Tags</label>

                    {state.tags && state.tags.length ? (
                      <ul className="ulTags">
                        {state.tags.map((ingredient: string, key: number) => (
                          <li key={key}>{ingredient}</li>
                        ))}
                      </ul>
                    ) : (
                      <div className={'mt-2'}>No Tags Available.</div>
                    )}
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      </section>
    </>
  );
};