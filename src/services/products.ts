import { API } from './api';

export type ProductPayload = {
    page?: number;
    limit?: number;
    keyword?: string;
}
export type DeleteProductPayload = {
    id: number;
}

export const getProducts = ({ keyword, page, limit }: ProductPayload) => {
    const url = keyword ? `/products/list?keyword=${keyword}&page=${page}&limit=${limit}` : `/products/list?page=${page}&limit=${limit}`;
    return API.get(url)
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
    return API.delete(`/product/delete/${id}`)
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
