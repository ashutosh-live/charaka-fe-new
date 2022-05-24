import axios, { AxiosError, AxiosPromise, AxiosRequestConfig } from 'axios';
import {useAppSelector} from "../../hooks";
import { store } from "../../store";

export type HTTPMethod = 'get' | 'post' | 'delete' | 'put' | 'patch';

export interface JsonBody {
    // tslint:disable-next-line no-any
    [key: string]: any;
}

// const apiUrl = `http://${}:${process.env.API_PORT}/api/V1`;

const apiUrl = process.env.API_URL;

export interface Request {
    method: HTTPMethod;
    url: string;
    body?: JsonBody;
    params?: any;
}
export interface HeaderRequest {
    'Content-Type':string,
    token?: string
}

const buildRequest = (request: Request) => {
    const { body, method, url, params } = request;
    const { auth: {userDetails} } = store.getState();

    const contentType = body instanceof FormData ? 'multipart/form-data' : 'application/json; charset=utf-8';

    const headers: HeaderRequest = {
        'Content-Type': contentType
    };
    if(userDetails?.token){
        headers[`token`] = userDetails?.token;
    }

    const requestConfig: AxiosRequestConfig = {
        baseURL: apiUrl,
        data: body,
        headers,
        withCredentials: true,
        method,
        url,
        params
    };

    return requestConfig;
};

export const defaultResponse: Partial<AxiosError['response']> = {
    status: 500,
    data: {
        message: 'Server error',
    },
};

export const formatError = (responseError: AxiosError) => {
    const response = responseError.response || defaultResponse;
    const errors = response.data && response.data.message;
    return {
        code: response.status,
        message: errors,
    };
};

export const makeRequest = async (request: Request) => {
    const requestConfig = buildRequest(request);
    return new Promise((resolve, reject) => {
        const axiosRequest: AxiosPromise = axios(requestConfig);
        axiosRequest
            .then(resolve)
            .catch((error: AxiosError) => {
                reject(formatError(error));
            });
    });
};
