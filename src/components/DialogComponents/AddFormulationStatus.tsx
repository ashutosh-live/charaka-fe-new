import * as Images from '../../assets/images';
import { useState } from 'react';
import {
    MessageAlertDiv,
} from '../../helper';
import Select, { ReactSelectInterface } from '../Select';
import { pushAlertMessage } from '../../slices';
import { useAppDispatch } from '../../hooks';

export interface KpiData {
    id: number;
    user_product_formulation_id: number;
    user_product_kpi_lookup_id: number;
    user_product_kpi_lookup_value: string;
    observation_log: string;
    is_tested_in_external_lab: string;
    created_at: string;
    user_product_kpi_lookup_result: number;
    updated_at: string;
    updated_by: number;
    created_by: number;
    name: string;
    is_quantify: number;
  }
  
  export interface FormulationData {
    formulationId: number;
    formulationName: string;
    preparedByUserId: number;
    createAt: string;
    createdBy: number;
    conductedByUserId: number;
    preparationSteps: string;
    objective: string;
    inference: string;
    total_weight: string;
    workflowStatus: string;
    is_base_formulation: number;
    approvedByUserId: number;
    formulationResult: number | null; 
    kpi_results: number[];
    kpi_names: string[];
    additiveId: any; 
    comment: string | null; 
    log_id: number;
    additiveName: string |null; 
    extractionId: string | null; 
    additivePlantReplacementId: number;
    plantReplacementName: string;
    labSampleId: number;
    baseFormulationName: string | null; 
    groupId: string | null; 
    replacementGroupName: string | null;
    percentage: string;
    weight: string;
    measurement_type: string;
    user_product_additives_id: number;
    baseProductFormulationId: number | null; 
    additiveFoodCategoryName: string | null;
    additiveFunctionalityName: string | null; 
    labSamples: any; 
    productAdditives: string | null;
  }
  
  export interface FormulationInterface {
    formulationName: string;
    formulationId: number;
    isReplacementGroupExist: boolean;
    isReplacementExist: boolean;
    isNonReplacedAdditiveExist: boolean;
    createAt: string;
    worksFlowStatus: string;
    objective: string;
    formulationResult: number | null;
    kpi_names: string[];
    kpi_results: number[];
    replacement: string;
    comment: string | null; 
    kpiData: KpiData[];
    formulationData: FormulationData[];
    toggle: boolean;
    isBaseformulation: number;
    isBaseFormulationExist: boolean;
    createdBy: number;
    total_weight: string;
    approvedByUserId: number;
    preparedByUserId: number;
    conductedByUserId: number;
    preparationSteps: string;
    inference: string;
  }
type Props = {
    submit: (data: any) => void;
    close: () => void;
    title: string;
    checkStatusTeamLead:boolean;
    user_id:number;
    formulationCreatedBy:number;
    worksFlowStatus:string;
    formulationData:FormulationInterface
};

const AddFormulationStatus = (props: Props) => {
    const { submit, title ,formulationCreatedBy,user_id,worksFlowStatus,formulationData} = props;
   const dispatch = useAppDispatch();

    let options
      if((formulationCreatedBy == user_id) && worksFlowStatus =='Rejected')
     {
        options = [{
        label: 'Draft',
        value: 'Draft'
        }
      ]  
      }else if(worksFlowStatus == 'Approved'){
        options = [{
            label: 'Documentation Complete',
            value: 'documentation_complete'
            }
          ]  
      }else if(worksFlowStatus =='documentation_complete'){
        options = [{
            label: 'Trial Complete',
            value: 'trial_complete'
            }
          ]  
      }else{
        options = [{
          label: 'Approved',
         value: 'Approved'
       }, {
          label: 'Rejected',
          value: 'Rejected'
        }
     ]
     }

    const [state, setState] = useState({ workflow_status: "", comment: "", commentError: "" });

    const checkValidationError = () => {
        let error = false;
        if (state.comment.trim().length > 2048) {
            setState((prevState) => ({
                ...prevState,
                commentError: 'formulationComment.length',
            }));
            error = true;
        }
        return error;
    };
    const resetErrorMessage = () => {
        setState((prevState) => ({ ...prevState, commentError: '' }));
    };

    const changeEvent = (event: React.ChangeEvent<HTMLInputElement> | ReactSelectInterface) => {
        const {
            target: { name, value },
        } = event;
        setState({ ...state, [name]: value });
    };
  
    const validate = (grp:FormulationInterface) => {
        let isValid = true;
        let errorMessage = [];
      
        if (grp.preparedByUserId === null) {
          errorMessage.push("Prepared By");
          isValid = false;
        }
      
        if (grp.conductedByUserId === null) {
          errorMessage.push("Conducted By");
          isValid = false;
        }
      
        if (grp.approvedByUserId === null) {
          errorMessage.push("Approved By");
          isValid = false;
        }
      
        if (grp.preparationSteps === "") {
          errorMessage.push("Preparation Steps");
          isValid = false;
        }
        if (grp.inference === null) {
            errorMessage.push("Inference");
            isValid = false;
          }
      
        if (grp.kpiData && Array.isArray(grp.kpiData)) {
          for (const item of grp.kpiData) {
            if (
              (item.observation_log == null && item.is_quantify == 1) ||
              item.user_product_kpi_lookup_result == null ||
              item.user_product_kpi_lookup_value == null
            ) {
              errorMessage.push("Kpi Fields");
              isValid = false;
              break;
            }
          }
        } else {
          isValid = false;
        }
      
        return {isValid,errorMessage};
      };
      
      
    const handleSubmit = (
        event:
            | React.MouseEvent<HTMLButtonElement>
            | React.FormEvent<HTMLFormElement>
    ) => {
        event.preventDefault();
        if(['documentation_complete'].includes(state.workflow_status))
        {
             const {isValid,errorMessage} = validate(formulationData)
           if(isValid){
            const data = {
            "comment": state.comment,
            "workflowStatus": state.workflow_status,
        }
          submit(data)
           }
        else{
        dispatch(pushAlertMessage({
            type: 'error',
            message: `${errorMessage.join(",")} are required.`,
          }));
        }
       }else if(state.workflow_status !=='documentation_complete'){
        const data = {
            "comment": state.comment,
            "workflowStatus": state.workflow_status,
        }
        submit(data)
       }
    };
    return (
        <>
            <h4 className="d-flex align-items-center">
                <img src={Images.PlusCircleSvg} className="me-2 plus-icon " alt="" /> {title}
            </h4>
            <form className="mt-4">
                <div className="form-outline mb-4 formInput col-sm-6">
                    <label className="form-label" htmlFor="form2Example1">
                        Status
                    </label>
                    <Select
                        value={state.workflow_status || ""}
                        placeholder={'Select Status'}
                        name="workflow_status"
                        onChange={changeEvent}
                        required={true}
                        options={options}
                        className={`single-form-select`}
                    />
                </div>
                <div className="form-outline mb-4 formInput">
                    <div className="form-group Tag">
                        <textarea
                            className={`w-100 `}
                            rows={5}
                            name='comment'
                            value={state.comment}
                            placeholder='Add Comment...'
                            onChange={changeEvent}
                            onFocus={resetErrorMessage}
                            onBlur={checkValidationError}
                        />
                    </div>
                    <MessageAlertDiv
                        message={state.commentError}
                        type={'error'}
                    />
                </div>
            </form>
            <div className="d-flex flex-wrap justify-content-end mt-4 mb-3">
                <button
                    type="button"
                    className="btn btn-primary ms-2"
                    disabled={!state.workflow_status ||
                         (!state.comment && state.workflow_status=='Rejected' && !state.commentError)
                        || (!state.comment && (formulationCreatedBy == user_id) && worksFlowStatus =='Rejected' && !state.commentError)}
                    onClick={handleSubmit}
                >
                    Submit
                </button>
            </div>
        </>
    );
};

export default AddFormulationStatus;
