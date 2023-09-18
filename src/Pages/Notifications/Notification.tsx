import { useEffect, useState } from 'react';
import * as Images from '../../assets/images';
import { useAppDispatch, useAppSelector } from '../../hooks';
import { startAnimation, stopAnimation } from '../../slices';
import { getNotificationList, updateNotification } from '../../slices/notifications';



const Notifications = () => {

  const dispatch = useAppDispatch();
  const [isChecked, setIsChecked] = useState(false);
  const [selectedIds, setSelectedIds] = useState<number[]>([]);

  const { notificationList } = useAppSelector(
    (state) => state.notifications
  );
  // const handleCheckbox=async(notificationUpdateId: number,status:number)=>{
  //   setIsChecked(!isChecked);
  //     //   if(status)
  //     //   {
  //     //     const updatStatus = 0;
  //     // await dispatch(startAnimation());
  //     // await dispatch(updateNotification(notificationUpdateId,updatStatus))
  //     // await dispatch(getNotificationList())
  //     // await dispatch(stopAnimation())
  //     //   }
  // }
  const handleCheckbox = (id:number, status:number) => {
    const updatedSelectedIds = [...selectedIds];
    if (updatedSelectedIds.includes(id)) {
      updatedSelectedIds.splice(updatedSelectedIds.indexOf(id), 1);
    } else {
      updatedSelectedIds.push(id);
    }
    setSelectedIds(updatedSelectedIds);
  };
  console.log("isChecked",selectedIds)

  const toggleSelectAll = () => {
    if (selectedIds.length === notificationList.length) {
      setSelectedIds([]);
    } else {
      const updateAllIds = notificationList.map((el) => el.id)
      setSelectedIds(updateAllIds);
    }
  };
  const handleMarkAsRead = async() => {
         const  status = 0
         await dispatch(startAnimation());
      await dispatch(updateNotification(selectedIds,status))
          await dispatch(getNotificationList())
          setSelectedIds([]);
      await dispatch(stopAnimation())
   
  };
  return (
    <>
      <section className="main-section pb-0">
        <div className="container-fluid">
          <div className="inner-section notify_sec">
            <div className='d-flex justify-content-between align-items-center'>
              <h2>Notifications</h2>
              {/* <button className='disable_btn btn'><i className="fa-solid fa-check me-2"></i>Mark as Read</button> */}
              <ul className='list-inline'>
                <li className='list-inline-item'>
                  {
                    selectedIds.length>0 ?
                <button className='btn mark_btn' onClick={handleMarkAsRead} ><i className="fa-solid fa-check me-2"></i>Mark as Read</button>
                  :
                  <button className='disable_btn btn' ><i className="fa-solid fa-check me-2"></i>Mark as Read</button>
                  }
                </li>
                <li className='list-inline-item'>
                <button className='btn mark_btn' onClick={toggleSelectAll}>{selectedIds.length === notificationList.length ? 'Unselect All' : 'Select All'}</button>
                </li>
              </ul>
              </div>
            <div className="notify_seq">              
              <div className="row">
                { notificationList.length>0 ?
                  notificationList && notificationList.map((el) => {
                    const { id, created_at, created_by, notification_text, status, updated_at } = el
                    return (
                      <div className="col-12">
                        <div className="media notify_box py-2 border-bottom mb-2">
                          <div className="media-body">
                            <div className='d-flex justify-content-start align-items-center'>
                              <div className='notification_btn me-3'>
                                <input className="form-check-input customcheck" type="checkbox" 
                                     id={`checkbox-${id}`}
                                     onChange={() => handleCheckbox(id, status)}
                                     checked={selectedIds.includes(id)}
                                
                             />
                              </div>
                              <div className='notification_text'>
                                <div className="d-flex">
                                  <div className="notifyg_icon me-3">
                                    <img className='pt-1' src={Images.GreenNotification} />
                                  </div>
                                  <div className="cursor-pointer notify_text">
                                    <p className={`mt-0 ${status ? 'unread_notify' : ''}`}>{notification_text}</p>
                                    <small className="text-secondary">{new Date(created_at).toISOString().substring(0, 10)}</small>
                                  </div>
                                </div>
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>
                    )
                  }) : <div className='mx-auto text-center'>
                     No Notifications found!
                </div>

                }
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
};

export default Notifications;
