
export const ProductFormulationAcitvityLogs = (productFormulationActivityLogsData) => {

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
                                {response && response?.rowList?.map(item => (
                                    <tr key={item.id}>
                                        <td>{item.id}</td>
                                        <td>{item.data.oldStatus.label}</td>
                                        <td>{item.data.newStatus.label}</td>
                                        <td>{item.data.updatedBy.label}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>
        </div>
    </>
};
