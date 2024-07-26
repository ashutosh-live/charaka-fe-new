import { useEffect, useState } from "react";
import { convertError, validateEmail } from "../../utils";
import { Camelize, MessageAlertDiv } from "../../helper";
import { useNavigate, useParams } from "react-router-dom";
import { useAppDispatch, useAppSelector } from "../../hooks";
import { SaveFormulationLogDualTraingleTest, getDualFormulationLogTestById, getFormulationLogFormData, pushAlertMessage } from "../../slices";
import { SensoryTable } from "../../components/Product/SensoryTable";
import { getSensoryEvaluationKPIByProductId } from "../../slices/productKpis";
import ReactSelect from "react-select";
import { sensoryKpiOptions } from "../../helper/Constants";
import { format } from "date-fns";

interface ISensoryKpiValue {
  formulation_id: number;
  kpiValues: {
    sensory_evaluation_kpi_id: number;
    sensory_evaluation_kpi_value: number | null;
    errorMessage: string;
  }[];
}

interface IFormDataState {
  userName: string;
  email: string;
  selectedSample: number | null;
  observation: string;
  comment: string;
  sensoryKpiValue: ISensoryKpiValue[];
  userNameError: string;
  emailError: string;
  selectedSampleError: string;
  observationError: string;
  commentError: string;
  sampleError: string;
  feedback_type:string;
}

const AddFormulationLogTest = () => {

  const navigate = useNavigate();
  const dispatch = useAppDispatch();
  const params = useParams();
  const currentDateTime = new Date();
  const getTestId = +(params.test_id || 0);
  const formualtionId = +(params.formulationId || 0);
  const windowHistory = window.history;
  const [formData, setFormData] = useState<IFormDataState>({
    userName: '',
    email: '',
    selectedSample: null,
    observation: '',
    comment: '',
    sensoryKpiValue: [],
    userNameError: '',
    emailError: '',
    selectedSampleError: '',
    observationError: '',
    commentError: '',
    sampleError: '',
    feedback_type:''
  });

  const formulationTestData = useAppSelector(
    (state) => state.searchReplacement.formulationTestData
  );

  const formInputList = useAppSelector(
    (state) => state.searchReplacement.formulationTestInputList
  );

  const sensoryEvaluationData = useAppSelector((state) => state.productKpis.sensoryKPIData);

  useEffect(()=> {
    async function fetchSensoryData() {
    if(formulationTestData?.type === "Hedonic" && sensoryEvaluationData.length === 0){
        await dispatch(getSensoryEvaluationKPIByProductId(formulationTestData?.primaryProductFormulation?.product_id));
      }
    }
    fetchSensoryData()
  }, [formulationTestData?.type, sensoryEvaluationData, formulationTestData?.primaryProductFormulation?.product_id])

  useEffect(() => {
    async function setTestData() {
      await (dispatch(getDualFormulationLogTestById(formualtionId, getTestId)))
      await (dispatch(getFormulationLogFormData(formualtionId, getTestId)))

    }
    setTestData()
  }, [])

  // useEffect(() => {
  //   async function setTestFormData() {
  //     if (formInputList) {
  //       setFormData((prevState) => ({
  //         ...prevState,
  //         user_name: formInputList.user_name || '',
  //         email: formInputList.user_email || '',
  //         selectedSample: formInputList.selected_formulation_id !== undefined
  //           ? formInputList.selected_formulation_id
  //           : null,
  //         observation: formInputList.observation || '',
  //         comment: formInputList.comment || '',
  //         nameError: '',
  //         emailError: '',
  //         selectedSampleError: '',
  //         observationError: '',
  //         commentError: '',
  //         sampleError: ''
  //       }));
  //     }
  //   }
  //   setTestFormData();
  // }, [formInputList]);

  const handleInputChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = event.target;
    setFormData({
      ...formData,
      [name]: value
    })
  }
  const handleRadioChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({
      ...formData,
      selectedSample: +event.target.value || null
    })
    if (event.target.value) {
      setFormData(prevState => ({ ...prevState, sampleError: "" }));
    }
  }


  const handleCommentChange = (event: React.ChangeEvent<HTMLTextAreaElement>) => {
    setFormData({
      ...formData,
      comment: event.target.value,
    });
  };

  // Utility function to check the multiplication result condition
  const isValidLength = () => {
    const totalFormulations = formulationTestData?.allFormulations?.length || 0;
    const totalSensoryEvaluations = formulationTestData?.allSensoryEvaluations?.length || 0;
  
    const totalSensoryKpiValues = formData.sensoryKpiValue?.length > 0
      ? formData.sensoryKpiValue.reduce((acc, val) => {
          if (val?.kpiValues) {
            const filteredKpiValues = val.kpiValues.filter(
              (kpi) => kpi?.sensory_evaluation_kpi_value && kpi?.sensory_evaluation_kpi_value >= 1 && kpi?.sensory_evaluation_kpi_value <= 9
            );
            acc += filteredKpiValues.length;
          }
          return acc;
        }, 0)
      : 0;
  
    return totalFormulations * totalSensoryEvaluations === totalSensoryKpiValues;
  };
  const handleFeedbackTypeChange = (value: string) => {
    setFormData({
      ...formData,
      feedback_type: value,
    });
  };

  const validate = () => {
    let error = false;
    if (formData.email.length === 0) {
      setFormData(prevState => ({ ...prevState, emailError: convertError('email.required') }));
      error = true;
    } else if (!validateEmail(formData.email)) {
      setFormData(prevState => ({ ...prevState, emailError: convertError('email.invalid') }));
      error = true;
    }
    if (formData.userName.length === 0) {
      setFormData(prevState => ({ ...prevState, userNameError: "Name is required." }));
      error = true;
    }
    if(formulationTestData?.type === "Hedonic"){
      if(!isValidLength()){
        dispatch(
          pushAlertMessage({
            type: 'error',
            message:
              'Please fill the complete sample table.'
          })
        );
        error = true;
      }
    }else{
      if (formData.observation.length === 0) {
        setFormData(prevState => ({ ...prevState, observationError: "Observation is required." }));
        error = true;
      }
      if (!formData.selectedSample) {
        setFormData(prevState => ({ ...prevState, sampleError: "Sample is required." }));
      }

    }
    // if (formData.comment.length === 0) {
    //   setFormData(prevState => ({ ...prevState, commentError: "Comment is required." }));
    //   error = true;
    // }
    return !error;
  }

  const checkValidation = (e: React.FocusEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    if (value.length === 0) {
      setFormData(prevState => ({ ...prevState, [`${name}Error`]: convertError(`${name}.required`) }));
    } else if (name === "email" && !validateEmail(value)) {
      setFormData(prevState => ({ ...prevState, [`${name}Error`]: convertError(`${name}.invalid`) }))
    }
  }

  const resetErrorMessage = (e: React.FocusEvent<HTMLInputElement>) => {
    const { name } = e.target;
    setFormData(prevState => ({ ...prevState, [`${name}Error`]: "" }))
  }

  const handleSubmit = async (event: any) => {
    event.preventDefault();
    if (validate()) {
      const { comment, email, userName, observation, selectedSample, sensoryKpiValue,feedback_type } = formData;
  
      const dispatchPayload: any = {
        comment,
        user_email: email,
        user_name: userName,
        observation,
        selectedSample,
        feedback_type
      };
  
      if (formulationTestData?.type === "Hedonic") {
        let sensoryArray = sensoryKpiValue.flatMap(data => {
          return data.kpiValues.map(val => {
            return {
              assessment_date: format(currentDateTime, 'yyyy-MM-dd HH:mm:ss'), 
              sensory_evaluation_kpi_value: val.sensory_evaluation_kpi_value, 
              user_product_sensory_evaluation_kpi_id: val.sensory_evaluation_kpi_id, 
              sensory_evaluation_kpi_user_id: null,
              sensory_evaluation_kpi_user_name: userName,
              user_product_formulation_id: data.formulation_id
            }
          })
        })
        dispatchPayload["sensoryKpiValue"] = sensoryArray;
      }
      await dispatch(SaveFormulationLogDualTraingleTest(getTestId, formualtionId, dispatchPayload, async (response: any) => {
        if(response.status) {
          await dispatch(getFormulationLogFormData(formualtionId, getTestId));
          navigate(-1, { replace: true });
        }
      }));
    }
  };

  const handleSelectChange = (selectedOption: any, formulationId: number, sensory_evaluation_kpi_id: number) => {
  
    const updatedSensoryKpiValues = [...formData.sensoryKpiValue];
    const formulationIndex = updatedSensoryKpiValues.findIndex(item => item?.formulation_id === formulationId);
  
    if (formulationIndex !== -1) {
      const kpiIndex = updatedSensoryKpiValues[formulationIndex]?.kpiValues.findIndex(item => item?.sensory_evaluation_kpi_id === sensory_evaluation_kpi_id);
  
      if (kpiIndex !== -1) {
        updatedSensoryKpiValues[formulationIndex].kpiValues[kpiIndex].sensory_evaluation_kpi_value = selectedOption.value;
        updateErrorMessage(formulationId, sensory_evaluation_kpi_id, ''); // Clear error message
      } else {
        updatedSensoryKpiValues[formulationIndex].kpiValues.push({
          sensory_evaluation_kpi_id,
          sensory_evaluation_kpi_value: selectedOption.value,
          errorMessage: ""
        });
      }
    } else {
      updatedSensoryKpiValues.push({
        formulation_id: formulationId,
        kpiValues: [{
          sensory_evaluation_kpi_id,
          sensory_evaluation_kpi_value: selectedOption.value,
          errorMessage: ""
        }],
      });
    }
  
    setFormData({
      ...formData,
      sensoryKpiValue: updatedSensoryKpiValues,
    });
  };

  const handleSelectFocus = (selectedOption: any, formulationId: number, sensory_evaluation_kpi_id: number) => {
    updateErrorMessage(formulationId, sensory_evaluation_kpi_id, ''); // Clear error message if a value is selected
  };
  
  const handleSelectBlur = (selectedOption: any, formulationId: number, sensory_evaluation_kpi_id: number) => {
    const updatedSensoryKpiValues = [...formData.sensoryKpiValue];
    const formulationIndex = updatedSensoryKpiValues.findIndex(item => item?.formulation_id === formulationId);
    const errorMessage = "Please select";
    if (formulationIndex !== -1) {
      const kpiIndex = updatedSensoryKpiValues[formulationIndex]?.kpiValues.findIndex(item => item?.sensory_evaluation_kpi_id === sensory_evaluation_kpi_id);
      if (kpiIndex !== -1 && updatedSensoryKpiValues[formulationIndex].kpiValues[kpiIndex].sensory_evaluation_kpi_value) {
        updateErrorMessage(formulationId, sensory_evaluation_kpi_id, ''); // Clear error message if a value is selected
      } else {
        updateErrorMessage(formulationId, sensory_evaluation_kpi_id, errorMessage);
      }
    } else {
      updateErrorMessage(formulationId, sensory_evaluation_kpi_id, errorMessage);

    }
  };
  
  const updateErrorMessage = (formulationId: number, sensory_evaluation_kpi_id: number, errorMessage: string) => {
    const updatedSensoryKpiValues = [...formData.sensoryKpiValue];
    const formulationIndex = updatedSensoryKpiValues.findIndex(item => item?.formulation_id === formulationId);
  
    if (formulationIndex !== -1) {
      const kpiIndex = updatedSensoryKpiValues[formulationIndex]?.kpiValues.findIndex(item => item?.sensory_evaluation_kpi_id === sensory_evaluation_kpi_id);
  
      if (kpiIndex !== -1) {
        updatedSensoryKpiValues[formulationIndex].kpiValues[kpiIndex].errorMessage = errorMessage;
      } else {
        updatedSensoryKpiValues[formulationIndex].kpiValues.push({
          sensory_evaluation_kpi_id,
          sensory_evaluation_kpi_value: null,
          errorMessage
        });
      }
    } else {
      updatedSensoryKpiValues.push({
        formulation_id: formulationId,
        kpiValues: [{
          sensory_evaluation_kpi_id,
          sensory_evaluation_kpi_value: null,
          errorMessage
        }],
      });
    }

    setFormData({
      ...formData,
      sensoryKpiValue: updatedSensoryKpiValues,
    });
  };

  return (
    <>
      <section className="main-section">
        <div className="container-fluid">
          <div className={`inner-section ${formulationTestData?.type === "Hedonic" ? 'inner-hedonic-test-card' : 'inner-test-card'}`}>
            <h2>{Camelize(formulationTestData?.type)} Test : {Camelize(formulationTestData?.name)}</h2>
            {
              formulationTestData?.type === 'duoTrio' ?
                <>
                  Three samples has been given for the evaluation in one set. One sample coded as 'R' is
                  your reference sample and Kindly evaluate which sample is more similar from the provided
                  other two samples, (Evaluation can be done in terms of appearance, texture, taste etc)
                </> :
                 formulationTestData?.type === 'Hedonic' ?
                 <>
                 Instructions:
                 <ol>
                   <li>Rinse your mouth with water before beginning</li>
                   <li>Taste the samples from left to right</li>
                   <li>Please rate the samples given on a scale of 1 to 9 for the corresponding attributes(The score description are given in detail below)
                        <ul>
                            <li>9- Like extremely</li>
                            <li>8- Like very much</li>
                            <li>7- Like moderately</li>
                            <li>6- Like slightly</li>
                            <li>5- Neither like nor dislike</li>
                            <li>4- Dislike slightly</li>
                            <li>3- Dislike moderately</li>
                            <li>2- Dislike very much</li>
                            <li>1- Dislike extremely</li>
                        </ul>
                   </li>
                   <li>Rinse your mouth with water between each sample</li>
                 </ol>
               </>:
                <>
                  Instructions:
                  <ul>
                    <li>1.Rinse your mouth with water before beginning</li>
                    <li> 2. Taste the samples from left to right</li>
                    <li>3. Two of these are same and one is different, identify the odd sample</li>
                    <li>4. Rinse your mouth with water between each sample</li>
                  </ul>
                </>
            }

            <div className="row mt-4">
              <div className={`form-outline formInput col-sm-12 mb-4`}>
                <label className="form-label" htmlFor="form2Example1">
                  {'Name'}
                  <b className="text-danger m-lg-1">*</b>
                </label>
                <div className="formulationName">
                  <input
                    type="text"
                    name="userName"
                    className={`form-control ${formData.userNameError ? "error" : ""}`}
                    value={formData.userName}
                    onChange={handleInputChange}
                    onFocus={resetErrorMessage}
                    onBlur={checkValidation}
                    placeholder={'Enter User Name'}
                  />
                </div>
                {formData.userNameError && (
                  <MessageAlertDiv message={formData.userNameError} className={`error-text`} type={'error'} />
                )}
              </div>

              <div className={`form-outline formInput col-sm-12 mb-4`}>
                <label className="form-label" htmlFor="form2Example1">
                  Email
                  <b className="text-danger m-lg-1">*</b>
                </label>
                <input type="email"
                  className={`form-control ${formData.emailError ? "error" : ""}`}
                  name="email"
                  placeholder="Enter Email Address"
                  value={formData.email}
                  onFocus={resetErrorMessage}
                  onBlur={checkValidation}
                  onChange={handleInputChange}
                />

                {
                  formData.emailError &&
                  <MessageAlertDiv
                    message={formData.emailError}
                    className={`error-text`}
                    type={'error'}
                  />
                }

              </div>
              {
                formulationTestData?.type === 'duoTrio' ?
                  <div className={`form-outline formInput col-sm-12 mb-4`}>
                    <label className="form-label" htmlFor="form2Example1">
                      {`Which sample is similar to the Sample 'R'`}
                      <b className="text-danger m-lg-1">*</b>
                    </label>
                    <div className="formulationName d-flex">
                    {formulationTestData?.primaryProductFormulation && Object.keys(formulationTestData?.primaryProductFormulation).length >0  ? [formulationTestData?.primaryProductFormulation].map((val, index) => {
                        return (
                          <div className="form-check me-3" key={index}>
                            <input className="form-check-input" type="radio" name="flexRadioDefault" value={val.formulation_id} checked={formData.selectedSample === val.formulation_id} onChange={handleRadioChange} id="flexRadioDefault1" />
                            <label className="form-check-label">
                              P 
                            </label>
                          </div>
                        )
                      }) : ''}
                      {formulationTestData?.allFormulations && formulationTestData?.allFormulations.length > 0 ? formulationTestData?.allFormulations.map((val, index) => (
                        val.formulation_id !== formulationTestData.primaryProductFormulation.formulation_id ?(
                          <div className="form-check me-3" key={index}>
                            {index == 1 ? null : (
                            <>
                            <input className="form-check-input" type="radio" name="flexRadioDefault" value={val.formulation_id} checked={formData.selectedSample === val.formulation_id} onChange={handleRadioChange} id="flexRadioDefault1" />
                            <label className="form-check-label">
                              {String.fromCharCode(81 + index)}
                            </label>
                            </>)}
                          </div>
                        ) :''
                      )) : 'No Formulations'}
                    </div>
                    {
                      formData.sampleError &&
                      <MessageAlertDiv
                        message={formData.sampleError}
                        className={`error-text`}
                        type={'error'}
                      />
                    }
                  </div> :
                  formulationTestData?.type === 'Triangle' ?
                    <div className={`form-outline formInput col-sm-12 mb-4`}>
                      <label className="form-label" htmlFor="form2Example1">
                        {`Which is the odd Sample?`}
                        <b className="text-danger m-lg-1">*</b>
                      </label>
                      <div className="formulationName d-flex">
                      {formulationTestData?.primaryProductFormulation && Object.keys(formulationTestData?.primaryProductFormulation).length >0  ? [formulationTestData?.primaryProductFormulation].map((val, index) => {
                        return (
                          <div className="form-check me-3" key={index}>
                            <input className="form-check-input" type="radio" name="flexRadioDefault" value={val.formulation_id} checked={formData.selectedSample === val.formulation_id} onChange={handleRadioChange} id="flexRadioDefault1" />
                            <label className="form-check-label">
                              P
                            </label>
                          </div>
                        )
                      }) : ''}
                        {formulationTestData?.allFormulations && formulationTestData?.allFormulations.length > 0 ? formulationTestData?.allFormulations?.map((val, index) => {
                          return (
                            <div className="form-check me-3" key={index}>
                              <input className="form-check-input" type="radio" name="flexRadioDefault" value={val.formulation_id} checked={formData.selectedSample === val.formulation_id} onChange={handleRadioChange} id="flexRadioDefault1" />
                              <label className="form-check-label">
                              {String.fromCharCode(81 + index)}
                              </label>
                            </div>
                          )
                        }) : 'No Formulations'}
                      </div>
                      {
                        formData.sampleError &&
                        <MessageAlertDiv
                          message={formData.sampleError}
                          className={`error-text`}
                          type={'error'}
                        />
                      }
                    </div>
                    :
                    <div className={`form-outline formInput col-sm-12`}>
                      {sensoryEvaluationData && sensoryEvaluationData.length > 0
                        ?
                        <SensoryTable component={"test"} data={sensoryEvaluationData as any}></SensoryTable>
                        :
                        <div className='mx-auto text-center'>
                          No Sensory Evaluation found!
                        </div>}
                    </div>
              }
              
              {
                formulationTestData?.type === 'duoTrio' ?
                  <div className={`form-outline formInput col-sm-12 mb-4`}>
                    <label className="form-label" htmlFor="form2Example1">
                      Why the sample is similar according to your observation<br /><span className='small'>(Can evaluate parameter like appearance ,texture,taste etc)
                        <b className="text-danger m-lg-1">*</b>
                      </span>
                    </label>
                    <div className="formulationName">
                      <input
                        type="text"
                        name="observation"
                        className={`form-control ${formData.observationError ? "error" : ""}`}
                        value={formData.observation}
                        onChange={handleInputChange}
                        onFocus={resetErrorMessage}
                        onBlur={checkValidation}
                      />
                    </div>
                    {
                      formData.observationError &&
                      <MessageAlertDiv
                        message={formData.observationError}
                        className={`error-text`}
                        type={'error'}
                      />
                    }
                  </div> :
                  formulationTestData?.type === 'Triangle' ?
                    <div className={`form-outline formInput col-sm-12 mb-4`}>
                      <label className="form-label" htmlFor="form2Example1">
                        Why is that sample odd according to you?<br /><span className='small'>(Can evaluate parameter like appearance ,texture,taste etc)
                          <b className="text-danger m-lg-1">*</b>
                        </span>
                      </label>
                      <div className="formulationName">
                        <input
                          type="text"
                          name="observation"
                          className={`form-control ${formData.observationError ? "error" : ""}`}
                          value={formData.observation}
                          onChange={handleInputChange}
                          onFocus={resetErrorMessage}
                          onBlur={checkValidation}
                        />

                      </div>

                      {
                        formData.observationError &&
                        <MessageAlertDiv
                          message={formData.observationError}
                          className={`error-text`}
                          type={'error'}
                        />
                      }
                    </div>
                    :
                    <div className={`form-outline formInput col-sm-12 my-2`}>
                      <h5>Sample Table</h5>
                      <div className="table-responsive">
                        <table className="table">
                          <thead>
                            <tr style={{ backgroundColor: '#F4F5F7' }}>
                              <th ></th>
                              {formulationTestData?.allFormulations && formulationTestData?.allFormulations.length > 0 ? formulationTestData?.allFormulations.map((formulation,index) => (
                                formulation.formulation_id === formulationTestData.primaryProductFormulation.formulation_id ?(
                                  <th style={{minWidth: "150px"}} key={formulation?.formulation_id}>A</th>
                                ):
                                <th style={{minWidth: "150px"}} key={formulation?.formulation_id}>{String.fromCharCode(66 + index)}</th>
                              )) : ''}
                            </tr>
                          </thead>
                          <tbody>
                          {formulationTestData?.allSensoryEvaluations && formulationTestData?.allSensoryEvaluations.length > 0 ? (
                            formulationTestData?.allSensoryEvaluations.map((obj, index) => {
                              return (
                                <tr key={index}>
                                  <td>{obj.sensory_evaluation_kpi_name}</td>
                                  {formulationTestData?.allFormulations && formulationTestData?.allFormulations.length > 0 ? (
                                    formulationTestData?.allFormulations.map((formulation, fIndex) => {
                                      const formulationIndex = formData?.sensoryKpiValue && formData?.sensoryKpiValue.findIndex(item => item?.formulation_id === formulation.formulation_id);
                                      const kpiValueIndex =  formulationIndex !== -1 ? formData?.sensoryKpiValue[formulationIndex].kpiValues.findIndex(item => item?.sensory_evaluation_kpi_id === obj.sensory_evaluation_kpi_id) : -1;
                                      return (
                                        <td key={fIndex}>
                                          <div className="form-outline formInput">
                                            <div className="formulationName">
                                              <ReactSelect
                                                isMulti={false}
                                                options={sensoryKpiOptions}
                                                // value={formData.sensoryKpiValue[formulation.formulation_id]}
                                                onChange={(selectedOption) => handleSelectChange(selectedOption, formulation.formulation_id, obj.sensory_evaluation_kpi_id)}
                                                className={`single-form-select ${formData?.sensoryKpiValue[formulationIndex]?.kpiValues[kpiValueIndex]?.errorMessage ? 'error' : ''}`}
                                                onFocus={(selectedOption) => handleSelectFocus(selectedOption, formulation.formulation_id, obj.sensory_evaluation_kpi_id)}
                                                onBlur={(selectedOption) => handleSelectBlur(selectedOption, formulation.formulation_id, obj.sensory_evaluation_kpi_id)}
                                                menuPosition={'fixed'}
                                                menuShouldBlockScroll={true}
                                              />
                                            </div>
                                            {
                                                formData?.sensoryKpiValue && formData?.sensoryKpiValue[formulationIndex] && formData.sensoryKpiValue[formulationIndex]?.kpiValues[kpiValueIndex]?.errorMessage &&
                                                <MessageAlertDiv
                                                  message={formData.sensoryKpiValue[formulationIndex].kpiValues[kpiValueIndex].errorMessage}
                                                  className={`error-text-sm`}
                                                  type={'error'}
                                                />
                                              }
                                          </div>
                                        </td>
                                      )
                                    }
                                    )
                                  ) : (
                                    ''
                                  )}
                                </tr>
                              );
                            })
                          ) : (
                            ''
                          )}
                          </tbody>
                        </table>
                      </div>
                    </div>
              }
              {
                formulationTestData?.type !== 'Hedonic' && 
              <div className={`form-outline formInput col-sm-12 mb-4`}>
                <label className="form-label" htmlFor="form2Example1">
                  {`Is the odd sample better or worse than the rest of the samples?`}
                </label>
                <div className="formulationName d-flex">
                  <input
                    className="form-check-input"
                    type="radio"
                    name="feedbackRadio"
                    id="feedbackRadioGood"
                    value="good"
                    checked={formData.feedback_type === 'good'}
                    onChange={() => handleFeedbackTypeChange('good')}
                    style={{ marginLeft: '2px' }}
                  />
                  <label htmlFor="feedbackRadioGood" style={{ marginLeft: '4px' }} >Better</label>

                  <input
                    className="form-check-input"
                    type="radio"
                    name="feedbackRadio"
                    id="feedbackRadioBad"
                    value="bad"
                    checked={formData.feedback_type === 'bad'}
                    onChange={() => handleFeedbackTypeChange('bad')}
                    style={{ marginLeft: '8px' }}
                  />
                  <label htmlFor="feedbackRadioBad" style={{ marginLeft: '3px' }} >Worse</label>
                </div>
              </div> 
                }
              <div className={`form-outline formInput col-sm-12`}>
                <label className="form-label" htmlFor="form2Example1">
                  Any Comment or Suggestion
                </label>
                <div className="formulationName">
                  <textarea
                    className="form-control"
                    placeholder="Please give suggestion or  comment here"
                    id="comment"
                    name="comment"
                    value={formData.comment}
                    onChange={handleCommentChange}
                  />
                </div>
              </div>
            </div>

                <div className="col-sm-12 mt-2 d-flex justify-content-end w-100 align-items-center flex-wrap">
                  <button
                    className="btn-primary"
                    onClick={handleSubmit}
                  >
                    Submit
                  </button>
                </div> 
          </div>
        </div>
      </section>
    </>
  );
};

export default AddFormulationLogTest;
