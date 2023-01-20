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

  const [image, setImage] = useState('')
  const [products, setProducts] = useState('');
  const [state, setState] = useState({
      title:'',
      description:'',
  });
 

const changeEvent = (event: React.ChangeEvent<HTMLInputElement>) => {
    const {
      target: { name,value },
    } = event;
   setState({
    ...state,
    [name]: value,
  });
};

  function onFileChange(e) {
    setImage(e.target.files)
  }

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
  
  const options = [
    { value: 'chocolate', label: 'Chocolate' },
    { value: 'strawberry', label: 'Strawberry' },
    { value: 'vanilla', label: 'Vanilla' },
  ];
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
              options={options}
              onChange={setProducts}
              defaultValue={products}
              value={products}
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
            onChange={()=>changeEvent(event)}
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
          onChange={()=>changeEvent(event)}
          />
        </div>
        </div>     

        <div className="form-outline mb-4 formInput">
          <div className="form-group Tag">
          <label className="form-label w-100" htmlFor="form2Example1">
           Document
          </label> 
          <input type="file" onChange={onFileChange} name='image'/>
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
