import React, {useEffect, useState} from 'react';
import { Link, useNavigate } from 'react-router-dom';
import Alert from '@mui/material/Alert';
import {verifyOtp, AUTH_STATUS, setDefaultState, authError, forgotPassword} from '../slices/auth';
import { useAppDispatch, useAppSelector } from '../hooks';
import { convertError } from "../utils/convertError";
import {useCookies} from "react-cookie";
import {pushAlertMessage} from "../slices/alerts";

interface IObjectKeys {
  [key: string]: any;
}

interface VerifyOtpStateType extends IObjectKeys {
  otp: string;
  otpError: string;
  verifyLoader: boolean;
}

const VerifyOtp = () => {
  const authStatus = useAppSelector((state) => state.auth.status);
  const errorMsg = useAppSelector((state) => state.auth.errorMsg);
  const successMsg = useAppSelector((state) => state.auth.successMsg);
  const [cookies, setCookie] = useCookies(['email_address', 'email_otp']);
  const navigate = useNavigate();

  const dispatch = useAppDispatch();

  useEffect(() => {
    // Update the document title using the browser API
    dispatch(setDefaultState());
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const [state, setState] = useState<VerifyOtpStateType>({otp: "", otpError: "", verifyLoader: false})

  const handleChange = (e :React.ChangeEvent<HTMLInputElement>) => {
    const {name, value} = e.target;
    setState(prevState => ({...prevState, [name]: value}))
  }

  const {otp, otpError, verifyLoader} = state;

  const checkValidation = (e: React.FocusEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    if(value.length === 0) {
      setState(prevState => ({...prevState, [`${name}Error`]: convertError(`${name}.required`)}));
    }
  }

  const resetErrorMessage = (e: React.FocusEvent<HTMLInputElement>) => {
    const { name } = e.target;
    setState(prevState => ({...prevState, [`${name}Error`]: ""}))
  }

  const validate = () =>{
    let error = false;
    if(otp.length === 0) {
      setState(prevState => ({...prevState, otpError: convertError('otp.required')}));
    }
    return !error;
  }

  const handleSubmit = (event: React.MouseEvent<HTMLButtonElement>) => {
    event.preventDefault();
    const email = cookies.email_address;
    if(!email) {
      dispatch(pushAlertMessage({type: 'error', message: "otp.expired"}));
      navigate('/forgotPassword', {replace: true});
    } else if(validate()) {
      const email = cookies.email_address;
      setState((prevState => ({...prevState, verifyLoader: true})));
      dispatch(verifyOtp(email, otp, ()=>{
        setCookie('email_otp', otp, { maxAge: 1200 });
        navigate('/resetPassword', {replace: true});
      }));
    }
  }

  const handleResendOtp = (event: React.MouseEvent<HTMLButtonElement>) => {
    event.preventDefault();
    const email = cookies.email_address;
    if(!email) {
      navigate('/forgotPassword', {replace: true});
    } else {
      setState((prevState => ({...prevState, verifyLoader: false})));
      dispatch(forgotPassword(email, ()=>{
        setCookie('email_otp', otp, { maxAge: 1200 });
      }));
    }
  }

  const loading = authStatus === AUTH_STATUS.INPROGRESS;
  return (
      <>
        <div className="form-section">
          <div className="back-btn mb-4">
            <Link to={'/forgotPassword'} className={`d-flex align-content-center ${loading ? "disabled" : ""}`}>
              <img src="images/back.svg" className="me-2" alt=""/> Back
            </Link>
          </div>
          <h2>Verify OTP</h2>
          {errorMsg !== '' && <Alert severity="error">{errorMsg}!</Alert>}
          {successMsg !== '' && <Alert severity="success">{successMsg}!</Alert>}
          <form>
            <div className="form-outline mb-4">
              <label className="form-label" htmlFor="form2Example1">
                Otp
              </label>
              <input type="text"
                     className={`form-control ${otpError ? "error" : ""}`}
                     name="otp"
                     placeholder="Enter Otp"
                     value={otp}
                     onFocus={resetErrorMessage}
                     onBlur={checkValidation}
                     onChange={handleChange}
                     disabled={loading}/>
              {otpError && <p className="mt-1 ms-3 text-danger">{otpError}</p>}
            </div>
            <button className="btn btn-primary btn-block mt-1 mb-2"
                    onClick={handleSubmit}
                    disabled={loading}>
              Verify
              <i className="fa fa-refresh fa-spin"
                 style={{opacity: loading && verifyLoader ? 10 : 0}}/>
            </button>
            <button className="btn btn-primary btn-block mt-1 mb-2"
                    onClick={handleResendOtp}
                    disabled={loading}>
              Resend
              <i className="fa fa-refresh fa-spin"
                 style={{opacity: loading && !verifyLoader ? 10 : 0}}/>
            </button>
          </form>
        </div>
      </>
  );
};

export default VerifyOtp;
