import { API } from './api';
import {
    AddProductImagePayload,
    DeleteProductImagesPayload,
    ProductDefaultImagePayload,
    ProductIdPayload,
    UpdateProductInterface
} from "../slices";

export type ProductPayload = {
    page?: number;
    limit?: number;
    keyword?: string;
}


const ReturnData = (data) => (data);
const ReturnSuccess = (data) => ({status: data.status, message: data?.data?.message ?? data.message});
const ReturnError = (error) => ({status: false, message: error.message});

export const createProduct = (bodyParams: FormData) => {
    return API.post('/products/add', bodyParams).then((response) => response.data)
        .then(ReturnData)
        .catch(ReturnError);
}

export const updateProduct = (id: number | string | undefined, params: UpdateProductInterface) => {
    return API.put(`/products/edit/${id}`, params).then((response) => response.data)
        .then(ReturnData)
        .catch(ReturnError);
}

export const getProduct = (id: number | string | undefined) => {
    return API.get(`/products/detail/${id}`).then((response) => response.data)
        .then(ReturnData)
        .catch(ReturnError);
}

export const getProducts = ({ keyword, page, limit }: ProductPayload) => {
    return API.get('/products/list', { keyword, page, limit })
        .then((response) => response.data)
        .then(ReturnData)
        .catch(ReturnError);
}

export const getPopularProducts = ({ keyword, page, limit }: ProductPayload) => {
    return API.get('/products/popular-products/list', { keyword, page, limit })
        .then((response) => response.data)
        .then(ReturnData)
        .catch(ReturnError);
}

export const getProductCategories = () => {
    return API.get(`/products/categories/list`)
        .then((response) => response.data)
        .then(ReturnData)
        .catch(ReturnError);
}

export const deleteProduct = async ({ id }: ProductIdPayload) => {
    return API.delete(`/products/delete/${id}`)
        .then((response) => response.data)
        .then(ReturnSuccess)
        .catch(ReturnError);
};

export const deleteProductImage =  async (payload: DeleteProductImagesPayload) => {
    return API.delete(`/products/product-images`, payload)
        .then((response) => response.data)
        .then(ReturnSuccess)
        .catch(ReturnError);
};

export const addProductImages =  async ({id, imageParams}: AddProductImagePayload) => {
    return API.post(`/products/add-image/${id}`, imageParams)
        .then((response) => response.data)
        .then(ReturnSuccess)
        .catch(ReturnError);
};

export const setProductDefaultImage =  async (productId: number | string, params: ProductDefaultImagePayload) => {
    return API.put(`/products/update-default-image/${productId}`, params)
        .then((response) => response.data)
        .then(ReturnSuccess)
        .catch(ReturnError);
};

export const addSharedProduct = async (id: number | string | undefined, emailsArray: string[]) => {
    return API.post(`/products/${id}/share-product`, emailsArray)
        .then((response) => response.data)
        .then(ReturnData)
        .catch(ReturnError);
};

export const getSharedProducts = ({ keyword, page, limit }: ProductPayload) => {
    return API.get('/products/share-products/list', { keyword, page, limit })
        .then((response) => response.data)
        .then(ReturnData)
        .catch(ReturnError);
}

export const getListEmailsProductAlreadySharedWith = (id: number | string | undefined) => {
    return API.get(`/products/${id}/share-products/already-shared-list`)
        .then((response) => response.data)
        .then(ReturnData)
        .catch(ReturnError);
};

export const RevokeEmailProductAlreadySharedWith = async (productId: number | string | undefined, userId: number) => {
    return API.post(`/products/${productId}/share-products/revoke-email/${userId}`)
        .then((response) => response.data)
        .then(ReturnSuccess)
        .catch(ReturnError);
};