import {API} from './api';
import {ChangePasswordParams} from "../slices";

interface LoginParams {
    email: string;
    password: string;
}

interface ForgotPasswordParams {
    email: string;
}

interface VerifyOtpParams {
    email: string;
    otp: string;
}

interface ResetPasswordParams {
    email: string;
    otp: string;
    newPassword: string;
    confirmPassword: string;
}

export const login = (params: LoginParams) => {
    return API.post(`/auth/login`, params)
        .then((response) => response.data)
        .then((data) => data)
        .catch((error) => errorData(error));
}

export const forgotPassword = async (params: ForgotPasswordParams) => {
    return API.post(`/auth/forgot-password`, params)
        .then((response) => response.data)
        .then((data) => successData(data))
        .catch((error) => errorData(error));
};

export const verifyOtp = async (params: VerifyOtpParams) => {
    return API.post(`/auth/verify-otp`, params)
        .then((response) => response.data)
        .then((data) => successData(data))
        .catch((error) => errorData(error));
};


export const resetPassword = async (params: ResetPasswordParams) => {
    return API.post(`/auth/reset-password`, params)
        .then((response) => response.data)
        .then((data) => successData(data))
        .catch((error) => errorData(error));
};

export const changePassword = async (params: ChangePasswordParams) => {
    return API.put(`/auth/change-password`, params)
        .then((response) => response.data)
        .then((data) => successData(data))
        .catch((error) => errorData(error));
};

export const updateDetail = async (params: FormData) => {
    return API.put(`/auth/update-profile`, params)
        .then((response) => response.data)
        .then((data) => data)
        .catch((error) => errorData(error));
};

const successData = (data: any) => {
    return({
        status: data.status,
        successMsg: data?.data?.message ?? data.message,
        errorMsg: "",
    });
}

const errorData = (error: any) => {
    return({status: false, successMsg: "", errorMsg: error.message });
}
