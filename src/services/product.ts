import {API} from './api';


export const getProductsList = () => {
    return API.post(`/products/list`)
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
