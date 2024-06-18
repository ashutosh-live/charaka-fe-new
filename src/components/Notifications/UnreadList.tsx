import * as Images from '../../assets/images';
import { INotificationListInterface } from '../../slices/notifications';

export interface IUnreadListProps {
    componentID: string;
    title: string;
    defaultOpen?: boolean;
    data: INotificationListInterface[];
    selectedIds: number[];
    handleCheckbox: (id: number) => void;
    toggleSelectAll: () => void;
    handleMarkAsRead: () => void;
}

const UnreadList = (props: IUnreadListProps) => {
    const { componentID, title, defaultOpen, data, selectedIds, handleCheckbox, toggleSelectAll, handleMarkAsRead } = props;
    return (
        <div className="accordion-item">
            <h2 className="accordion-header" id="headingOne">
                <button className={`accordion-button ${!defaultOpen ? "collapsed" : ""}`} type="button"
                    data-bs-toggle="collapse"
                    data-bs-target={`#${componentID}`}
                    aria-expanded="true"
                    aria-controls={componentID}>
                    {title} <span><img src={Images.PlusPng} alt="" className='plus' /><img src={Images.MinusPng} alt="" className='minus' /></span>
                </button>
            </h2>

            <div id={componentID} className={`accordion-collapse collapse ${defaultOpen ? "show" : ""}`}
                aria-labelledby="headingOne" data-bs-parent="#accordionExample">
                <div className="accordion-body">
                    <div className="table-responsive">
                        <div className="notify_seq">
                            <div className="row">
                                <div className={`${data?.length > 0 ? 'col-md-12' : 'd-none'}`}>
                                    <div className='action-btns'>
                                        <ul className='list-inline'>
                                            <li className='list-inline-item'>
                                                {
                                                    selectedIds?.length > 0 ?
                                                        <button className='btn mark_btn' onClick={handleMarkAsRead}><i className="fa-solid fa-check me-2"></i>Mark as Read</button>
                                                        :
                                                        <button className='disable_btn btn ms-2' ><i className="fa-solid fa-check me-2"></i>Mark as Read</button>
                                                }
                                            </li>
                                            <li className='list-inline-item'>
                                                {
                                                    data?.length > 0 ?
                                                        <button className='btn mark_btn' onClick={toggleSelectAll} >{selectedIds.length === data.length ? 'Unselect All' : 'Select All'}</button>
                                                        :
                                                        <button className='disable_btn btn'>Select All</button>
                                                }
                                            </li>
                                        </ul>
                                    </div>
                                    <hr className='m-0' />
                                </div>
                                {data?.length > 0 ?
                                    data && data.map((el: INotificationListInterface) => {
                                        const { id, created_at, created_by, notification_text, status, updated_at, comment } = el
                                        return (
                                            <div className="col-12">
                                                <div className="media notify_box py-2 border-bottom mb-2">
                                                    <div className="media-body">
                                                        <div className='d-flex justify-content-start align-items-center'>
                                                            <div className='notification_btn me-3'>
                                                                <input className="form-check-input customcheck" type="checkbox"
                                                                    id={`checkbox-${id}`}
                                                                    onChange={() => handleCheckbox(id)}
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
                                                                        <p> {comment} </p>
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

export default UnreadList;