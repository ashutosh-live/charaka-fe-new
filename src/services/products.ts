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

export const createProduct = (bodyParams: FormData) => {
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

export const updateProduct = (id: number | string | undefined, params: UpdateProductInterface) => {
    return API.put(`/products/edit/${id}`, params).then((response) => response.data)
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

export const getProduct = (id: number | string | undefined) => {
    return API.get(`/products/detail/${id}`).then((response) => response.data)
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

export const deleteProduct = async ({ id }: ProductIdPayload) => {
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

export const deleteProductImage =  async (payload: DeleteProductImagesPayload) => {
    return API.delete(`/products/product-images`, payload)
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

export const addProductImages =  async ({id, imageParams}: AddProductImagePayload) => {
    return API.post(`/products/add-image/${id}`, imageParams)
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

export const setProductDefaultImage =  async (productId: number | string, params: ProductDefaultImagePayload) => {
    return API.put(`/products/update-default-image/${productId}`, params)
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

export const addSharedProduct = async (id: number | string | undefined, emailsArray: string[]) => {
    return API.post(`/products/${id}/share-product`, emailsArray)
        .then((response) => response.data)
        .then((data) => {
            return data;
        })
        .catch((error) => {
            return {
                status: false,
                errorMsg: error.message,
            };
        });
};

export const getSharedProducts = () => {
    return API.get(`/products/share-products/list`)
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

export const getListEmailsProductAlreadySharedWith = (id: number | string | undefined) => {
    return API.get(`/products/${id}/share-products/already-shared-list`)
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
};

export const RevokeEmailProductAlreadySharedWith = async (productId: number | string | undefined, userId: number) => {
    return API.post(`/products/${productId}/share-products/revoke-email/${userId}`)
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