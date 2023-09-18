import { useEffect, useState } from 'react';
import * as Images from '../../assets/images';
import { useAppDispatch, useAppSelector } from '../../hooks';
import { startAnimation, stopAnimation } from '../../slices';
import { getNotificationList, updateNotification } from '../../slices/notifications';



const Notifications = () => {

  const dispatch = useAppDispatch();
  const [isChecked,setIsChecked] = useState(false)

  const { notificationList } = useAppSelector(
    (state) => state.notifications
  );
  const handleCheckbox=async(notificationUpdateId: number,status:number)=>{
    setIsChecked(!isChecked);
        if(status)
        {
          const updatStatus = 0;
      await dispatch(startAnimation());
      await dispatch(updateNotification(notificationUpdateId,updatStatus))
      await dispatch(getNotificationList())
      await dispatch(stopAnimation())
        }
  }
  console.log("isChecked",isChecked)
  // useEffect(() => {
  //   async function getNotificationData() {

  //     await dispatch(startAnimation());
  //     await dispatch(getNotificationList())
  //     await dispatch(stopAnimation())

  //   }
  //   getNotificationData()
  // }, [])

  // const handleNotificationUpdate = async (notificationUpdateId: number,status:number) => {
  //   if(status)
  //       {
  //         const updatStatus = 0;
  //     await dispatch(startAnimation());
  //     await dispatch(updateNotification(notificationUpdateId,updatStatus))
  //     await dispatch(getNotificationList())
  //     await dispatch(stopAnimation())
  //       }
  // }

  return (
    <>
      <section className="main-section pb-0">
        <div className="container-fluid">
          <div className="inner-section notify_sec">
            <h2>Notifications</h2>
            <div className="notify_seq">
              <div className="row">
                { notificationList.length>0 ?
                  notificationList && notificationList.map((el) => {
                    const { id, created_at, created_by, notification_text, status, updated_at } = el
                    return (
                      <div className="col-12">
                        <div className="media notify_box py-2 border-bottom mb-2">
                          <div className="media-body">
                            <div className='d-flex justify-content-between align-items-center'>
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
                              <div className='notification_btn'>
                              <input className="form-check-input customcheck" type="checkbox" onChange={()=>handleCheckbox(id,status)} checked={isChecked} id="flexCheckDefault"/>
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
