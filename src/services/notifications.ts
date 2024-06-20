
import { API } from './api';
import { ReturnData, ReturnError } from './index';


export const GetNotificationListById = async () => {
    return API.get(`/notifications/list`)
      .then((response) => response.data)
      .then(ReturnData)
      .catch(ReturnError);
  };


export const NotificationUpdate = async (notification_ids:number[],status:number) => {
  return API.put(`/notifications/update`,{notification_ids,status})
    .then((response) => response.data)
    .then(ReturnData)
    .catch(ReturnError);
};


export const addNotification = async (notification_text:any,notificationComment:string,teamMemebersIds:number[]) => {
  return API.post(`/notifications/add`,{notification_text,notificationComment,user_id:teamMemebersIds})
    .then((response) => response.data)
    .then(ReturnData)
    .catch(ReturnError);
};