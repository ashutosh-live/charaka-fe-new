import * as Images from '../../assets/images';
import { INotificationListInterface } from '../../slices/notifications';

export interface IReadListProps {
    componentID: string;
    title: string;
    defaultOpen: boolean;
    data: INotificationListInterface[];
}

const ReadList = (props: IReadListProps) => {
    const {componentID, title, defaultOpen, data} = props;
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
                                {data?.length > 0 ?
                                    data && data.map((el: INotificationListInterface) => {
                                        const { id, created_at, created_by, notification_text, status, updated_at, comment } = el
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

export default ReadList;