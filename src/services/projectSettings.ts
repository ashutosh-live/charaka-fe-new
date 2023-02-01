import { API } from './api';
import { ReturnData, ReturnError } from './index';

interface CharakaSettingsParams {
    appName: string;
}

export const charakaSettings = async (params: CharakaSettingsParams) => {
    return API.post('/project/get-project-settings', params)
        .then((response) => response.data)
        .then(ReturnData)
        .catch(ReturnError);
};