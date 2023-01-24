import * as Images from '../../assets/images';
import { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useAppDispatch, useAppSelector } from '../../hooks';
import Select, {ReactSelectInterface} from '../Select';
import {
  decryptNumber,
} from '../../helper';
type Props = {
  ingredientName: string;
  submit: (data: any) => void;
  close: () => void;
  title: string;
  data:any;
  id:any;

};

const ViewSupportModel = (props: Props) => {
  const {id, data, submit, title, ingredientName } = props;

  const [state, setState] = useState({
      comment:'',
      comment_error: ''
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

        <div className="form-outline mb-2 formInput">
          <label className="form-label" htmlFor="test1">
            Title : {data.title}
          </label>
          <span style={{paddingLeft:'15rem'}}>Status : True</span>
        </div>  
        <div className="form-outline mb-2 formInput">
            <label className="form-label w-100" htmlFor="form2Example1">
            Description : {data.description}
            </label>  
        </div>     
        <div className="form-outline mb-2 formInput">
            <label className="form-label w-100" htmlFor="form2Example1">
            Image : NaturalPic.jpg
            </label>  
        </div> 
        <div className="form-outline mb-2 formInput">
            <span>Abhishek</span>  <span>23/12/2022</span>
            <label className="form-label w-100" htmlFor="form2Example1">
             This is testing comment.
            </label>  
        </div> 
   

      <div className="d-flex flex-wrap  mt-4 mb-3">

      <div className="form-outline ms-4 formInput">
          <input
            type="text"
            className = 'form-control'
            name = "comment"
            required = {true}
            maxLength = {50}       
            onChange={changeEvent}
            />
            {/* <MessageAlertDiv
              message={state.product_name_error}
              type={'error'}
            /> */}
        </div>  

        <button
          type="button"
          className="btn btn-primary ms-5"
          onClick={handleSubmit}
        >
          Comment
        </button>
      </div>

    </>
  );
};

export default ViewSupportModel;
