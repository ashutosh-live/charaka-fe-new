import React from "react";
import Select from "../../Select";

interface EditProductFormulationTableProps {
    loading: boolean;
    kpisData: EditProductFormulationKPIDataInterface[];
    handleSelectKPI: (e: Event, index: number) => void;
    handleIsestedByExternalLabCheckbox: (e: Event, index: number) => void;
    KPIListOptions: [];
}
export enum IsTestedInExternalLabEnum {
    "y",
    "n"
}
export interface EditProductFormulationKPIDataInterface {
    id: number;
    isQuantify: number;
    label: string;
    lookupResult: any;
    lookupValue: any;
    observationLog: any;
    is_tested_in_external_lab: IsTestedInExternalLabEnum;
    value: number;
}
export const EditProductFormulationTable = (props: EditProductFormulationTableProps) => {
    const {
        kpisData: data,
        handleSelectKPI,
        handleIsestedByExternalLabCheckbox,
        loading,
        KPIListOptions
    } = props;
    return <div className="sensory-table my-4">
        <h4> KPI<b className="text-danger">*</b>
        </h4>
        <div className="addTables">
        <div className="table-responsive addGroupTable tableSticky-hideScroll">
              <table className="table withoutStrips">
            <thead>
                <tr>
                    <th className="text-left">Sr. no</th>
                    <th className="text-center">KPI Name</th>
                    <th className="text-center">KPI Value</th>
                    <th className="text-center">KPI Result</th>
                    <th className="text-center">Observation Log</th>
                    <th className="text-end" style={{minWidth: "200px"}}>Tested by an external lab</th>
                </tr>
            </thead>
            <tbody>
                {
                    data.map((el: EditProductFormulationKPIDataInterface, index: number) => {
                        return (
                            <tr key={index}>
                                <td scope="col" className="text-left">{index + 1}</td>
                                <td scope="col" className="text-center">
                                    <div>
                                        <Select
                                            value={el.value}
                                            placeholder={'Select KPI'}
                                            name="value"
                                            onChange={(e: Event) => handleSelectKPI(e, index)}
                                            required={true}
                                            disabled={loading || Boolean(el.value)}
                                            options={KPIListOptions}
                                        />
                                    </div>
                                </td>
                                <td scope="col" className="text-center">
                                  
                                        <div>
                                            <input
                                                value={el.lookupValue}
                                                style={{ width: '100%', height: '100%', borderRadius: '5px' }}
                                                placeholder="KPI value"
                                                disabled={loading}
                                                type="text"
                                                name="lookupValue"
                                                onChange={(e) => handleSelectKPI(e, index)}
                                            />
                                        </div>
                                </td>
                                <td scope="col" className="text-center">
                                        <div>
                                            <Select
                                                value={el.lookupResult}
                                                placeholder={'KPI Result'}
                                                name="lookupResult"
                                                onChange={(e) => handleSelectKPI(e, index)}
                                                required={true}
                                                disabled={loading}
                                                options={[
                                                    { label: 'Pass', value: 1 },
                                                    { label: 'Fail', value: 0 },
                                                ]}
                                            />
                                        </div>
                                   
                                </td>
                                <td scope="col" className="text-center">
                                    {
                                        el.isQuantify ? (
                                            <div>
                                                <input
                                                    value={el.observationLog || ''}
                                                    style={{ width: '100%', height: '100%', borderRadius: '5px' }}
                                                    placeholder={"observation Log"}
                                                    disabled={loading}
                                                    type="text"
                                                    name="observationLog"
                                                    onChange={(e) => handleSelectKPI(e, index)}

                                                />
                                            </div>
                                        ) : '-'
                                    }
                                </td>
                                <td scope="col" className="text-end">{
                                    <div className="form-check">
                                    <input
                                    className="form-check-input cursor-pointer"
                                        value={el.is_tested_in_external_lab}
                                        disabled={loading}
                                        type="checkbox"
                                        checked={el.is_tested_in_external_lab === "y"}
                                        name="is_tested_in_external_lab"
                                        onChange={(e) => handleIsestedByExternalLabCheckbox(e, index)}

                                    />
                                </div>
                                }</td>
                            </tr>
                        )
                    })
                }
            </tbody>
        </table>

    </div>
    </div>
    </div>
};