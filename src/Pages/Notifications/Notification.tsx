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

  const handleCheckbox = (id: number, status: number) => {
    const updatedSelectedIds = [...selectedIds];
    if (updatedSelectedIds.includes(id)) {
      updatedSelectedIds.splice(updatedSelectedIds.indexOf(id), 1);
    } else {
      updatedSelectedIds.push(id);
    }
    setSelectedIds(updatedSelectedIds);
  };

  const toggleSelectAll = () => {
    if (selectedIds.length === notificationList.length) {
      setSelectedIds([]);
    } else {
      const updateAllIds = notificationList.map((el: any) => el.id)
      setSelectedIds(updateAllIds);
    }
  };
  const handleMarkAsRead = async () => {
    const status = 0
    await dispatch(startAnimation());
    await dispatch(updateNotification(selectedIds, status))
    await dispatch(getNotificationList())
    setSelectedIds([]);
    await dispatch(stopAnimation())

  };
  return (
    <>
      <div className="main-section">
            <div className="container-fluid">
            <div className="inner-section comparision-sec">
              <h2>Notifications</h2>
              {/* <button className='disable_btn btn'><i className="fa-solid fa-check me-2"></i>Mark as Read</button> */}              
           
                <div className="">
                  <div className="row">
                      <div className="col-sm-12">
                          <div className="accordion" id="accordionExample">
                              <AccordionItem title={"UnreadList"}
                                          hide={false}
                                          defaultOpen={false}
                                          id={"accordion-item-1"}
                                          selectedIds={selectedIds}
                                          notificationList={notificationList}
                                    
                                          />
                                              <AccordionItemRead title={"ReadList"}
                                          hide={false}
                                          defaultOpen={false}
                                          selectedIds={selectedIds}
                                          notificationList={notificationList}
                                          id={"accordion-item-2"}
                                          />
                          </div>
                      </div>
                  </div>
            </div>

        </div>
        </div>
    </div>
    </>
  );
};


interface AccordionItemPropsInterface {
  setFunctionComponent: Function;
  title: string;
  active_function: string;
  id: string;
  hide?: boolean;
  defaultOpen?: boolean;
}
const AccordionItem = (props: AccordionItemPropsInterface) => {
  const { hide, setFunctionComponent, title,selectedIds,notificationList, active_function, id, defaultOpen } = props;
  if (hide) return null;
  return (
      <div className="accordion-item">
          <h2 className="accordion-header" id="headingOne">
              <button className={`accordion-button ${!defaultOpen ? "collapsed" : ""}`} type="button"
                      data-bs-toggle="collapse"
                      data-bs-target={`#${id}`}
                      aria-expanded="true"
                      aria-controls={id}>
                  {title} <span><img src={Images.PlusPng} alt="" className='plus' /><img src={Images.MinusPng} alt="" className='minus' /></span>
              </button>
          </h2>
          
          <div id={id} className={`accordion-collapse collapse ${defaultOpen ? "show" : ""}`}
               aria-labelledby="headingOne" data-bs-parent="#accordionExample">
              <div className="accordion-body">
                  <div className="table-responsive">
                  <div className="notify_seq">
              <div className="row">
                <div className='col-md-12'>
                  <div className='action-btns'>
                    <ul className='list-inline'>
                      <li className='list-inline-item'>
                        {
                          selectedIds?.length > 0 ?
                            <button className='btn mark_btn' ><i className="fa-solid fa-check me-2"></i>Mark as Read</button>
                            :
                            <button className='disable_btn btn' ><i className="fa-solid fa-check me-2"></i>Mark as Read</button>
                        }
                      </li>
                      <li className='list-inline-item'>
                        {
                          notificationList?.length > 0 ?
                            <button className='btn mark_btn' >{selectedIds.length === notificationList.length ? 'Unselect All' : 'Select All'}</button>
                            :
                            <button className='disable_btn btn' >Select All</button>
                        }
                      </li>
                    </ul>
                  </div>
                  <hr className='m-0'/>
                </div>
                {notificationList?.length > 0 ?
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
                                    <p className={`mt-0 ${status ? 'unread_notify' : ''}`} dangerouslySetInnerHTML={{ __html: notification_text }} ></p>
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
          </div>
      </div>
  )
}


const AccordionItemRead = (props: AccordionItemPropsInterface) => {
  const { hide, setFunctionComponent, title,selectedIds,notificationList, active_function, id, defaultOpen } = props;
  if (hide) return null;
  return (
      <div className="accordion-item">
          <h2 className="accordion-header" id="headingOne">
              <button className={`accordion-button ${!defaultOpen ? "collapsed" : ""}`} type="button"
                      data-bs-toggle="collapse"
                      data-bs-target={`#${id}`}
                      aria-expanded="true"
                      aria-controls={id}>
                  {title} <span><img src={Images.PlusPng} alt="" className='plus' /><img src={Images.MinusPng} alt="" className='minus' /></span>
              </button>
          </h2>
          
          <div id={id} className={`accordion-collapse collapse ${defaultOpen ? "show" : ""}`}
               aria-labelledby="headingOne" data-bs-parent="#accordionExample">
              <div className="accordion-body">
                  <div className="table-responsive">
                  <div className="notify_seq">
              <div className="row">
                {notificationList?.length > 0 ?
                  notificationList && notificationList.map((el) => {
                    const { id, created_at, created_by, notification_text, status, updated_at } = el
                    return (
                      <div className="col-12">
                        <div className="media notify_box py-2 border-bottom mb-2">
                          <div className="media-body">
                            <div className='d-flex justify-content-start align-items-center'>
                              <div className='notification_text'>
                                <div className="d-flex">
                                  <div className="notifyg_icon me-3">
                                    <img className='pt-1' src={Images.GreenNotification} />
                                  </div>
                                  <div className="cursor-pointer notify_text">
                                    <p className={`mt-0 ${status ? 'unread_notify' : ''}`} dangerouslySetInnerHTML={{ __html: notification_text }} ></p>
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
          </div>
      </div>
  )
}



export default Notifications;
