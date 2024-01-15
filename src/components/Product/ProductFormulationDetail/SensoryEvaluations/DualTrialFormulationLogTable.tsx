import { Link } from "react-router-dom";

export interface TrialFormulationLogTestTableData {
    id: number;
    name: string;
    type: string;
    primary_formulation_id: number;
    all_formulation_ids: number[];
    url: string;
    created_by: number;
    updated_by: number;
    created_at: string;
    updated_at: string;
}
export interface DualTrialFormulationLogTableProps {
    handleModal: (type: string) => void;
    tableData: TrialFormulationLogTestTableData[];
}

export const DualTrialFormulationLogTable = ({ handleModal, tableData }: DualTrialFormulationLogTableProps) => {
    return (
        <div className="addTables">
            <div className='test-logs'>
                <button type="button" style={{ padding: '6px 28px' }} className="btn btn-primary ms-auto" onClick={() => handleModal('duoTrio')}>Add Duo Trio Test</button>
            </div>
            <div className="table-responsive">
                <table className="table withoutStrips">
                    <thead>
                        <tr>
                            <th>Name</th>
                            <th className="text-center">Link</th>
                            <th className="text-end">Action</th>
                        </tr>
                    </thead>

                    <tbody>
                        {tableData &&
                            tableData.filter(val => val.type === "duoTrio").length > 0 ? (
                            <>
                                {
                                    tableData.filter(val => val.type === "duoTrio").map((val: TrialFormulationLogTestTableData, index: number) => {
                                        return (
                                            <tr key={index}>

                                                <td scope="col">
                                                    {val.name}
                                                </td>
                                                <td scope="col" className="text-center">
                                                    <Link to={`/test/${val.primary_formulation_id}/${val.id}`} style={{ marginRight: '8px' }}>{val.url}</Link>
                                                </td>
                                                <td scope="col" className="text-end">
                                                    {val.type}
                                                </td>
                                            </tr>)
                                    })
                                }
                            </>
                        ) : (
                            <>
                                <tr>
                                    <td colSpan={8}>
                                        <div
                                            className={
                                                'd-flex mt-2 justify-content-center align-items-center flex-wrap'
                                            }
                                        >
                                            No Record Present
                                        </div>
                                    </td>
                                </tr>
                            </>
                        )}
                    </tbody>
                </table>
            </div>
        </div>
    )
}