import * as Images from '../../assets/images';
import { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useAppDispatch, useAppSelector } from '../../hooks';
import {
  decryptNumber,
} from '../../helper';
type Props = {
  ingredientName: string;
  submit: (data: any) => void;
  close: () => void;
  title: string;

};

const AddFeedbackModel = (props: Props) => {
  const { submit, title, ingredientName } = props;
  const [feedback, setFeedback] = useState<string>('');
  const [ingredientname, setIngredientname] = useState<string>(ingredientName);
const changeEvent = (event: React.ChangeEvent<HTMLInputElement>) => {
    const {
      target: { value },
    } = event;
    setFeedback(value);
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
        "comment":feedback,
        "ingredientName": ingredientname,
        "email":user.email,
        "productId": productData.id
    }
       submit(data)
  };
  
  return (
    <>
      <h4 className="d-flex align-items-center">
        <img src={Images.PlusCircleSvg} className="me-2 plus-icon " alt="" /> {title}
      </h4>

      <form className="mt-4">
        <div className="form-outline mb-4 formInput">
          <div className="form-group Tag">
          <textarea className='w-100'
          onChange={changeEvent}
          />
          </div>
        </div>
      </form>
      <div className="d-flex flex-wrap justify-content-end mt-4 mb-3">
        <button
          type="button"
          className="btn btn-primary ms-2"
          onClick={handleSubmit}
        >
          Submit
        </button>
      </div>
    </>
  );
};

export default AddFeedbackModel;
