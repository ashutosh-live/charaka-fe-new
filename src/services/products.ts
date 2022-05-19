import { API } from './api';

export type ProductPayload = {
    offset?: number;
    limit?: number;
}
export type DeleteProductPayload = {
    id: number;
}

export const getProducts = (params: ProductPayload) => {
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

export const deleteProduct = async (params: DeleteProductPayload) => {
    return API.delete(`/product/${params.id}`)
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
