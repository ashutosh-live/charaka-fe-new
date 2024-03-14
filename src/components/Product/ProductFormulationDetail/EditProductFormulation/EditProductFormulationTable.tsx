import React from "react";
import Select from "../../../Select";
import SelectWithPopover from "../../../Popover/SelectWithPopover";
import { ProductKPIs } from "../../../../slices/productKpis";
import { constant } from "lodash";

const  trialCompleteStatus = "trial_complete_not";
interface EditProductFormulationTableProps {
    loading: boolean;
    kpisData: EditProductFormulationKPIDataInterface[];
    handleErrorKpis: any;
    handleSelectKPI: (e: React.ChangeEvent<HTMLInputElement>, index: number) => void;
    handleIsestedByExternalLabCheckbox: (e: React.ChangeEvent<HTMLInputElement>, index: number) => void;
    handledeleteKPI: (e: React.MouseEvent<HTMLIFrameElement>, index: number) => void;
    KPIListOptions: any;
    workFlowStatus: string;
    handleFocus: any;
    handleBlur: any
    productKPIList: ProductKPIs[];
}
export enum IsTestedInExternalLabEnum {
    "y" = "y",
    "n" = "n"
}
export interface EditProductFormulationKPIDataInterface {
    id: number;
    user_product_kpi_id: number,
    isQuantify: number;
    label: string;
    lookupResult: any;
    lookupValue: any;
    observationLog: any;
    is_tested_in_external_lab: IsTestedInExternalLabEnum;
    user_product_variant_id: number;
    value: number;
    kpiValueError?: string;
    kpiResultError?: string;
    kpiObservationError?: string;
}
export const EditProductFormulationTable = (props: EditProductFormulationTableProps) => {
    const {
        kpisData: data,
        handleSelectKPI,
        handleIsestedByExternalLabCheckbox,
        handledeleteKPI,
        handleErrorKpis,
        loading,
        KPIListOptions,
        workFlowStatus,
        handleFocus,
        handleBlur,
        productKPIList
    } = props;
    const handleOnFocus = (index: number, field: string) => {
        handleFocus(index, field)
    }
    return (
        <div className="sensory-table my-4">
            <h4> KPI<b className="text-danger">*</b>
            </h4>
            <div className="addTables abTables">
                <div className="table-responsive addGroupTable tableSticky-hideScroll">
                    <table className="table withoutStrips">
                        <thead>
                            <tr>
                                <th className="text-left">Sr. no</th>
                                <th className="text-center" style={{ minWidth: "100px" }}>KPI Name</th>
                                <th className="text-center">KPI Value</th>
                                <th className="text-center" style={{ minWidth: "150px" }}>KPI Result</th>
                                <th className="text-center obeservation" >Observation Log</th>
                                <th className="text-center tested_external">Tested by an external lab</th>
                                <th className="text-end" style={{ width: "80px" }}>Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {
                                data.length > 0 ?
                                    data.map((el: EditProductFormulationKPIDataInterface, index: number) => {
                                        const matchingKPI = productKPIList.find((kpi) => (kpi.user_product_kpi_lookup_id === el.value) && (el.user_product_variant_id?kpi.user_product_variant_id===el.user_product_variant_id:true));
                                        return (
                                            <tr key={index}>
                                                <td className="text-left">{index + 1}</td>
                                                <td className="">
                                                    <div className="kpi-value-text">
                                                         <p className="mb-0">{el.label}</p>
                                                    </div>

                                                </td>

                                                <td className="text-center">
                                                {matchingKPI && matchingKPI?.productKPIDetails?.is_quantify === 1 ?
                                                        <div className="kpi-value-text">                     
                                                                <p className="mb-0">{matchingKPI.kpi_value}</p>
                                                
                                                        </div> : '-'
                                                    }
                                                </td>
                                                <td className="text-center">
                                                    <div className={`${workFlowStatus === trialCompleteStatus ? 'disabled-popover' : ''} `}>
                                                        <SelectWithPopover
                                                            // className="select-container cursor-pointer"
                                                            activeIndexValue={index}
                                                            value={el.lookupResult}
                                                            name="lookupResult"
                                                            placeholder={'KPI Result'}
                                                            onChange={(e) => handleSelectKPI(e, index)}
                                                            options={[
                                                                { label: 'Pass', value: 1 },
                                                                { label: 'Fail', value: 0 },
                                                            ]}
                                                            onBlur={() => handleBlur()}
                                                            className={`select-container cursor-pointer single-form-select ${el.kpiResultError ? 'error' : ''
                                                                }`}
                                                        />

                                                    </div>

                                                </td>
                                                <td className="text-center">
                                                    {
                                                        el.isQuantify ? (
                                                            <div>
                                                                <input
                                                                    value={el.observationLog || ''}
                                                                    style={{ width: '100%', height: '100%', borderRadius: '5px', maxWidth: "180px" }}
                                                                    placeholder={"observation Log"}
                                                                    disabled={loading || workFlowStatus === trialCompleteStatus}
                                                                    type="text"
                                                                    name="observationLog"
                                                                    onChange={(e) => handleSelectKPI(e, index)}
                                                                    onBlur={() => handleBlur(index, 'observationLog')}
                                                                    onFocus={() => handleOnFocus(index, 'observationLog')}
                                                                    className={`single-form-select log-observation ${el.kpiObservationError ? 'error' : ''
                                                                        }`}
                                                                />
                                                            </div>
                                                        ) : '-'
                                                    }

                                                </td>
                                                <td scope="col" className="text-center">{
                                                    <div className="form-check">
                                                        <input
                                                            className="form-check-input cursor-pointer"
                                                            value={el.is_tested_in_external_lab}
                                                            disabled={loading || workFlowStatus === trialCompleteStatus}
                                                            type="checkbox"
                                                            checked={el.is_tested_in_external_lab === "y"}
                                                            name="is_tested_in_external_lab"
                                                            onChange={(e: React.ChangeEvent<HTMLInputElement>) => handleIsestedByExternalLabCheckbox(e, index)}

                                                        />
                                                    </div>
                                                }</td>
                                                <td className={`text-end ${workFlowStatus === trialCompleteStatus ? 'disabled-popover' : ''}`}  style={{ width: "auto" }} >
                                                    <div className="form-check">
                                                        {data.length === 1 ? "-" :
                                                            <i
                                                                className="fa fa-trash hand"
                                                                onClick={(event: React.MouseEvent<HTMLIFrameElement>) => { handledeleteKPI(event, index) }
                                                                }
                                                                aria-hidden="true"
                                                            ></i>
                                                        }
                                                    </div>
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
        </div>
    )
};