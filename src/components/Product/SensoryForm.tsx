import React, { useEffect, useState } from 'react';
import { GetCategoryOption, LoaderButtonIcon, MessageAlertDiv } from "../../helper";
import Select, { ReactSelectInterface } from "../Select";
import { useAppSelector, useAppDispatch } from '../../hooks';
import { createTrial, getSensoryTrialForEdit, getTrialByFormulationId, updateTrial } from '../../slices/productKpis';
import { closeDialog } from '../../slices';

export const SensoryForm = (props: { loading: boolean, formulationId: number }) => {
    const { loading, formulationId } = props;
    const dispatch = useAppDispatch();
    const productTeamMembers = useAppSelector((state) => state.productTeamMembers.data);
    const productFormulationTrialData = useAppSelector((state) => state.productKpis.productSensoryTrial);
    const productSensoryEvaluations = useAppSelector((state) => state.productKpis.sensoryKPIData);
    const productTeamMembersOptions = GetCategoryOption(productTeamMembers as any);

    const defaultValue = {
        userId: 0,
        userName: '',
        userIdError: '',
        userNameError: false,
        kpiValue: '',
        sensoryKPI: 0,
        kpiValueError: '',
        sensoryKPIError: '',
        id: 0
    }
    const [state, setState] = useState(defaultValue);
    const [isLoading, setIsLoading] = useState(false);
    const [kpiError,setKpiError]= useState('')

    useEffect(() => {
        if (productFormulationTrialData) {
      
            const { user_product_sensory_evaluation_kpi_id, sensory_evaluation_kpi_value, sensory_evaluation_kpi_user_id, sensory_evaluation_kpi_user_name, id } = productFormulationTrialData;
        
        
            setState({
                sensoryKPI: user_product_sensory_evaluation_kpi_id,
                kpiValue: sensory_evaluation_kpi_value,
                userId: sensory_evaluation_kpi_user_id,
                userName: sensory_evaluation_kpi_user_name,
                sensoryKPIError: '',
                kpiValueError: '',
                userIdError: '',
                userNameError: false,
                id
            })
        } else {
            setState(defaultValue)
        }
    }, [productFormulationTrialData])
    useEffect(() => {
        return () => {
            dispatch(getSensoryTrialForEdit(null));
        }
    }, [])

    const resetErrorMessage = (
        e: React.ChangeEvent<
            HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
        >
    ) => {
        const { name } = e.target;
        setState((prevState) => ({ ...prevState, [`${name}Error`]: '' }));
    };

    const resetSelectError = (name: string) => {
        setState((prevState) => ({ ...prevState, [`${name}Error`]: `` }));
    };

    const handleSelectProp = (e: ReactSelectInterface) => {
        const { name, value } = e.target;
        setState({
            ...state,
            [name]: value
        })
 
        if( name === 'kpiValue'  )
         {
            validate({
                ...state,
                [name]: value
            })
         }
    
        };



    const validate = (stateClone = null, kpis = null) => {
        let error = false;
        const clonedState: any = stateClone || state;
        setState((prevState) => ({
            ...prevState,
            userIdError: '',
            userNameError: false,
        }));
         
        // if (!clonedState.userId && clonedState.userName === '') {
        //     setState((prevState) => ({
        //         ...prevState,
        //         userIdError: 'trial_user_id.required',
        //         userNameError: true
        //     }));
        //     error = true;
        // }
         
        // loop
        let cloned = kpis ? [...kpis] : [...sensoryKPI];

        if(productFormulationTrialData)
        {
            if(!state.kpiValue)
            {
                setKpiError('Please Select Kpi Value')
                error = true
            }else{
                setKpiError('')
            }
          
        }else{
            cloned.forEach((val, index) => {
                if (!val.sensoryKPI) {
                    val.kpiError = 'trial_kpi_id.required';
                    error = true;
                } else {
                    val.kpiError = ''
                }
                if (!val.kpiValue) {
                    val.kpiValueError = 'trial_kpi_value.required';
                    error = true;
                } else {
                    val.kpiValueError = ''
                }
            })
        }
        setSensoryKPIs(cloned);
        return !error;
    };

    const defaultTrial = [{ kpiError: '', kpiValue: '', kpiValueError: '', sensoryKPI: 0 }]
    const [sensoryKPI, setSensoryKPIs] = useState<{ sensoryKPI: number, kpiValue: string, kpiError: string, kpiValueError: string }[]>(defaultTrial)
    const handleSubmit = async (event: React.MouseEvent<HTMLButtonElement>) => {
        event.preventDefault();
        if (validate()) {
            setIsLoading(true);       
            const { userId, userName } = state;
       
            // kpiValue, sensoryKPI, 
            const arrayData = sensoryKPI.map((val: any) => {
                return {
                    sensory_evaluation_kpi_value: val.kpiValue, user_product_sensory_evaluation_kpi_id: val.sensoryKPI, sensory_evaluation_kpi_user_id: userId ? userId : null, sensory_evaluation_kpi_user_name: userName, user_product_formulation_id: formulationId
                }
            })   
            if (!productFormulationTrialData) {
                          
                await (dispatch(createTrial({ formulationTrials: arrayData }, async (status, kpiResponse) => {
                 
                    await dispatch(getTrialByFormulationId(formulationId))
                    setState(defaultValue)
                    setSensoryKPIs(defaultTrial)
                    dispatch(closeDialog());
                })))
            } else {

                const { kpiValue, sensoryKPI } = state;
                const data = { sensory_evaluation_kpi_value: kpiValue, user_product_sensory_evaluation_kpi_id: sensoryKPI, sensory_evaluation_kpi_user_id: userId, sensory_evaluation_kpi_user_name: userName, user_product_formulation_id: formulationId };
                await (dispatch(updateTrial({ formulationTrials: [{ ...data, id: state.id }] }, async (status, kpiResponse) => {
                    await dispatch(getTrialByFormulationId(formulationId))
                    setState(defaultValue)
                    dispatch(closeDialog());
                })))
            }
        }
        setIsLoading(false);
    }
    const handleKPI = (name: string, index: number, value: any) => {
        const cloned: any = [...sensoryKPI];
        if (name === 'sensoryKPI') {
            cloned[index].sensoryKPI = value;
            cloned[index].kpiError = '';
        } else {
            cloned[index].kpiValue = value;
            cloned[index].kpiValueError = '';
        }

        setSensoryKPIs(cloned);
        // validate(null, cloned);

        // if( (name === 'sensoryKPI' && value )  || (name == 'kpiValue' && value))
        //  {
        //     validate({
        //         ...state,
        //         [name]: value
        //     })
        //  }
    }
    const addKPI = () => {
        const cloned = [...sensoryKPI];
        cloned.push({ kpiValue: '', sensoryKPI: 0, kpiError: '', kpiValueError: '' })
        setSensoryKPIs(cloned);
    }
    const deleteKPI = (index: number) => {
        const cloned = [...sensoryKPI];
        cloned.splice(index, 1)
        setSensoryKPIs(cloned);
    }
    return <>
        <h4 className="my-4">{productFormulationTrialData ? 'Update' : 'Create'} Formulation Trial</h4>
        <div className="row mt-4">
        <div className={`form-outline formInput col-sm-${sensoryKPI.length > 1 ? '5' : '6'}`}>
             <label className="form-label" htmlFor="form2Example1">
                                Formulation done by user
                  </label>
             <Select
               value={state.userId}
               placeholder={'Select User'}
               name="userId"
               onChange={handleSelectProp}
            //    required={true}
               disabled={loading || isLoading}
               options={productTeamMembersOptions}
               onFocus={() => resetSelectError('userId')}
               className={`single-form-select ${state.userIdError ? 'error' : ''
               }`}
              />
         <MessageAlertDiv
           message={state.userIdError}
           type={'error'}
          />
        </div>

     <div className={`form-outline formInput col-sm-${sensoryKPI.length > 1 ? '5' : '6'}`}>
         <label className="form-label" htmlFor="form2Example1">
              {'User Name'}
         </label>
        <div className="formulationName">
           <input
            type="text"
            id="userName"
            name="userName"
            placeholder={'Enter User Name'}
            disabled={loading || isLoading}
            value={state.userName}
            onChange={handleSelectProp}
            className={`form-control single-form-select ${state.userNameError ? 'error' : ''
                }`}
            />
        {/* <MessageAlertDiv message={state.userNameError} type="error" /> */}
         </div>
        </div>
      </div>
        {!productFormulationTrialData ? <>
            
            {sensoryKPI.map((val, index) => {
            return <div className="row mt-3" key={index + 1}>

                <div className={`form-outline formInput col-sm-${sensoryKPI.length > 1 ? '5' : '6'}`}>
                    {index === 0 && <label className="form-label" htmlFor="form2Example1">
                        Sensory Evaluation KPI
                        <b className="text-danger m-lg-1">*</b>
                    </label>}
                  
                    <Select
                        value={val.sensoryKPI}
                        placeholder={'Select KPI'}
                        name="sensoryKPI"
                        onChange={(e) => handleKPI('sensoryKPI', index, e.target.value)}
                        required={true}
                        disabled={loading || isLoading}
                        options={productSensoryEvaluations.map(val => { return { label: val.sensory_evaluation_kpi, value: val.sensory_evaluation_kpi_id } })}
                        // onFocus={() => resetSelectError('sensoryKPI')}
                        className={`single-form-select ${val.kpiError ? 'error' : ''
                            }`}
                    />
                    <MessageAlertDiv
                        message={val.kpiError}
                        type={'error'}
                    />
                </div>


                <div className={`form-outline formInput col-sm-${sensoryKPI.length > 1 ? '5' : '6'}`}>
                    {index === 0 && <label className="form-label" htmlFor="form2Example1">
                        KPI value
                        <b className="text-danger m-lg-1">*</b>
                    </label>}
                    <div className="formulationName">
                        <input
                            type="text"
                            id="kpiValue"
                            name="kpiValue"
                            placeholder={'Enter KPI value'}
                            disabled={loading || isLoading}
                            value={val.kpiValue}
                            onChange={(e) => handleKPI('kpiValue', index, e.target.value)}
                            className={`form-control single-form-select ${val.kpiValueError ? 'error' : ''
                                }`}
                        />
                        <MessageAlertDiv message={val.kpiValueError} type="error" />
                    </div>
                </div>
               
                {sensoryKPI.length > 1 && <div className="col-sm-2">

                              <i className="fa fa-trash hand"  style={{padding: index === 0 ? '42px 0px 0' : '13px 0'}} onClick={() => deleteKPI(index)} aria-hidden="true"></i>
                            </div>}
            </div>
        }
        
        
        )}
        <button
            className="btn-primary my-4 btn-outline"
            type="button"
            // disabled={isLoading || loading}
            onClick={addKPI}
            disabled={sensoryKPI.some(val => !val.kpiValue || !val.sensoryKPI)}
        >
            Add
        </button>
        </> : (
            <div className="row">

                <div className="form-outline mb-4 formInput col-sm-6">
                    <label className="form-label" htmlFor="form2Example1">
                        Sensory Evaluation KPI
                        <b className="text-danger m-lg-1">*</b>
                    </label>
           
                    <Select
                        value={state.sensoryKPI}
                        placeholder={'Select Sensory Evaluation KPI'}
                        name="sensoryKPI"
                        onChange={handleSelectProp}
                        required={true}
                        disabled={loading || isLoading }
                        options={productSensoryEvaluations.map(val => { return { label: val.sensory_evaluation_kpi, value: val.sensory_evaluation_kpi_id } })}
                        onFocus={() => resetSelectError('sensoryKPI')}
                        className={`single-form-select ${state.sensoryKPIError ? 'error' : ''
                            }`}
                    />
                    <MessageAlertDiv
                        message={state.sensoryKPIError}
                        type={'error'}
                    />
                </div>


                <div className="form-outline formInput col-sm-6">
                    <label className="form-label" htmlFor="form2Example1">
                        KPI value
                        <b className="text-danger m-lg-1">*</b>
                    </label>
                    <div className="formulationName">
                        <input
                            type="text"
                            id="kpiValue"
                            className='form-control'
                            name="kpiValue"
                            placeholder={'Enter KPI value'}
                            disabled={loading || isLoading}
                            value={state.kpiValue}
                            onChange={handleSelectProp}
                        />
                        <MessageAlertDiv message={state.kpiValueError} type="error" />
                        {kpiError &&  <MessageAlertDiv message={kpiError} type="error" />}
                    </div>
                </div>
            </div>
        )}
        
       
        <div className="col-sm-12 mt-2 d-flex justify-content-end w-100 align-items-center flex-wrap">
            <button
                className="btn-primary"
                type={'submit'}
                disabled={isLoading || loading}
                onClick={handleSubmit}
            >
                {productFormulationTrialData ? 'Update' : 'Submit'}
                <LoaderButtonIcon loading={loading || isLoading} />
            </button>
        </div>


    </>
};