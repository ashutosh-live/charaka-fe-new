import { API } from './api';

export type ProductPayload = {
    page?: number;
    limit?: number;
    keyword?: string;
}
export type DeleteProductPayload = {
    id: number;
}

export const getProducts = (params?: ProductPayload) => {
    return API.get(`/products/list`, params)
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

export const deleteProduct = async (params: DeleteProductPayload) => {
    return API.delete(`/product/delete/`,params)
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
