import {API} from './api';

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
        .then((data) => {
            return data;
        })
        .catch((error) => {
            return {
                status: false,
                userDetails: null,
                message: error.message,
            };
        });
}

export const forgotPassword = async (params: ForgotPasswordParams) => {
    return API.post(`/auth/forgot-password`, params)
        .then((response) => response.data)
        .then((data) => {
            return {
                status: data.status,
                successMsg: data?.data?.message ?? data.message,
                errorMsg: "",
            };
        })
        .catch((error) => {
            return { 
                status: false,
                successMsg: "",
                errorMsg: error.message
             };
        });
};

export const verifyOtp = async (params: VerifyOtpParams) => {
    return API.post(`/auth/verify-otp`, params)
        .then((response) => response.data)
        .then((data) => {
            return {
                status: data.status,
                successMsg: data?.data?.message ?? data.message,
                errorMsg: "",
            };
        })
        .catch((error) => {
            return {
                status: false,
                successMsg: "",
                errorMsg: error.message
            };
        });
};


export const resetPassword = async (params: ResetPasswordParams) => {
    return API.post(`/auth/reset-password`, params)
        .then((response) => response.data)
        .then((data) => {
            return {
                status: data.status,
                successMsg: data?.data?.message ?? data.message,
                errorMsg: "",
            };
        })
        .catch((error) => {
            return {
                status: false,
                successMsg: "",
                errorMsg: error.message
            };
        });
};
