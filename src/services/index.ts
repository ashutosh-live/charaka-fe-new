import {useNavigate} from "react-router-dom";
import {store} from "../store";
import { logout } from '../slices';

export const authSuccessData = (data: any) => {
  return({
    status: data.status,
    successMsg: data?.data?.message ?? data.message,
    errorMsg: "",
  });
}

export const authReturnErrorData = (error: any) => {
  return({status: false, successMsg: "", errorMsg: error.message });
}

export const ReturnData = (data: any) => (data);
export const ReturnSuccess = (data: any) => ({
  status: data.status,
  message: data?.data?.message ?? data.message
});

export const ReturnError = (error: any) => {
  if(error.message === "Unauthorized Access"){
    store.dispatch(logout());
  }
  return({status: false, message: error.message});
};
