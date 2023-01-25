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

      <div className='px-3 py-2'>
        <div className='d-flex flex-grow-1 justify-content-between text-capitalize fw-bold'>
            <div>
              <p className='fs-6'>{data.title}</p>
            </div>
            <div>
              <p className='fs-normal bg-black text-capitalize'>{"pending"}</p>
            </div>
        </div>
        <div>
          <p className='fw-normal text-break'>{data.description}</p>
        </div>
        <div>
          <h6 className='fw-bold mb-3'>Comments</h6>
          <div>
              <div className={"d-flex flex-wrap text-muted fs-small"}>
                  <p>{"Abhishek"}</p>
                  <p className='ms-2'>{"|"}</p>
                  <p className='ms-2'>{"Tue, 21 June, 2023, 5 pm"}</p>
              </div>
              <div>
                <span>{"this is the test comment"}</span>
              </div>
          </div>
        </div>
      </div>

        {/* <div className="form-outline mb-2 formInput">
          <label className="form-label" htmlFor="test1">
            {data.title}
          </label>
          <span style={{paddingLeft:'15rem'}}>Status : True</span>
        </div>  
        <div className="form-outline mb-2 formInput">
            <label className="form-label w-100" htmlFor="form2Example1">
            {data.description}
            </label>  
        </div>     
        <div className="form-outline mb-2 formInput">
            <label className="form-label w-100" htmlFor="form2Example1">
            NaturalPic.jpg
            </label>  
        </div> 
        <div className="form-outline mb-2 formInput">
            <span>Abhishek</span>  <span>23/12/2022</span>
            <label className="form-label w-100" htmlFor="form2Example1">
             This is testing comment.
            </label>  
        </div>  */}
   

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
