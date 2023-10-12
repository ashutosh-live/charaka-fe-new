import { useState } from 'react';
import { useAppDispatch, useAppSelector } from '../../hooks';
import { startAnimation, stopAnimation } from '../../slices';
import { getNotificationList, updateNotification } from '../../slices/notifications';
import UnreadList from '../../components/Notifications/UnreadList';
import ReadList from '../../components/Notifications/ReadList';



const Notifications = () => {

  const dispatch = useAppDispatch();
  const [selectedIds, setSelectedIds] = useState<number[]>([]);

  const { notificationList, unreadListData, readListData } = useAppSelector(
    (state) => state.notifications
  );

  const handleCheckbox = (id: number) => {
    const updatedSelectedIds = [...selectedIds];
    if (updatedSelectedIds.includes(id)) {
      updatedSelectedIds.splice(updatedSelectedIds.indexOf(id), 1);
    } else {
      updatedSelectedIds.push(id);
    }
    setSelectedIds(updatedSelectedIds);
  };

  const toggleSelectAll = () => {
    if (selectedIds.length === unreadListData.length) {
      setSelectedIds([]);
    } else {
      const updateAllIds = unreadListData.length > 0 ? unreadListData.map((el: any) => el.id) : [];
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
      <section className="main-section">
        <div className="container-fluid">
          <div className="inner-section comparision-sec">
            <h2>Notifications</h2>
            <div className="">
              <div className="row">
                <div className="col-sm-12">
                  <div className="accordion" id="accordionExample">
                    <UnreadList
                      title={"Unread Notifications"}
                      defaultOpen={false}
                      componentID={"accordion-item-1"}
                      selectedIds={selectedIds}
                      data={unreadListData || []}
                      handleCheckbox={handleCheckbox}
                      toggleSelectAll={toggleSelectAll}
                      handleMarkAsRead={handleMarkAsRead}
                    />
                    <ReadList
                      title={"Read Notifications"}
                      defaultOpen={false}
                      data={readListData || []}
                      componentID={"accordion-item-2"}
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
};

export default Notifications;
