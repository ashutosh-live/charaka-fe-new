import * as Images from '../../assets/images';
import _ from 'lodash';

import { useAppSelector, useAppDispatch } from '../../hooks';

import React, { useEffect, useState, useRef } from 'react';
import { EditorConfig, S3ProductFormulationImage } from '../../helper';
import { useLocation } from "react-router-dom";
import { getComparedFormulationsData, SaveComparedformulation, startAnimation, stopAnimation, UpdateBulkProductFormulations } from '../../slices';
import { Tooltip } from '@mui/material';
import Select from '../../components/Select';
import TinyMCEEditor from '../../components/Editor';


interface kpisComparisonResult {
    kpi_id: number;
    kpi_lookup_id: number;
    kpi_name: string,
    kpi_result: string,
    observation_log?: string;
    created_at: string;
    kpi_value: string;
}

interface comparisonResult {
    objective: string;
    inference: string;
    kpis: kpisComparisonResult[]
}
interface weightResults {
    created_at: string;
    ingredient_id: number;
    ingredient_name: string;
    weight: string
}
interface percentageResults {
    created_at: string;
    ingredient_id: number;
    ingredient_name: string;
    weight: string
}
interface formulationResult {
    kpi?: comparisonResult;
    weight?: weightResults;
    percentage?: percentageResults;
    image?: any;
    video?: any
}

interface WeightDataItem {
    formulationId: number;
    formulationName: string;
    formulationResult: formulationResult
}
interface IngredientItem {
    formulationName: string;
    weight?: string;
    percentage?: string;
    created_at?: string;
    diff?: string
}
interface AppState {
    formulation: number[];
    productId: number;
    checkboxes: any
}
interface CheckboxState {
    [checkboxName: string]: null | string;
}

export const BulkUpdateFormulation = () => {
    const dispatch = useAppDispatch();
    const location = useLocation();
    const state = location.state as AppState;
    const formulationIds = state && state.formulation;
    const productId = state && state.productId;
    
    const initialCheckboxes: CheckboxState = {
        ingredient_amount: null,
        weight: null,
        percentage: null,
        kpi: null,
        image: null,
        video: null,
    };
    const [comparisonName, setComaprisonName] = useState<string>('')

    const [checkboxes, setCheckboxes] = useState<CheckboxState>(initialCheckboxes);

    const { data } = useAppSelector(
        (state) => state.searchReplacement.comparedFormulationList
    );
    useEffect(() => {
        async function GetComparedFormulationData() {
            
            await dispatch(startAnimation())
            await dispatch(getComparedFormulationsData(productId, formulationIds, ["kpi"]))
            await dispatch(stopAnimation())
        }
        if (formulationIds && formulationIds.length > 0) {
            GetComparedFormulationData()
        }
    }, [])

    return (
        <>
            {formulationIds?.length > 0 ?
                <div className="main-section">
                    <div className="container-fluid">
                        <div className="inner-section comparision-sec">
                            <div className="">
                                <h2 className="mt-0">Update Bulk Formulations</h2>
                                <div className='row'>
                                    
                                </div>

                            </div>
                            <div className="">
                                <div className="row">
                                    <div className="col-sm-12">
                                        <KpiFormulation title={"KPI"}
                                            defaultOpen={true}
                                            id={"accordion-item-3"}
                                            data={data}
                                            setFunctionComponent={() => { }}
                                            active_function={null}
                                            productId={productId}
                                            formulationIds={formulationIds}
                                        />

                                        <div className="accordion" id="accordionExample">
                                            {
                                                checkboxes?.kpi == 'kpi' ?
                                                    <KpiFormulation title={"KPI"}
                                                        hide={false}
                                                        defaultOpen={true}
                                                        id={"accordion-item-3"}
                                                        data={data}
                                                        setFunctionComponent={() => { }}
                                                        active_function={null}
                                                        productId={productId}
                                                        formulationIds={formulationIds}
                                                    /> : ''
                                            }
                                        </div>
                                    </div>
                                </div>
                            </div>

                        </div>
                    </div>
                </div>
                :
                <div className="main-section">
                    <div className="container-fluid">
                        <div className="inner-section comparision-sec">
                            <h2 className="mt-0">Bulk Update Formulations</h2>
                            <div className="col-12 text-center">
                                <h3>No Data Found</h3>
                            </div>
                        </div>
                    </div>
                </div>}
        </>
    );
};

interface AccordianKpiFormulationInterface {
    setFunctionComponent: Function;
    title: string;
    active_function: string | null;
    id: string;
    productId:string|number;
    formulationIds:Array<any>
    hide?: boolean;
    defaultOpen?: boolean;
    data?: WeightDataItem[]
}

export const KpiFormulation = (props: AccordianKpiFormulationInterface) => {
    const { title, id, defaultOpen, data, productId, formulationIds } = props;
    const dispatch = useAppDispatch();

    const formulationId = data?.map((item) => item?.formulationId);
    const kpiNames = Array.from(
        new Set(
            data
                ?.flatMap((item) => item?.formulationResult?.kpi?.kpis?.map((kpi) => kpi?.kpi_name))
                .filter((kpiName) => kpiName !== undefined)
        )
    );
    const [isEdit, setIsEdit] = useState<any>(null);
    const [editableData, setEditableData] = useState<any[]>();

    useEffect(()=>{
        setEditableData(data)
    },[data])

    const handleInputChange = (value: string, formulationId: number, label: string, kpiName?:string, type?:string) => {    
        const updatedData = editableData?.map((item, index) => {
            if (item?.formulationId === formulationId) {
                const updatedKpi = deepCopyKpi(item.formulationResult.kpi);
                
                if (kpiName && type) {
                    updatedKpi[label.toLowerCase()]?.forEach((ele:any)=>{
                        if (ele?.kpi_name === kpiName && type === "kpi_result" ){
                            ele['kpi_result'] = value 
                        } else if (ele?.kpi_name === kpiName && type === "observation_log") {
                            ele['observation_log'] = value                        
                        }
                    })
                } else {
                    updatedKpi[label.toLowerCase()] = value;
                }
    
                return {
                    ...item,
                    formulationResult: {
                        ...item.formulationResult,
                        kpi: updatedKpi
                    }
                };
            }
            return item;
        });
       setEditableData(updatedData);
    };
    
    const deepCopyKpi = (kpi: any) => {
        if (typeof kpi !== 'object' || kpi === null) {
            return kpi;
        }

        const copiedKpi: any = Array.isArray(kpi) ? [] : {};
        for (const key in kpi) {
            copiedKpi[key] = deepCopyKpi(kpi[key]);
        }
        return copiedKpi;
    };
    

     const HandleClick = (formulationId:string|number, type:string ) => {
            setIsEdit({formulationId,type})
     } 

     const handleSubmitBulkUpdate = async () => {
        
        let formulationsData:Array<any> = [];
        debugger
        editableData?.forEach((formulation:any, index:number)=>{
            if (formulation?.formulationId == data?.[index]?.formulationId) {
                let kpisData:any[] = [];
                formulation?.formulationResult?.kpi?.kpis?.forEach((ele:any, i:number)=>{
                    if (ele?.kpi_id == data?.[index]?.formulationResult?.kpi?.kpis?.[i]?.kpi_id) {
                        if (ele?.observation_log !== data?.[index]?.formulationResult?.kpi?.kpis?.[i]?.observation_log || ele?.kpi_result !== data?.[index]?.formulationResult?.kpi?.kpis?.[i]?.kpi_result){
                            kpisData.push({
                                kpi_id: ele?.kpi_id,
                                kpi_result: ele?.kpi_result,
                                observation_log: ele?.observation_log
                            })
                        }
                    }
                })

                if((formulation?.formulationResult?.kpi?.inference !== data?.[index]?.formulationResult?.kpi?.inference || formulation?.formulationResult?.kpi?.objective !== data?.[index]?.formulationResult?.kpi?.objective) || kpisData?.length ){
                    const data = {
                    formulationId: formulation?.formulationId,
                    inference : formulation?.formulationResult?.kpi?.inference,
                    objective : formulation?.formulationResult?.kpi?.objective, 
                    kpis: kpisData
                    }
                    formulationsData.push(data)
                }
            }
        })
         
        await dispatch(startAnimation());
        await dispatch(UpdateBulkProductFormulations(+productId, formulationsData, async (response:any)=>{
            if(response?.status) {
                setIsEdit(null);
                await dispatch(getComparedFormulationsData(+productId, formulationIds, ["kpi"]));
            } else {
                
            }
        } 
        ))
        await dispatch(stopAnimation()); 
     }

    return (
        <div className="accordion-item">
            <h2 className="accordion-header" id="headingOne">
                <button
                    className={`accordion-button ${!defaultOpen ? 'collapsed' : ''}`}
                    type="button"
                    data-bs-toggle="collapse"
                    data-bs-target={`#${id}`}
                    aria-expanded="true"
                    aria-controls={id}
                >
                    {title} <span><img src={Images.PlusPng} alt="" className='plus' /><img src={Images.MinusPng} alt="" className='minus' /></span>
                </button>
            </h2>
            <div id={id} className={`accordion-collapse kpi-table collapse ${defaultOpen ? 'show' : ''}`} aria-labelledby="headingOne" data-bs-parent="#accordionExample">
                <div className="accordion-body">
                    <div className="table-responsive">
                        <table style={{ width: '100%' }} className="table formulation-table-update">
                            <thead>
                                <tr>
                                    <th></th>
                                    {formulationId?.map((formulationName, index) => {
                                        const formulation = data?.find((item) => item.formulationId === formulationName);
                                        return <th key={index} colSpan={kpiNames.length}>{formulation?.formulationName}</th>;
                                    })}
                                </tr>
                            </thead>
                            <tbody>
                                {['Objective', 'Inference', 'KPIs', ...kpiNames].map((label) => (
                                    <tr key={label}>
                                        <td>{label}</td>
                                        
                                        {editableData?.length && editableData?.map((item) =>
                                            (label == "KPIs") ?
                                            <td colSpan={kpiNames.length} style={{textAlign:"center"    }} >
                                                <div style={{display: "flex", justifyContent:"space-around", alignItems:"center"}}>
                                                    <div>
                                                    Kpi Result  
                                                    </div>
                                                    <div>
                                                    Observation Log
                                                    </div>
                                                </div>
                                                {/* {"Kpi Result / Observation Log"} */}
                                                </td>
                                                // kpiNames.map((kpiName) => {
                                                //     const kpi = item?.formulationResult?.kpi?.kpis?.find((k) => k.kpi_name === kpiName);
                                                //     return (
                                                //         <td key={`${item.formulationId}-${kpiName}-${label.toLowerCase()}`}>
                                                //             {label === 'KPI' ? kpiName : (kpi ? (label === 'KPI Value' ? kpi.kpi_value : kpi.kpi_result ? Number(kpi.kpi_result) === 1 ? 'Pass' : 'Fail' : '-') : '-')}
                                                //         </td>
                                                //     );
                                                // })
                                                
                                            
                                                :
                                                ([...kpiNames].includes(label)) ?
                                                (
                                                    <td colSpan={kpiNames.length} key={`${item.formulationId}-${label?.toLowerCase()}`}>
                                                        {item?.formulationResult?.kpi?.kpis?.length ? item?.formulationResult?.kpi?.kpis?.map((ele:any)=>{
                                                            return (
                                                                <>
                                                                {
                                                                    ele?.kpi_name == label ? (
                                                                        <>
                                                                        <div style={{display:"flex", alignItems:"center", justifyContent:"space-between"}}>
                                                                            <Select
                                                                                value={ele?.kpi_result}
                                                                                name="product_category_id"
                                                                                onChange={(e)=>handleInputChange(e.target.value, +item?.formulationId,'kpis', ele?.kpi_name, 'kpi_result')}
                                                                                required={true}
                                                                                disabled={false}
                                                                                options={[
                                                                                    { label: 'Pass', value: 1 },
                                                                                    { label: 'Fail', value: 0 },
                                                                                ]}
                                                                                className={`single-form-select bulk-formulation-input `}
                                                                                />
                                                                            <input type='text' value={ele?.observation_log} style={{width:'auto', marginBottom:"2px", marginTop:"2px" }} className='bulk-formulation-input' onChange={(e)=>handleInputChange(e.target.value, +item?.formulationId,'kpis', ele?.kpi_name, 'observation_log')}/>
                                                                        </div>
                                                                        </>

                                                                        ) : null
                                                                        
                                                                }
                                                                </>
                                                            )
                                                        })
                                                        : null
                                                    }
                                                    </td>
                                                ): 
                                                label === 'Observation Log' ?
                                                    (
                                                        kpiNames?.map((kpiName) => {
                                                            const kpi = item?.formulationResult?.kpi?.kpis?.find((k) => k.kpi_name === kpiName);
                                                            return (
                                                                <td key={`${item?.formulationId}-${kpiName}-${label.toLowerCase()}`} className="compareObjInfTextUpdate">
                                                                    <Tooltip title={kpi?.observation_log || ''}>
                                                                        <span className="compareObjInfTextUpdate">
                                                                            {kpi?.observation_log || ''}
                                                                        </span>
                                                                    </Tooltip>
                                                                </td>
                                                            );
                                                        })
                                                    )
                                                    :
                                                    <td colSpan={kpiNames.length} key={`${item.formulationId}-${label?.toLowerCase()}`}>
                                                        {/* {JSON.stringify(item)} */}
                                                        {label === 'Objective' ? (
                                                            <div className='' onClick={()=>HandleClick(item?.formulationId, 'Objective')}>
                                                                {
                                                                    isEdit?.formulationId == item?.formulationId && isEdit?.type == 'Objective' ? (
                                                                        <textarea onChange={(e)=>handleInputChange(e.target.value, +item?.formulationId,'Objective')} style={{width:'100%', height: '150px'}} value={item?.formulationResult?.kpi?.objective ||'-' } />
                                                                    ) : (
                                                                        <Tooltip title={item?.formulationResult?.kpi?.objective || ''}>
                                                                                <span className="compareObjInfTextUpdate">
                                                                                    {item?.formulationResult?.kpi?.objective || '-'}
                                                                                </span>
                                                                        </Tooltip>
                                                                    )
                                                                }
                                                            </div>
                                                        ) :
                                                        (
                                                            <div onClick={()=>HandleClick(item?.formulationId, 'Inference')}>
                                                                {
                                                                    isEdit?.formulationId == item?.formulationId && isEdit?.type == 'Inference' ? (
                                                                        <textarea onChange={(e)=>handleInputChange(e.target.value, +item?.formulationId, 'Inference')} style={{width:'100%'}} value={item?.formulationResult?.kpi?.inference ||'-' } />
                                                                    ) : (
                                                                        <Tooltip title={item?.formulationResult?.kpi?.inference || ''}>
                                                                            <span className="compareObjInfTextUpdate">
                                                                                {item?.formulationResult?.kpi?.inference || '-'}
                                                                            </span>
                                                                        </Tooltip>
                                                                    )
                                                                }
                                                            </div>
                                                        )}
                                                    </td>
                                        )}
                                    </tr>
                                ))}
                            </tbody>

                        </table>
                    </div>
                </div>
            </div>
            {/* {searchAvailable && currentUserProduct && (
                      <>
                        {!(state.selectedIngredient.length > 0) ? (
                          <Tooltip
                            title={'Select atleast one ingredient from list'}
                          >
                            <span className="btn-primary ms-3 mb-2 gray-disabled">
                              Search Plant Replacement
                            </span>
                          </Tooltip>
                        ) : ( */}
                        <div style={{display:'flex', justifyContent:"end", paddingLeft:'20px', paddingRight: '20px'}}>
                          <button
                            className="btn-primary ms-3 mb-2"
                            onClick={()=>{handleSubmitBulkUpdate()}}
                          >
                            Bulk Update formulations
                          </button>

                        </div>
                        {/* )}
                      </>
                    )} */}
        </div>
    );
};