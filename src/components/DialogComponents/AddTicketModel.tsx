import * as Images from '../../assets/images';
import { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useAppDispatch, useAppSelector } from '../../hooks';
import {
  decryptNumber,
} from '../../helper';
import Select, {ReactSelectInterface} from '../Select';
type Props = {
  ingredientName: string;
  submit: (data: any) => void;
  close: () => void;
  title: string;

};

const AddTicketModel = (props: Props) => {
  const { submit, title, ingredientName } = props;
  const [state, setState] = useState({
      title : "",
      title_error : "",
      description : "",
      description_error : "",
      productId : "",
      productId_error : "",
      image : "",
      image_error : ""
  });
 



const changeEvent = (e: ReactSelectInterface) => {
  const { name, value } = e.target;
  setState((prevState) => ({
    ...prevState,
    [name]: value,
    [`${name}_error`]: '',
  }));
};


const productData = useAppSelector((state) => state.product.product);
const user = useAppSelector((state) => state.auth.userDetails);
const handleSubmit = (
    event:
      | React.MouseEvent<HTMLButtonElement>
      | React.FormEvent<HTMLFormElement>
  ) => {
    event.preventDefault();
    submit(state)
  };
  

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
            className='single-form-select'
                          value={state.productId}
                          placeholder={'Select Product'}
                          name="productId"
                          onChange={changeEvent}
                          required={true}
                          // disabled={state.loading}
                          options={[{label: "product", value: "product"}]}
                          // onFocus={() =>
                          //   resetSelectError('product_category_id')
                          // }
                          // onBlur={() =>
                          //   checkSelectValidation('product_category_id')
                          // }
                          // className={`single-form-select ${
                          //   state.product_category_id_error ? 'error' : ''
                          // }`}
           />
         </div>   
        </div>

        <div className="form-outline mb-4 formInput">
          <label className="form-label" htmlFor="test1">
            Title
          </label>
          <input
            type="text"
            className='form-control'
            name="title"
            required={true}
            maxLength={50}
            onChange={changeEvent}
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
          name="description"
          onChange={changeEvent}
          />
        </div>
        </div>     

        <div className="form-outline mb-4 formInput">
          <div className="form-group Tag">
          <label className="form-label w-100" htmlFor="form2Example1">
           Document
          </label> 
          <input type="file" onChange={changeEvent} name='image'/>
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
