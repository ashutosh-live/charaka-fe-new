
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

    return (
        <>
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
                                :
                                ''
                        }
                    </tbody>
                </table>
            </div>
        </>
    )
};
