import { API } from './api';
import {DeleteProductPayload, GetProductPayload, NewProductInterface, UpdateProductInterface} from "../slices";

export type ProductPayload = {
    page?: number;
    limit?: number;
    keyword?: string;
}

export const createProduct = (bodyParams: NewProductInterface) => {
    return API.post('/products/add', bodyParams).then((response) => response.data)
        .then((data) => {
            return data;
        })
        .catch((error) => {
            return {
                status: false,
                message: error.message,
            };
        });
}

export const updateProduct = ({ id, ...bodyParams }: UpdateProductInterface) => {
    return API.post('/products/list', bodyParams).then((response) => response.data)
        .then((data) => {
            return data;
        })
        .catch((error) => {
            return {
                status: false,
                message: error.message,
            };
        });
}

export const getProduct = ({id}: GetProductPayload) => {
    return API.get(`/products/list/${id}`).then((response) => response.data)
        .then((data) => {
            return data;
        })
        .catch((error) => {
            return {
                status: false,
                message: error.message,
            };
        });
}

export const getProducts = ({ keyword, page, limit }: ProductPayload) => {
    // const url = keyword ? `/products/list?keyword=${keyword}&page=${page}&limit=${limit}` : `/products/list?page=${page}&limit=${limit}`;
    return API.get('/products/list', { keyword, page, limit })
        .then((response) => response.data)
        .then((data) => {
            return data;
        })
        .catch((error) => {
            return {
                status: false,
                message: error.message,
            };
        });
}

export const getProductCategories = () => {
    return API.get(`/products/categories/list`)
        .then((response) => response.data)
        .then((data) => {
            return data;
        })
        .catch((error) => {
            return {
                status: false,
                message: error.message,
            };
        });
}

export const deleteProduct = async ({ id }: DeleteProductPayload) => {
    return API.delete(`/products/delete/${id}`)
        .then((response) => response.data)
        .then((data) => {
            return {
                status: data.status,
                successMsg: data?.data?.message ?? data.message
            };
        })
        .catch((error) => {
            return {
                status: false,
                errorMsg: error.message,
            };
        });
};
