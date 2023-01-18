import * as Images from '../../assets/images';
import { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useAppDispatch, useAppSelector } from '../../hooks';
import Select from 'react-select';
import {
  decryptNumber,
} from '../../helper';
type Props = {
  ingredientName: string;
  submit: (data: any) => void;
  close: () => void;
  title: string;

};

const AddTicketModel = (props: Props) => {
  const { submit, title, ingredientName } = props;
  const [ingredientname, setIngredientname] = useState<string>(ingredientName);
const changeEvent = (event: React.ChangeEvent<HTMLInputElement>) => {
    const {
      target: { value },
    } = event;
   console.log("value",value)
  };
const productData = useAppSelector((state) => state.product.product);
const user = useAppSelector((state) => state.auth.userDetails);
const handleSubmit = (
    event:
      | React.MouseEvent<HTMLButtonElement>
      | React.FormEvent<HTMLFormElement>
  ) => {
    event.preventDefault();
  };
  
  const options = [
    { value: 'chocolate', label: 'Chocolate' },
  ]
  return (
    <>
      <h4 className="d-flex align-items-center">
        <img src={Images.PlusCircleSvg} className="me-2 plus-icon " alt="" /> {title}
      </h4>

      <form className="mt-4">
        <div className="form-outline mb-4 formInput">
          <div className="form-group Tag">
            <label className="form-label" htmlFor="form2Example1">
            Products
            </label>  
            <Select
              name="additives"
              options={options}
              onChange={()=>{}}
              value={options}
            />
         </div>   
        </div>

        <div className="form-outline mb-4 formInput">
          <label className="form-label" htmlFor="test1">
            Title
          </label>
          <input
            type="text"
            placeholder="Enter Product Label Name"
            className='form-control'
            name="product_name"
            required={true}
            maxLength={50}
            // disabled={state.loading}
            // onFocus={resetErrorMessage}
            // onBlur={checkValidation}
            // onChange={handleChange}
            // value={state.product_name}
            />
            {/* <MessageAlertDiv
              message={state.product_name_error}
              type={'error'}
            /> */}
        </div>  

        <div className="form-outline mb-4 formInput">
          <div className="form-group Tag">
          <label className="form-label w-100" htmlFor="form2Example1">
           Description
          </label>  
          <textarea className='w-100'
          onChange={()=>changeEvent(event)}
          />
        </div>
        </div>     

        <div className="form-outline mb-4 formInput">
          <div className="form-group Tag">
          <label className="form-label w-100" htmlFor="form2Example1">
           Document
          </label> 
          <input type="file"/>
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

export default AddTicketModel;
