import * as Images from '../../assets/images';
import { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useAppDispatch, useAppSelector } from '../../hooks';
import {
  MessageAlertDiv,
  decryptNumber,
} from '../../helper';
import Select, { ReactSelectInterface } from '../Select';
type Props = {
  ingredientName: string;
  submit: (data: any) => void;
  close: () => void;
  title: string;
};

interface initialStateProps {
  feedback_key: string;
  feedback: string;
  feedbackError: string;
}

const AddFeedbackModel = (props: Props) => {
  const { submit, title, ingredientName } = props;
  const feedbackKeyOptions = [{ label: 'Enumber', value: 'e_number' }, { label: 'Functionality', value: 'functionality' }, { label: 'Ultraprocessed', value: 'ultraprocessed' }, { label: 'Animal Based', value: 'animal_based' }, { label: 'Others', value: 'others' }]
  const [state, setState] = useState<initialStateProps>({ feedback_key: "", feedback: "", feedbackError: "" });
  const [ingredientname, setIngredientname] = useState<string>(ingredientName);

  const changeEvent = (event: React.ChangeEvent<HTMLInputElement> | ReactSelectInterface) => {
    const {
      target: { name, value },
    } = event;
    setState({ ...state, [name]: value });
  };

  const resetErrorMessage = () => {
    setState((prevState) => ({ ...prevState, feedbackError: '' }));
  };

  const checkValidationError = () => {
    let error = false;
  if (state.feedback.trim().length > 120) {
      setState((prevState) => ({
        ...prevState,
        feedbackError: 'feedbackComment.length',
      }));
      error = true;
    }
    return error;
  };
  const productData = useAppSelector((state) => state.product.product);
  const user = useAppSelector((state) => state.auth.userDetails);
  const handleSubmit = (
    event:
      | React.MouseEvent<HTMLButtonElement>
      | React.FormEvent<HTMLFormElement>
  ) => {
    event.preventDefault();
    const data = {
      "feedback_key": state.feedback_key,
      "feedback": state.feedback,
      "ingredientName": ingredientname,
      "email": user?.email,
      "productId": productData?.id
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
            Reason
            {/* <b className="text-danger m-lg-1">*</b> */}
          </label>
          <Select
            value={state.feedback_key || ""}
            placeholder={'Select Reason'}
            name="feedback_key"
            onChange={changeEvent}
            required={true}
            // disabled={state.loading}
            options={feedbackKeyOptions}
            className={`single-form-select`}
          />
        </div>
        <div className="form-outline mb-4 formInput">
          <div className="form-group Tag">
            <textarea
              className={`w-100 ${state.feedbackError ? 'error' : ''}`}
              rows={5}
              name='feedback'
              value={state.feedback}
              placeholder='Add Comment...'
              onChange={changeEvent}
              onFocus={resetErrorMessage}
              onBlur={checkValidationError}
            />
            <MessageAlertDiv
              message={state.feedbackError}
              type={'error'}
            />
          </div>
        </div>
      </form>
      <div className="d-flex flex-wrap justify-content-end mt-4 mb-3">
        <button
          type="button"
          className="btn btn-primary ms-2"
          disabled={!(state.feedback && state.feedback_key && !state.feedbackError)}
          onClick={handleSubmit}
        >
          Submit
        </button>
      </div>
    </>
  );
};

export default AddFeedbackModel;
