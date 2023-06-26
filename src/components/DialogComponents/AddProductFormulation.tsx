import { GetCategoryOption, MessageAlertDiv } from '../../helper';
import React, { useEffect, useState } from 'react';
import * as Images from '../../assets/images';
import { pushAlertMessage } from '../../slices';
import { useAppDispatch } from '../../hooks';
import TinyMCEEditor from '../Editor';
import Select, { MultipleSelect, MultipleSelectTag, ReactMultiSelectInterface, ReactSelectInterface } from '../../components/Select';
import { useSelector } from 'react-redux';
type Props = {
  submit: (replacementGroupData: any) => void;
  close: () => void;
  title: string;
  filteredData: any;
  productId: number;
  currentEditGroup: any;
  productAdditivePicklist: [];
  replacementGroupList: [];
  productTeamMemberList: [],
  productKPIList: [],
  formulationDataForKPI: any,
  isEdit: boolean
};
export const setGroupIdsFunc = (currentEditGroup: any) => {
  const groupIds: any = {};
  if (
    currentEditGroup &&
    currentEditGroup.formulationData &&
    currentEditGroup.formulationId > 0
  ) {
    currentEditGroup.formulationData.map((grp: any) => {
      if (grp.groupId && grp.groupId > 0) {
        Object.assign(groupIds, {
          [grp.groupId]: {
            checked: true,
            percent: grp.percentage,
          },
        });
      }
    });
  }
  return groupIds;
};
export const setAdditivePlantReplacementIdsFunc = (currentEditGroup: any) => {
  const additivePlantReplacementIds: any = {};
  if (
    currentEditGroup &&
    currentEditGroup.formulationData &&
    currentEditGroup.formulationId > 0
  ) {
    currentEditGroup.formulationData.map((grp: any) => {
      if (
        grp.additivePlantReplacementId &&
        grp.additivePlantReplacementId > 0
      ) {
        Object.assign(additivePlantReplacementIds, {
          [grp.additivePlantReplacementId]: {
            checked: true,
            percent: grp.percentage,
          },
        });
      }
    });
  }
  return additivePlantReplacementIds;
};
export const setAdditiveIdsFunc = (currentEditGroup: any) => {
  const userProductadditiveIds: any = {};
  if (
    currentEditGroup &&
    currentEditGroup.formulationData &&
    currentEditGroup.formulationId > 0
  ) {
    currentEditGroup.formulationData.map((grp: any) => {
      if (grp.user_product_additives_id && grp.user_product_additives_id > 0) {
        Object.assign(userProductadditiveIds, {
          [grp.user_product_additives_id]: {
            checked: true,
            percent: grp.percentage,
          },
        });
      }
    });
  }
  return userProductadditiveIds;
};

export const setReplacementGroupDataFunc = (currentEditGroup: any) => {
  const replacementGroupData: any = {
    formulationId: 0,
    formulationName: '',
    formulationData: {
      groupIds: {},
      additivePlantReplacementIds: {},
      userProductadditiveIds: {},
    },
  };
  if (
    currentEditGroup &&
    currentEditGroup.formulationData &&
    currentEditGroup.formulationId > 0
  ) {
    replacementGroupData.formulationId = currentEditGroup.formulationId;
    replacementGroupData.formulationName = currentEditGroup.formulationName;
    replacementGroupData.formulationData.groupIds =
      setGroupIdsFunc(currentEditGroup);
    replacementGroupData.formulationData.additivePlantReplacementIds =
      setAdditivePlantReplacementIdsFunc(currentEditGroup);
    replacementGroupData.formulationData.userProductadditiveIds =
      setAdditiveIdsFunc(currentEditGroup);
  }
  return replacementGroupData;
};

const AddProductFormulation = (props: Props) => {
  const dispatch = useAppDispatch();
  const {
    submit,
    title,
    filteredData,
    productId,
    currentEditGroup,
    productAdditivePicklist,
    replacementGroupList,
    productTeamMemberList,
    productKPIList,
    formulationDataForKPI,
    isEdit
  } = props;

  const [groupIdsData, setGroupIdsData] = useState<any>(
    setGroupIdsFunc(currentEditGroup)
  );
  const [kpiDataProp, setkpiDataProp] = useState({
    preparedByUserId: 0,
    conductedByUserId: 0,
    preparationSteps: '',
    approvedByUserId: 0,
    formulationResult: 0,
    preparedByUserIdError: '',
    conductedByUserIdError: '',
    approvedByUserIdError: '',
    formulationResultError: '',
    kpis: [],
    kpisError: ''
  }); 
  const { alerts } = useSelector((state:any) => state.alerts);
  const handleSelectProp = (e: ReactSelectInterface) => {
    const { name, value } = e.target;
    setkpiDataProp({...kpiDataProp, [name]: value});
  };
  const resetSelectError = (name: string) => {
    setkpiDataProp((prevState) => ({ ...prevState, [`${name}Error`]: `` }));
  };
  const checkValidation = (
    name: string
  ) => {
    if (!kpiDataProp[name] || kpiDataProp[name] === '') {
      setkpiDataProp((prevState) => ({
        ...prevState,
        [`${name}Error`]: `kpi.${name}Error`,
      }));
    }
  };
  const [additivePlantReplacementIds, setAdditivePlantReplacementIds] =
    useState<any>(setAdditivePlantReplacementIdsFunc(currentEditGroup));
 
  const [userProductadditiveIds, setAdditiveIds] = useState<any>(
    setAdditiveIdsFunc(currentEditGroup)
  );
  const changeEvent = (event: ReactMultiSelectInterface) => {
    const { value } = event.target;
    setkpiDataProp((prevProps) => ({ ...prevProps, kpis: value, kpisError: value.length ? '': 'kpi.kpisError'}));
  };

  const formulationData = {
    groupIds: groupIdsData,
    additivePlantReplacementIds: additivePlantReplacementIds,
    userProductadditiveIds: userProductadditiveIds,
  }; 


  const [replacementGroupData, setReplacementGroupData] = useState(
    setReplacementGroupDataFunc(currentEditGroup)
  );
  const [errorMessage, setErrorMessage] = useState<string>('');
  const [nextStep, setNextStep] = useState(false);
  const [alertShow, setAlertShow] = useState(true);
  const [state, setState] = useState({ comment: "", commentError: "" });
  

  useEffect(() => {
    if (nextStep && 
      currentEditGroup &&
      currentEditGroup.formulationData &&
      currentEditGroup.formulationId > 0
    ) {
      setState({...state, comment: currentEditGroup?.comment || "", commentError: ""});
    } 
    
    if(isEdit){
      const { approvedByUserId, conductedByUserId, formulationResult, preparationSteps, preparedByUserId } = formulationDataForKPI;
      const kpis = currentEditGroup.kpiData
      setkpiDataProp({
        ...kpiDataProp,
        approvedByUserId, conductedByUserId, formulationResult, preparationSteps, preparedByUserId, kpis: kpis.map(val => {return {label: val.name, id: val.id, value: val.user_product_kpi_lookup_id, isQuantify: val.is_quantify, lookupValue: val.user_product_kpi_lookup_value, lookupResult: val.user_product_kpi_lookup_result}})
      })
    }
  }, [currentEditGroup, nextStep])


  const handleGroup = (
    event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    if(event.currentTarget.value.trim() =="")
    {
      setReplacementGroupData({
        ...replacementGroupData,
        [event.currentTarget.name]: '',
      });
    }else{
      setReplacementGroupData({
        ...replacementGroupData,
        [event.currentTarget.name]: event.currentTarget.value,
      });
    }
  
  };

  const onChangeCheckBox = (event: React.ChangeEvent<HTMLInputElement>) => {
    const { value: groupDataId } = event.currentTarget;

    if (event.currentTarget.name === 'group_ids') {
      if (groupIdsData[groupDataId]) {
        const { [groupDataId]: removeKey, ...updatedGroupData } = groupIdsData;
        setGroupIdsData(updatedGroupData);
        formulationData.groupIds = updatedGroupData;
      } else {
        const updatedArray = {
          ...groupIdsData,
          [groupDataId]: { checked: true, percent: 0 },
        };
        setGroupIdsData(updatedArray);
        formulationData.groupIds = updatedArray;
      }
    }

    if (event.currentTarget.name === 'additives_plant_replacement_ids') {
      if (additivePlantReplacementIds[groupDataId]) {
        const { [groupDataId]: removeKey, ...updatedGroupData } =
          additivePlantReplacementIds;
        setAdditivePlantReplacementIds(updatedGroupData);
        formulationData.additivePlantReplacementIds = updatedGroupData;
      } else {
        const updatedArray = {
          ...additivePlantReplacementIds,
          [groupDataId]: { checked: true, percent: 0 },
        };
        setAdditivePlantReplacementIds(updatedArray);
        formulationData.additivePlantReplacementIds = updatedArray;
      }
    }

    if (event.currentTarget.name === 'user_product_additives_ids') {
      if (userProductadditiveIds[groupDataId]) {
        const { [groupDataId]: removeKey, ...updatedGroupData } =
          userProductadditiveIds;
        setAdditiveIds(updatedGroupData);
        formulationData.userProductadditiveIds = updatedGroupData;
      } else {
        const updatedArray = {
          ...userProductadditiveIds,
          [groupDataId]: { checked: true, percent: 0 },
        };
        setAdditiveIds(updatedArray);
        formulationData.userProductadditiveIds = updatedArray;
      }
    }
    setReplacementGroupData({
      ...replacementGroupData,
      ['formulationData']: formulationData,
    });
  };

  const onPercentChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    if (event.currentTarget.id === 'groupId') {
      const updatedArray = {
        ...groupIdsData,
        [event.currentTarget.name]: {
          checked: true,
          percent:
            !isNaN(+event.currentTarget.value) &&
            +event.currentTarget.value <= 100
              ? event.currentTarget.value
              : groupIdsData[event.currentTarget.name].percent,
        },
      };
      setGroupIdsData(updatedArray);
      formulationData.groupIds = updatedArray;
      setReplacementGroupData({
        ...replacementGroupData,
        ['formulationData']: formulationData,
      });
    } else if (event.currentTarget.id === 'additivesPlantReplacementId') {
      const updatedArray = {
        ...additivePlantReplacementIds,
        [event.currentTarget.name]: {
          checked: true,
          percent:
            !isNaN(+event.currentTarget.value) &&
            +event.currentTarget.value <= 100
              ? event.currentTarget.value
              : additivePlantReplacementIds[event.currentTarget.name].percent,
        },
      };
      setAdditivePlantReplacementIds(updatedArray);
      formulationData.additivePlantReplacementIds = updatedArray;
      setReplacementGroupData({
        ...replacementGroupData,
        ['formulationData']: formulationData,
      });
    } else if (event.currentTarget.id === 'userProductadditiveId') {
      const updatedArray = {
        ...userProductadditiveIds,
        [event.currentTarget.name]: {
          checked: true,
          percent:
            !isNaN(+event.currentTarget.value) &&
            +event.currentTarget.value <= 100
              ? event.currentTarget.value
              : userProductadditiveIds[event.currentTarget.name].percent,
        },
      };
      setAdditiveIds(updatedArray);
      formulationData.userProductadditiveIds = updatedArray;
      setReplacementGroupData({
        ...replacementGroupData,
        ['formulationData']: formulationData,
      });
    }
  };

  const validate = () => {
    let error = false;
    setkpiDataProp((prevState) => ({
      ...prevState,
      preparedByUserIdError: '',
      conductedByUserIdError: '',
      approvedByUserIdError: '',
      formulationResultError: '',
      kpisError: ''
    }));
    if (kpiDataProp.preparedByUserId === 0) {
      setkpiDataProp((prevState) => ({
        ...prevState,
        preparedByUserIdError: 'kpi.preparedByUserIdError',
      }));
      error = true;
    }
    if (kpiDataProp.conductedByUserId === 0) {
      setkpiDataProp((prevState) => ({
        ...prevState,
        conductedByUserIdError: 'kpi.conductedByUserIdError',
      }));
      error = true;
    }
    if (kpiDataProp.approvedByUserId === 0) {
      setkpiDataProp((prevState) => ({
        ...prevState,
        approvedByUserIdError: 'kpi.approvedByUserIdError',
      }));
      error = true;
    }
    if (!kpiDataProp.kpis.length) {
      setkpiDataProp((prevState) => ({
        ...prevState,
        kpisError: 'kpi.kpisError',
      }));
      error = true;
    }
    return !error;
  }

  const handleSubmit = () => {
    if (
      replacementGroupData.formulationName &&
      replacementGroupData.formulationName != '' &&
      replacementGroupData.formulationName != null
    ) {
      const {approvedByUserId, conductedByUserId, formulationResult, preparationSteps, preparedByUserId, kpis} = kpiDataProp;
      const updatedData = {
        ...replacementGroupData,
        ['productId']: productId,
        approvedByUserId, conductedByUserId, preparationSteps, preparedByUserId,
        ...(isEdit ? {formulationResult} : null),
        formulationKPIData: isEdit ? kpis.map(val => {return {id: val.id, user_product_kpi_lookup_id: val.value, user_product_kpi_lookup_value: val.lookupValue, user_product_kpi_lookup_result: val.lookupResult}}) : kpis.map(val => val.value)
      };
      setReplacementGroupData(updatedData);
      let totalPercentage = 0.0;
      //
      Object.entries(updatedData.formulationData).forEach(
        ([key, value]: any) => {
          Object.entries(value).length > 0 &&
            Object.entries(value).forEach(([objKey, objValue]: any) => {
              if (key == 'groupIds' && objKey != null) {
                totalPercentage = totalPercentage + Math.floor(objValue.percent * 100)/100;
              } else if (
                key == 'additivePlantReplacementIds' &&
                objKey != null
              ) {
                totalPercentage = totalPercentage + Math.floor(objValue.percent * 100)/100;
              } else if (key == 'userProductadditiveIds' && objKey != null) {
                totalPercentage = totalPercentage + Math.floor(objValue.percent * 100)/100;
              }
            });
        }
      );
      if(totalPercentage <= 0 || totalPercentage > 100){
        dispatch(
          pushAlertMessage({
            type: 'error',
            message:
              'Total percentage should be greater than 0 and less than or equal to 100. total percentage is  '+totalPercentage,
          })
        )
      } else{
        if(updatedData){
          if(state.comment && !state.commentError){
            const updatedDataWithComment = {
              ...updatedData,
              ["comment"]: state.comment
            }
            if(!validate()) {return}
              submit(updatedDataWithComment)
          } else if(!nextStep){ 
            setNextStep(!nextStep);
          } else {
            dispatch(
              pushAlertMessage({
                type: 'error',
                message:
                  'Log is required.',
              })
            )
          }
        }
      }
    } else {
      setErrorMessage('Formulation Name is required');
    }
  };
  const handleCommentChange = (comment: any) => {
    setState((prevState) => ({ ...prevState, comment: comment }));
  };
  const resetErrorMessage = () => {
    setState((prevState) => ({ ...prevState, commentError: '' }));
  };
  const checkValidationError = () => {
    let comment = state.comment;
    comment = comment.replace(/\n/g, '');
    comment = comment.split('<br>').join('');
    comment = comment.split('&nbsp;').join('');
    comment = comment.replace(/ style="[^"]*"/g, '');
    comment = comment.split('<p></p>').join('');
    comment = comment.split('<div></div>').join('');
    comment = comment.split('<pre></pre>').join('');
    comment = comment.split('<div></div>').join('');
    comment = comment.split('<h1></h1>').join('');
    comment = comment.split('<h2></h2>').join('');
    comment = comment.split('<h3></h3>').join('');
    comment = comment.split('<h4></h4>').join('');
    comment = comment.split('<h5></h5>').join('');
    comment = comment.split('<h6></h6>').join('');
    let error = false;
    if (comment.trim().length === 0) {
      setState((prevState) => ({
        ...prevState,
        commentError: 'comment.required',
      }));
      error = true;
    } else if (comment.trim().length < 100) {
      setState((prevState) => ({
        ...prevState,
        commentError: 'comment.length',
      }));
      error = true;
    }
    return error;
  };


  const handleBack = () => {
    setNextStep(!nextStep);
  };
  // const handleNext = () => {
  //   if (!nextStep) {
  //     setNextStep(!nextStep);
  //   }
  // };
  const handleNext = () => { 
    let totalPercentage =0.0;
    Object.entries(replacementGroupData.formulationData).forEach(
      ([key, value]: any) => {
        Object.entries(value).length > 0 &&
          Object.entries(value).forEach(([objKey, objValue]: any) => {
            if (key == 'groupIds' && objKey != null) {
              totalPercentage = totalPercentage + Math.floor(objValue.percent);
            } else if (
              key == 'additivePlantReplacementIds' &&
              objKey != null
            ) {
              totalPercentage = totalPercentage + Math.floor(objValue.percent);
            } else if (key == 'userProductadditiveIds' && objKey != null) {
              totalPercentage = totalPercentage + Math.floor(objValue.percent);
            }
          });
      }
    );
       
    if(totalPercentage <= 0 || totalPercentage > 100){
      if(alertShow){
        dispatch(
          pushAlertMessage({
            type: 'error',
            message:
              'Total percentage should be greater than 0 and less than or equal to 100. total percentage is  '+totalPercentage,
          }))
      }
    }else{
      setNextStep(!nextStep)
    }
  
  };


  useEffect(() => {
    const isLength =  alerts.filter((obj: any) => obj.type === 'error').length > 0 
    if(isLength){
      setAlertShow(false);
    } else {
      setAlertShow(true);
    }
    
  }, [alerts.length])

  const handleSelectKPI = (e: Event, index: number) => {
    const {name, value} = e.target;
    const cloned = [...kpiDataProp.kpis];
    cloned[index] = {
      ...cloned[index],
      [name]: value,
    }
    if(name === 'value') {
      cloned[index].isQuantify = productKPIList.find(innerVal => innerVal.productKPIDetails.id === value).productKPIDetails.is_quantify;
      if(cloned[index].isQuantify) {
        cloned[index].lookupResult = null
      } else {
        cloned[index].lookupValue = null
      }
    }
    setkpiDataProp({
      ...kpiDataProp,
      kpis: cloned
    })
  }

  const prepardListOption = Array.from(
    new Set(productTeamMemberList.map((val) => val.user_id))
  ).map((outerVal) => {
    const theOne = productTeamMemberList.find(
      (innerVal) => innerVal.user_id === outerVal
    );
    return {
      label: `${theOne.first_name} ${theOne.last_name || ''}`,
      value: theOne.id,
    };
  });

  const KPIListOptions = Array.from(new Set(productKPIList.map(val => val.productKPIDetails.id))).map(outerVal => {
    const theOne = productKPIList.find(innerVal => innerVal.productKPIDetails.id === outerVal)
    return {label: theOne.productKPIDetails.name, value: theOne.productKPIDetails.id}
  })
  return (
    <>
      <div>
        <h4 className="d-flex align-items-center">
          <img src={Images.PlusCircleSvg} className="me-3 " alt="" /> {title}
        </h4>
      </div>
      {
        nextStep ?
          <div className='my-3'>
            <div className="kpi-form row">
            <div className="form-outline mb-4 formInput col-sm-6">
              <label className="form-label" htmlFor="form2Example1">
                KPI
                <b className="text-danger m-lg-1">*</b>
              </label>
              {/* <Select
                value={kpiDataProp.preparedByUserId}
                placeholder={'Select Prepared By'}
                name="preparedByUserId"
                onChange={handleSelectProp}
                required={true}
                disabled={state.loading}
                options={productKPIList.map(val => {return {label: val.productKPIDetails.name, value: val.productKPIDetails.id}})}
                onFocus={() =>
                  resetSelectError('product_category_id')
                }
                onBlur={() =>
                  checkSelectValidation('product_category_id')
                }
                className={`single-form-select ${state.product_category_id_error ? 'error' : ''
                  }`}
              /> */}
              {isEdit ? 
              kpiDataProp.kpis.map((val, index) => {
                return <div className="row mb-2">

                  <div className="col-md-6">
                    <Select
                      value={val.value}
                      placeholder={'Select KPI'}
                      name="value"
                      onChange={(e) => handleSelectKPI(e, index)}
                      required={true}
                      disabled={state.loading}
                      // options={...new Set(productKPIList.map(val => {return {label: val.productKPIDetails.name, value: val.productKPIDetails.id}}))}

                      options={KPIListOptions}
                    />
                  </div>
                  {/* {
                    renderKPIValueField(val, index)
                  } */}
                  {val.isQuantify ? <div className="col-md-6">

<input value={val.lookupValue} style={{ width: '100%', height: '100%' }} placeholder="KPI value" type="text" name="lookupValue" onChange={(e) => handleSelectKPI(e, index)}/>
</div> : 
<div className="col-md-6">
<Select
                      value={val.lookupResult}
                      placeholder={'KPI Result'}
                      name="lookupResult"
                      onChange={(e) => handleSelectKPI(e, index)}
                      required={true}
                      disabled={state.loading}
                      options={[{label: 'Pass', value: 1}, {label: 'Fail', value: 0}]}
                    />
                    </div>
                    }
                </div>
              })
              :<MultipleSelect
                          disabled={state.loading}
                          placeholder={'Add KPIs'}
                          name={'kpis'}
                          className={'multi-select-tag'}
                          onChange={changeEvent}
                          selected={kpiDataProp.kpis}
                          options={KPIListOptions}
                        />}
              <MessageAlertDiv
                message={kpiDataProp.kpisError}
                type={'error'}
              />
            </div>
            {isEdit && <div className="form-outline mb-4 formInput col-sm-6">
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
                disabled={state.loading}
                options={[{label: 'Pass', value: 1}, {label: 'Fail', value: 0}]}
                onFocus={() =>
                  resetSelectError('formulationResult')
                }
                onBlur={() => checkValidation('formulationResult')}
                className={`single-form-select ${kpiDataProp.formulationResultError ? 'error' : ''
                  }`}
              />
              <MessageAlertDiv
                message={kpiDataProp.formulationResultError}
                type={'error'}
              />
            </div>}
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
                disabled={state.loading}
                options={prepardListOption}
                // options={productTeamMemberList.map(val => {return {label: `${val.first_name} ${val.last_name}`, value: val.id}})}
                onFocus={() =>
                  resetSelectError('preparedByUserId')
                }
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
                onChange={handleSelectProp}
                required={true}
                disabled={state.loading}
                // options={productTeamMemberList.map(val => {return {label: `${val.first_name} ${val.last_name}`, value: val.id}})}
                options={prepardListOption}
                onFocus={() =>
                  resetSelectError('conductedByUserId')
                }
                onBlur={() => checkValidation('conductedByUserId')}
                className={`single-form-select ${kpiDataProp.conductedByUserIdError ? 'error' : ''}`}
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
                required={true}
                disabled={state.loading}
                // options={productTeamMemberList.map(val => {return {label: `${val.first_name} ${val.last_name}`, value: val.id}})}
                options={prepardListOption}
                onFocus={() =>
                  resetSelectError('approvedByUserId')
                }
                onBlur={() => checkValidation('approvedByUserId')}
                className={`single-form-select ${kpiDataProp.approvedByUserIdError ? 'error' : ''}`}
              />
              <MessageAlertDiv
                message={kpiDataProp.approvedByUserIdError}
                type={'error'}
              />
            </div>
            <div className="form-outline mb-4 formInput col-sm-12">
            <label className="form-label" htmlFor="form2Example1">
                Preparation Steps
                {/* <b className="text-danger m-lg-1">*</b> */}
              </label>
          <textarea className='w-100'
          name={'preparationSteps'}
          value={kpiDataProp.preparationSteps}
          onChange={handleSelectProp}
          className={`single-form-select d-block w-100`}
          />
        </div>
            </div>
            <label className="form-label fmtBold">Add Log</label>
            <TinyMCEEditor
              value={state.comment}
              init={{
                height: 250,
                menubar: false,
                branding: false,
                statusbar: false,
                setup: (editor: any) => {
                  editor.on('focus', function () {
                    const element = editor.getContainer();
                    if (element) {
                      element.style.borderColor = '#eee';
                    }
                  });
                  editor.on('blur', function () {
                    const element = editor.getContainer();
                    if (element) {
                      element.style.borderColor = 'red';
                    }
                  });
                },
              }}
              className={`error`}
              onFocus={resetErrorMessage}
              onBlur={checkValidationError}
              onEditorChange={handleCommentChange}
            />
            <MessageAlertDiv
              message={state.commentError}
              type={'error'}
            />
          </div>
          :
          <>
          <div>
            <div className="form-outline formInput">
              <label className="form-label fmtBold" htmlFor="form2Example1">
                Formulation Name
              </label>
              <div className="formulationName">
                <input
                  type="text"
                  id="formulationName"
                  name="formulationName"
                  className={
                    errorMessage ? ' groupField-Input error' : 'groupField-Input'
                  }
                  value={replacementGroupData.formulationName}
                  onChange={(e) => handleGroup(e)}
                />
                <MessageAlertDiv message={errorMessage} type="error" />
              </div>
            </div>
            </div>

            <div className="table-responsive addGroupTable tableSticky-hideScroll">
              <table className="table withoutStrips">
                <thead>
                  <tr>
                    <th scope="col">Select</th>
                    <th scope="col">
                      Replacement Groups / Replacements / Non-Replaced Ingredients
                    </th>
                    <th scope="col">Percentage</th>
                  </tr>
                </thead>
                <tbody>
                  {replacementGroupList && replacementGroupList.length > 0 && (
                    <>
                      <tr>
                        <td colSpan={3}>
                          <div className="firstDiv">
                            <label htmlFor="test">Replacement Groups</label>
                          </div>
                        </td>
                      </tr>
                      {_.map(
                        replacementGroupList,
                        (replacement: any, index: number) => {
                          return (
                            <tr key={index}>
                              <td>
                                <input
                                  type="checkbox"
                                  id="group_ids"
                                  name="group_ids"
                                  value={replacement.groupId}
                                  checked={!!groupIdsData[replacement.groupId]}
                                  onChange={onChangeCheckBox}
                                />
                              </td>
                              <td>
                                <div className="d-flex align-items-center">
                                  <span>
                                    {replacement.groupName}
                                    <br />
                                    {replacement.replacement}
                                  </span>
                                </div>
                              </td>
                              <td>
                                <input
                                  type="text"
                                  id="groupId"
                                  className="groupField-Input"
                                  name={replacement.groupId}
                                  readOnly={!groupIdsData[replacement.groupId]}
                                  value={
                                    groupIdsData[replacement.groupId]
                                      ? groupIdsData[replacement.groupId].percent
                                      : ''
                                  }
                                  onChange={onPercentChange}
                                />
                              </td>
                            </tr>
                          );
                        }
                      )}
                    </>
                  )}
                  {filteredData && filteredData.length > 0 && (
                    <>
                      <tr>
                        <td colSpan={3}>
                          <div className="firstDiv">
                            <label htmlFor="test">Replacements</label>
                          </div>
                        </td>
                      </tr>
                      {_.map(filteredData, (replacement: any, index: number) => {
                        return (
                          <tr key={index}>
                            <td>
                              <input
                                type="checkbox"
                                id="additives_plant_replacement_ids"
                                name="additives_plant_replacement_ids"
                                value={replacement.additives_plant_replacement_id}
                                checked={
                                  !!additivePlantReplacementIds[
                                  replacement.additives_plant_replacement_id
                                  ]
                                }
                                onChange={onChangeCheckBox}
                              />
                            </td>
                            <td>
                              <div className="d-flex align-items-center">
                                <span>{replacement.plantName}</span>
                              </div>
                            </td>
                            <td>
                              <input
                                type="text"
                                id="additivesPlantReplacementId"
                                className="groupField-Input"
                                name={replacement.additives_plant_replacement_id}
                                readOnly={
                                  !additivePlantReplacementIds[
                                  replacement.additives_plant_replacement_id
                                  ]
                                }
                                value={
                                  additivePlantReplacementIds[
                                    replacement.additives_plant_replacement_id
                                  ]
                                    ? additivePlantReplacementIds[
                                      replacement.additives_plant_replacement_id
                                    ].percent
                                    : ''
                                }
                                onChange={onPercentChange}
                              />
                            </td>
                          </tr>
                        );
                      })}
                    </>
                  )}
                  {productAdditivePicklist && productAdditivePicklist.length > 0 && (
                    <>
                      <tr>
                        <td colSpan={3}>
                          <div className="firstDiv">
                            <label htmlFor="test">Non-Replaced Ingredients</label>
                          </div>
                        </td>
                      </tr>
                      {_.map(
                        productAdditivePicklist,
                        (replacement: any, index: number) => {
                          return (
                            <tr key={index}>
                              <td>
                                <input
                                  type="checkbox"
                                  id="user_product_additives_ids"
                                  name="user_product_additives_ids"
                                  value={replacement.value}
                                  checked={
                                    !!userProductadditiveIds[replacement.value]
                                  }
                                  onChange={onChangeCheckBox}
                                />
                              </td>
                              <td>
                                <div className="d-flex align-items-center">
                                  <span>{replacement.label}</span>
                                </div>
                              </td>
                              <td>
                                <input
                                  type="text"
                                  id="userProductadditiveId"
                                  className="groupField-Input"
                                  name={replacement.value}
                                  readOnly={
                                    !userProductadditiveIds[replacement.value]
                                  }
                                  value={
                                    userProductadditiveIds[replacement.value]
                                      ? userProductadditiveIds[replacement.value]
                                        .percent
                                      : ''
                                  }
                                  onChange={onPercentChange}
                                />
                              </td>
                            </tr>
                          );
                        }
                      )}
                    </>
                  )}
                  {!replacementGroupList &&
                    !filteredData &&
                    !productAdditivePicklist && (
                      <>
                        <tr>
                          <td colSpan={6}>
                            <div
                              className={
                                'd-flex mt-2 justify-content-center align-items-center flex-wrap'
                              }
                            >
                              No Record Present
                            </div>
                          </td>
                        </tr>
                      </>
                    )}
                </tbody>
              </table>
            </div>
          </>}

     
          <div className="d-flex flex-wrap justify-content-end">
        {nextStep ? (
          <>
            <button
              type="button"
              className="btn btn-primary ms-2"
              onClick={handleBack}
            >
              Back
            </button>
            <button
              disabled={
                replacementGroupData &&
                replacementGroupData?.formulationName?.length > 0 &&
                formulationData &&
                (Object.keys(formulationData?.additivePlantReplacementIds)
                  ?.length > 0 ||
                  Object.keys(formulationData?.groupIds)?.length > 0 ||
                  Object.keys(formulationData?.userProductadditiveIds)?.length >
                    0)
                  ? false
                  : true
              }
              type="button"
              className="btn btn-primary ms-2"
              onClick={handleSubmit}
            >
              Submit
            </button>
          </>
        ) : (
          <>
            <button
              disabled={
                replacementGroupData &&
                replacementGroupData?.formulationName?.length > 0 &&
                formulationData &&
                (Object.keys(formulationData?.additivePlantReplacementIds)
                  ?.length > 0 ||
                  Object.keys(formulationData?.groupIds)?.length > 0 ||
                  Object.keys(formulationData?.userProductadditiveIds)?.length >
                    0)
                  ? false
                  : true
              }
              type="button"
              className="btn btn-primary ms-2"
              onClick={handleNext}
            >
              Next
            </button>
          </>
        )}
      </div>
    </>
  );
};

export default AddProductFormulation;
