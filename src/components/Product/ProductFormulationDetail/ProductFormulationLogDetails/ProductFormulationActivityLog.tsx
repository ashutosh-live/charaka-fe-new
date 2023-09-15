
export const ProductFormulationAcitvityLogs = (props: {
    productFormulationActivityLogsData: Array<{
        formulationId: number,
        id: number,
        newStatus: string,
        oldStatus: string,
        statusUpdatedBy: string
    }>
}) => {
    const { productFormulationActivityLogsData } = props;
    const getStatusLabel = (status: string) => {
        switch (status) {
            case 'documentation_complete':
                return 'Documentation Completed';
            case 'trial_complete':
                return 'Trial Completed';
            default:
                return status || '-';
        }
    }

    return <>
        <div className="tab-pane fade" id="v-pills-activity-logs" role="tabpanel" aria-labelledby="v-pills-activity-logs-tab" tabIndex={0}>
            <div className='w-100 mt-3'>
                <div className="additivesList">
                    <h4>Activity log</h4>
                    <div className="addTables table-responsive common-tb">
                        <table className="table withoutStrips">
                            <thead>
                                <tr>
                                    <th>Id</th>
                                    <th>Old Status</th>
                                    <th>New Status</th>
                                    <th>Updated By</th>
                                </tr>
                            </thead>

                            <tbody>
                                {
                                    productFormulationActivityLogsData?.length > 0 ?
                                    productFormulationActivityLogsData && productFormulationActivityLogsData.map(({ id, oldStatus, newStatus, statusUpdatedBy }) => (
                                        <tr key={id}>
                                            <td>#{id}</td>
                                            <td>{getStatusLabel(oldStatus)}</td>
                                            <td>{getStatusLabel(newStatus)}</td>
                                            <td>{statusUpdatedBy}</td>
                                        </tr>
                                    ))
                                    :  <div className='mx-auto text-center'>
                                    No Activity Log found!
                              </div>
                                }
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>
        </div>
    </>
};
