import { Link, useParams } from "react-router-dom";
import * as Images from '../../../../assets/images';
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
export interface HedonicFormulationLogTestTableProps {
    handleModal: (type: string) => void;
    tableData: TrialFormulationLogTestTableData[];
    productId:number
}

export const HedonicFormulationLogTestTable = ({ handleModal, tableData ,productId}: HedonicFormulationLogTestTableProps) => {
    return (
        <div className="addTables">
            <div className="d-flex flex-wrap align-items-center justify-content-between">
                <h4 className="">Hedonic Test</h4>
                <div className='test-logs'>
                    <button type="button" style={{ padding: '6px 28px' }} className="btn btn-primary ms-auto" onClick={() => handleModal('Hedonic')}>Add New</button>
                </div>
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
                            tableData.filter(val => val.type === "Hedonic").length > 0 ? (
                            <>
                                {
                                    tableData.filter(val => val.type === "Hedonic").map((val: TrialFormulationLogTestTableData, index: number) => {
                                        return (
                                            <tr key={index}>

                                                <td scope="col">
                                                    {val.name}
                                                </td>
                                                <td scope="col" className="text-center">
                                                    <Link to={`/test/${val.primary_formulation_id}/${val.id}`} style={{ marginRight: '8px' }}>{val.url}</Link>
                                                </td>
                                                <td scope="col" className="text-end">
                                                <Link to={`/test/${val.primary_formulation_id}/${val.id}/${productId}/hedonic-test`}>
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