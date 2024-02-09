import { Link } from "react-router-dom";
import { TrialFormulationLogTestTableData } from "./DualTrialFormulationLogTable";
import * as Images from '../../../../assets/images';
export interface TriangleTrialFormulationLogTableProps {
    handleModal: (type: string) => void;
    tableData: TrialFormulationLogTestTableData[];
}

export const TriangleTrialFormulationLogTable = ({ handleModal, tableData }: TriangleTrialFormulationLogTableProps) => {
    return (
        <div className="addTables mb-4">
            <div className="d-flex flex-wrap align-items-center justify-content-between">
                <h4 className="">Triangle Test</h4>
                <div className='test-logs'>
                    <button type="button" style={{ padding: '6px 28px' }} className="btn btn-primary ms-auto" onClick={() => handleModal('Triangle')}>Add New</button>
                </div>
            </div>
            <div className="table-responsive">
                <table className="table withoutStrips">
                    <thead>
                        <tr>
                            <th>
                                Name
                            </th>
                            <th className="text-center">Link</th>
                            <th className="text-end">Action</th>
                        </tr>
                    </thead>

                    <tbody>
                        {tableData &&
                            tableData.filter(val => val.type === "Triangle").length > 0 ? (
                            <>
                                {
                                    tableData.filter(val => val.type === "Triangle").map((val: TrialFormulationLogTestTableData, index: number) => {
                                        return (
                                            <tr key={index}>

                                                <td scope="col">
                                                    {val.name}
                                                </td>
                                                <td scope="col" className="text-center">
                                                    <Link to={`/test/${val.primary_formulation_id}/${val.id}`} style={{ marginRight: '8px' }}>{val.url}</Link>
                                                </td>
                                                <td scope="col" className="text-end">
                                                    <Link to={`/test/${val.primary_formulation_id}/${val.id}/triangle-report`}>
                                                        <img
                                                            height={"30px"}
                                                            src={Images.DocFileSvg}
                                                            alt="report"
                                                        />
                                                    </Link>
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