import { Tooltip } from "@mui/material";
import { comparedFormulationsListDataInterface } from "../../../slices";
import { Link } from "react-router-dom";
import * as Images from '../../../assets/images';
import { Camelize } from "../../../helper";

interface ComparedFormulationsProps {
    data: comparedFormulationsListDataInterface[];
    handleDeleteModal: (id: number[], name: string) => void;
    handleViewComparison:(id:number,ids:any,parameters:any) => void;
}

export const ComparedFormulations = ({
    data,
    handleDeleteModal,
    handleViewComparison
}: ComparedFormulationsProps) => {
    return (
        <>
            <h4 className="mt-0">Compared Formulations</h4>
            <div className="addTables">
                <div className="table-responsive">
                    <table className="table table withoutStrips">
                        <thead>
                            <tr>
                                <th className="text-left" style={{ width: "100px" }}>Sr. no</th>
                                <th className="text-start">Comparison Name</th>
                                <th className="text-start">Formulation Names</th>
                                <th className="text-center" style={{ width: "100px" }}>Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {
                                data.length > 0 ?
                                    data.map((el: comparedFormulationsListDataInterface, index: number) => {
                                        return (
                                            <tr key={index}>
                                                <td className="text-left">{index + 1}</td>
                                                <td className="text-start">{Camelize(el.comparison_name || "")}</td>
                                                <td className="text-start">{el.formulation_names}</td>
                                                <td className="text-center">
                                                    <Tooltip title="View Compared Formulation">
                                                        <div className="tableBtn cursor-pointer" >
                                                            <img
                                                                src={Images.EyeSvg}
                                                                onClick={() => handleViewComparison(el.id,el.formulation_ids, el.comparison_factors)}
                                                                alt=""
                                                                aria-hidden="true"
                                                            />
                                                        </div>
                                                    </Tooltip>
                                                    <Tooltip title="Delete Compared Formulation">
                                                        <Link className="tableBtn cursor-pointer" to="">
                                                            <img
                                                                src={Images.DeleteBlackSvg}
                                                                onClick={() => handleDeleteModal([el.id], Camelize(el.comparison_name))}
                                                                aria-hidden="true"
                                                                alt=""
                                                            />
                                                        </Link>
                                                    </Tooltip>
                                                </td>
                                            </tr>
                                        )
                                    }) :
                                    (<tr>
                                        <td className="text-center" colSpan={8}>{"No Data Found!"}</td>
                                    </tr>)
                            }
                        </tbody>
                    </table>
                </div>
            </div>
        </>
    )
}