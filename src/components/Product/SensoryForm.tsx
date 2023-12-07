import React, { useEffect, useState } from 'react';
import { GetCategoryOption, LoaderButtonIcon, MessageAlertDiv } from "../../helper";
import Select, { ReactSelectInterface } from "../Select";
import ReactSelect from 'react-select';
import { useAppSelector, useAppDispatch } from '../../hooks';
import { createTrial, getSensoryTrialForEdit, getTrialByFormulationId, updateTrial } from '../../slices/productKpis';
import { closeDialog } from '../../slices';

interface findSensoryValue {
    value?: number;
    label?: number;
}
interface SelectedOption {
    value: number;
    label: string;
  }
  

export const SensoryForm = (props: { loading: boolean, formulationId: number }) => {
 
    const options = [
        { value: 1, label: 1 },
        { value: 2, label: 2},
        { value: 3, label: 3},
        { value: 4, label: 4 },
        { value: 5, label: 5 },
        { value: 6, label: 6 },
        { value: 7, label: 7 },
        { value: 8, label: 8 },
        { value: 9, label: 9},
      ];
      
    const { loading, formulationId } = props;
    const dispatch = useAppDispatch();
    const productTeamMembers = useAppSelector((state) => state.productTeamMembers.data);
    const productFormulationTrialData = useAppSelector((state) => state.productKpis.productSensoryTrial);
    const productSensoryEvaluations = useAppSelector((state) => state.productKpis.sensoryKPIData);
    const productTeamMembersOptions = GetCategoryOption(productTeamMembers as any);
    // const [rangeKpiValue,setRangeKpiValue] = useState(selectKpiValue)
    const [productValue, setProductValue] = useState([]);
    const [selectedOptions, setSelectedOptions] = useState<SelectedOption[]>([])
    const [selectedValue, setSelectedValue] = useState(null);
    const [assessmentError,setAssessmentError] = useState('')
 
    const defaultValue = {
        userId: 0,
        userName: '',
        userIdError: '',
        userNameError: false,
        kpiValue: '',
        sensoryKPI: 0,
        kpiValueError: '',
        sensoryKPIError: '',
        id: 0,
        senSoryKpiValue:''
    }
    const [assessmentDate, setAssessmentDate] = useState('');
    const [state, setState] = useState(defaultValue);
    const [isLoading, setIsLoading] = useState(false);
    const [kpiError,setKpiError]= useState('');

    useEffect(()=>{
        
        if(productSensoryEvaluations)
        {  
            const  copyArray = [...productSensoryEvaluations]
            const  data =    copyArray.map((el)=> {
                    return {...el,kpiValue:''}
                })
            
            setProductValue([...data])
        }
    },[productSensoryEvaluations])

    useEffect(() => {
        if (productFormulationTrialData) {
            const { user_product_sensory_evaluation_kpi_id,sensory_evaluation_kpi,assessment_date, sensory_evaluation_kpi_value, sensory_evaluation_kpi_user_id, sensory_evaluation_kpi_user_name, id } = productFormulationTrialData;
        
             
            setState({
                sensoryKPI: user_product_sensory_evaluation_kpi_id,
                kpiValue: sensory_evaluation_kpi_value,
                userId: sensory_evaluation_kpi_user_id,
                userName: sensory_evaluation_kpi_user_name,
                sensoryKPIError: '',
                kpiValueError: '',
                userIdError: '',
                userNameError: false,
                id,
                senSoryKpiValue:sensory_evaluation_kpi
            })
            if(assessment_date)
            {
                const assessmentDate = assessment_date.substring(0, 10)
                setAssessmentDate(assessmentDate)
            }
            if(sensory_evaluation_kpi_value)
              {
           const findSensoryValue  = options.find((option:any)=> option.value == sensory_evaluation_kpi_value)
           setSelectedValue(findSensoryValue)
             }
        } else {
            setState(defaultValue)
            setSelectedValue(null)
        }
    }, [productFormulationTrialData])
    useEffect(() => {
        return () => {
            dispatch(getSensoryTrialForEdit(null));
        }
    }, [])


 
    const handleChange = (selectedOption:SelectedOption, index:number) => {
        let updatedOptions = [...selectedOptions];
        updatedOptions[index] = selectedOption;
        setSelectedOptions(updatedOptions);
        let updatedProductSensoryEvaluations:any = [...productValue];

        let updatedItem = updatedOptions.map((data, index) => {
             return { ...updatedProductSensoryEvaluations[index], kpiValue: data.value };

        })
        
        
        updatedProductSensoryEvaluations[index] = updatedItem[index];
       
        setProductValue([...updatedProductSensoryEvaluations]);
        
      };

   
    
   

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

   
        const handleSelectChange = (selectedOption:any) => {
            setSelectedValue(selectedOption);
          };
        

    const validate = (stateClone = null, kpis = null) => {
        let error = false;
        const clonedState: any = stateClone || state;
        setState((prevState) => ({
            ...prevState,
            userIdError: '',
            userNameError: false,
        }));
        
        if (!clonedState.userId && clonedState.userName === '') {
            setState((prevState) => ({
                ...prevState,
                userIdError: 'trial_user_id.required',
                userNameError: true
            }));
            error = true;
        }

        if(assessmentDate === '')
        {
            setAssessmentError('Please Select Assessment Date')
            error = true
        }
        
         let cloned = [...productValue];
         if(!productFormulationTrialData)
           {
            cloned.forEach((el,index)=>{
                if(!el.kpiValue)
                {
                    el.kpiValueError = 'trial_kpi_value.required'; 
                    error = true
                }else{
                    el.kpiValueError=''
                }
    
              })
           }
        
       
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
            // const arrayData = sensoryKPI.map((val: any) => {
            //     return {
            //         sensory_evaluation_kpi_value: val.kpiValue, user_product_sensory_evaluation_kpi_id: val.sensoryKPI, sensory_evaluation_kpi_user_id: userId ? userId : null, sensory_evaluation_kpi_user_name: userName, user_product_formulation_id: formulationId
            //     }
            // }) 
            const arrayData = productValue.map((val: any) => {
                return {
                    assessment_date:assessmentDate, sensory_evaluation_kpi_value: val.kpiValue, user_product_sensory_evaluation_kpi_id: val.sensory_evaluation_kpi_id, 
                    sensory_evaluation_kpi_user_id: userId ? userId : null, sensory_evaluation_kpi_user_name: userName, user_product_formulation_id: formulationId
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
                const data = { sensory_evaluation_kpi_value: selectedValue.value , assessment_date:assessmentDate, user_product_sensory_evaluation_kpi_id: sensoryKPI, sensory_evaluation_kpi_user_id: userId, sensory_evaluation_kpi_user_name: userName, user_product_formulation_id: formulationId };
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
 
    const handleDateChangeValue = (event) => {
        const { name, value } = event.target;
    setAssessmentDate(value)
    if(value)
    {
        setAssessmentError('')
    }
      };
    return <>
        <h4 className="my-4">{productFormulationTrialData ? 'Update' : 'Create'} Sensory Evaluation Trial</h4>
        <div className="row mt-4">
        <div className={`form-outline formInput col-sm-${sensoryKPI.length > 1 ? '5' : '6'}`}>
             <label className="form-label" htmlFor="form2Example1">
                                Evaluated by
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
              {'Username (external only)'}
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
     
    
      <div className='form-outline formInput col-sm-6 my-2'>
        
      <label className="form-label" htmlFor="form2Example1">
              {'Assessment Date'}
         </label>
         <div className='date-picker-trail'>
          <input type='date' name="assessmentDate" value={assessmentDate} onChange={handleDateChangeValue}
           ></input>
          
       </div>
       <MessageAlertDiv
           message={assessmentError}
           type={'error'}
          />
        </div>
        
         {!productFormulationTrialData  ? <>
         
         
         <div >
              <div className='row my-2'>
              <div className='col-sm-6'>
         <label className="form-label" htmlFor="form2Example1">
                        Sensory Evaluation KPI
                        <b className="text-danger m-lg-1">*</b>
                    </label>
                    </div>
                    <div className='col-sm-6'>
                    <label className="form-label" htmlFor="form2Example1">
                        KPI value
                        <b className="text-danger m-lg-1">*</b>
                    </label>
                    </div>
                    </div>
            {
            productValue.map((el,index)=>{
                return <div className='row my-2'>
                    <div className='col-sm-6'>
                  {/* <label className="form-label" htmlFor="form2Example1">
                        Sensory Evaluation KPI
                        <b className="text-danger m-lg-1">*</b>
                    </label> */}
                  
                       <input
            type="text"
            id="sensoryValue"
            name="sensoryValue"
            placeholder={'selected KPI'}
            disabled
            value={el.sensory_evaluation_kpi}
            // onChange={(event) => handleInputChange(event, index)}
            // className={`form-control single-form-select ${state.userNameError ? 'error' : ''
            //     }`}
                className={`form-control single-form-select`}
            /> 
            </div>
            <div className='col-sm-6'>
                 {/* <label className="form-label" htmlFor="form2Example1">
                        KPI value
                        <b className="text-danger m-lg-1">*</b>
                    </label> */}
            <ReactSelect
              isMulti={false}
              options={options}
              value={selectedOptions[index] || null}
              onChange={(selectedOption) => handleChange(selectedOption, index)}
              className={`single-form-select ${el.kpiValueError ? 'error' : ''}`}
            />
     
          
                </div>
                </div>
            })
          }
         </div>
         
           </>:<>
           
           <div className="row">
              <div className="form-outline mb-4 formInput col-sm-6">
                 <label className="form-label" htmlFor="form2Example1">
                        Sensory Evaluation KPI
                   <b className="text-danger m-lg-1">*</b>
                    </label>
                    <input
                      type="text"
                      id="sensoryValue"
                       name="sensoryValue"
                      placeholder={'selected KPI'}
                       disabled
                     value={state.senSoryKpiValue}
                       // onChange={(event) => handleInputChange(event, index)}
                      className={`form-control single-form-select ${state.userNameError ? 'error' : ''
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
                        <ReactSelect
                         isMulti={false}
                         options={options}
                         value={selectedValue}
                         onChange={handleSelectChange}
                         className={`single-form-select `}
                          />
                        <MessageAlertDiv message={state.kpiValueError} type="error" />
                        {kpiError &&  <MessageAlertDiv message={kpiError} type="error" />}
                    </div>
                </div>
            </div>
           
           </>}
         
       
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