
import { API } from './api';
import { ReturnData, ReturnError } from './index';


export const GetNotificationListById = async () => {
    return API.get(`/notifications/list`)
      .then((response) => response.data)
      .then(ReturnData)
      .catch(ReturnError);
  };


export const NotificationUpdate = async (notificationUpdateId:number,status:number) => {
  return API.put(`/notifications/update/${notificationUpdateId}`,{status})
    .then((response) => response.data)
    .then(ReturnData)
    .catch(ReturnError);
};

