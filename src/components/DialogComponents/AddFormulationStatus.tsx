import * as Images from '../../assets/images';
import { useState } from 'react';
import {
    MessageAlertDiv,
} from '../../helper';
import Select, { ReactSelectInterface } from '../Select';

type Props = {
    submit: (data: any) => void;
    close: () => void;
    title: string;
    checkStatusTeamLead:boolean;
    user_id:number;
    formulationCreatedBy:number;
    worksFlowStatus:string;
};

const AddFormulationStatus = (props: Props) => {
    const { submit, title ,formulationCreatedBy,user_id,worksFlowStatus} = props;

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
    
    const handleSubmit = (
        event:
            | React.MouseEvent<HTMLButtonElement>
            | React.FormEvent<HTMLFormElement>
    ) => {
        event.preventDefault();
        const data = {
            "comment": state.comment,
            "workflowStatus": state.workflow_status,
        }
        submit(data)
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
