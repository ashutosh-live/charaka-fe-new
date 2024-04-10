import * as Images from '../../assets/images';
import _ from 'lodash';

import { useAppSelector, useAppDispatch } from '../../hooks';

import React, { useEffect, useState, useRef } from 'react';
import { EditorConfig, MessageAlertDiv, S3ProductFormulationImage } from '../../helper';
import { useLocation, useNavigate } from "react-router-dom";
import { getComparedFormulationsData, pushAlertMessage, SaveComparedformulation, startAnimation, stopAnimation, UpdateBulkProductFormulations } from '../../slices';
import { Tooltip } from '@mui/material';
import Select from '../../components/Select';
import TinyMCEEditor, { ReadOnlyEditor } from '../../components/Editor';
import { EditProductFormulationTable } from '../../components/Product/ProductFormulationDetail/EditProductFormulation/EditProductFormulationTable';
import SelectWithPopover from '../../components/Popover/SelectWithPopover';
import { getProductKpi } from '../../slices/productKpis';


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
    const productKpiData = useAppSelector((state) => state.productKpis.kpiListing);
    const { data } = useAppSelector(
        (state) => state.searchReplacement.comparedFormulationList
    );
    useEffect(() => {
        async function GetComparedFormulationData() {
            
            await dispatch(startAnimation())
            await dispatch(getComparedFormulationsData(productId, formulationIds, ["kpi"]))
            await dispatch(getProductKpi())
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
                                        <KpiFormulation title={"Formulations"}
                                            defaultOpen={true}
                                            id={"accordion-item-3"}
                                            data={data}
                                            setFunctionComponent={() => { }}
                                            active_function={null}
                                            productId={productId}
                                            formulationIds={formulationIds}
                                            productKpiData={productKpiData}
                                        />

                                        <div className="accordion" id="accordionExample">
                                            {
                                                checkboxes?.kpi == 'kpi' ?
                                                    <KpiFormulation title={"Formulations"}
                                                        hide={false}
                                                        defaultOpen={true}
                                                        id={"accordion-item-3"}
                                                        data={data}
                                                        setFunctionComponent={() => { }}
                                                        active_function={null}
                                                        productId={productId}
                                                        formulationIds={formulationIds}
                                                        productKpiData={productKpiData}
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
    data?: WeightDataItem[];
    productKpiData:any[]
}

export const KpiFormulation = (props: AccordianKpiFormulationInterface) => {
    const navigate = useNavigate();
    const { title, id, defaultOpen, data, productId, formulationIds, productKpiData } = props;
    const dispatch = useAppDispatch();
    const [kpisList, setKpisLists]  = useState<any[]>([])


    useEffect(()=>{
        const kpisListData = productKpiData?.map((ele:any)=>{
            return {
                kpiName: ele?.name
            }
        }) 

        setKpisLists([...kpisListData])

    }, [productKpiData])

    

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

    function htmlToText(html:string) {
        var doc = new DOMParser().parseFromString(html, "text/html");
        return doc.body.textContent || "";
    }

    const handleFocus = (formulationId: number, label: string, kpiName?:string, type?:string, KpiIndex?:number)=>{
        editableData?.map((item, index) => {
            if (item?.formulationId === formulationId) {
                if (type === "kpi_result" || type === "observation_log"){
                    if (!kpiName) {
                        dispatch(pushAlertMessage({message:"Please Add Kpi Name.", type:"error"}));
                    }
                }
            }
    
        });
    }
    

    const handleInputChange = (value: string, formulationId: number, label: string, kpiName?:string, type?:string, KpiIndex?:number) => {    
        const updatedData = editableData?.map((item, index) => {
            if (item?.formulationId === formulationId) {
                const updatedKpi = deepCopyKpi(item.formulationResult.kpi);
                
                if(type == "Add"){
                    const data = {
                        "kpi_id": null,
                        "kpi_lookup_id": null,
                        "kpi_name": null,
                        "kpi_result": null,
                        "kpi_value": null,
                        "observation_log": null,
                        "created_at": ""
                    }
                    updatedKpi[label.toLowerCase()] = [...updatedKpi[label.toLowerCase()],data]

                } else if (type == "Remove" && Number(KpiIndex) > -1){
                    const filterData = updatedKpi[label.toLowerCase()]?.filter((ele:any, i:number)=>i!= KpiIndex);
                    updatedKpi[label.toLowerCase()] = filterData || []
                } else if (type === "kpi_name" && typeof KpiIndex === "number" && KpiIndex > -1) {
                    // Ensure KpiIndex is a valid number and greater than 0
                    const kpidata = updatedKpi[label.toLowerCase()];

                    kpidata[KpiIndex] = {
                        "kpi_id": null,
                        "kpi_lookup_id": null,
                        "kpi_name": value,
                        "kpi_result": null,
                        "kpi_value": null,
                        "observation_log": null,
                        "created_at": ""
                    }
                    updatedKpi[label.toLowerCase()] = kpidata;

                } else if (type) {
                    if (kpiName) {

                        updatedKpi[label.toLowerCase()]?.forEach((ele:any)=>{
                            if (ele?.kpi_name === kpiName && type === "kpi_result" ){
                                ele['kpi_result'] = value 
                            } else if (ele?.kpi_name === kpiName && type === "observation_log") {
                                ele['observation_log'] = value                        
                            }
                        })
                    } else if (type === "kpi_result") {
                        dispatch(pushAlertMessage({message:"Please Add Kpi Name.", type:"error"}));
                    }
                } else if (label == "Inference" || label == 'Objective') {
                    updatedKpi[label.toLowerCase()] = htmlToText(value);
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
        let errorFlag = false;
        let errorMessage = "";
        editableData?.forEach((formulation:any, index:number)=>{
            if (formulation?.formulationId == data?.[index]?.formulationId) {
                let kpisData:any[] = [];
                formulation?.formulationResult?.kpi?.kpis?.forEach((ele:any, i:number)=>{
                    // if (ele?.kpi_id == data?.[index]?.formulationResult?.kpi?.kpis?.[i]?.kpi_id) {
                        // if (ele?.observation_log !== data?.[index]?.formulationResult?.kpi?.kpis?.[i]?.observation_log || ele?.kpi_result !== data?.[index]?.formulationResult?.kpi?.kpis?.[i]?.kpi_result){
                        
                            const lookupKpiId = productKpiData?.filter((el:any)=>el?.name == ele?.kpi_name)
                            kpisData.push({
                                kpi_name: ele?.kpi_name,
                                kpi_id: ele?.kpi_id,
                                user_product_kpi_id: ele?.user_product_kpi_id,
                                kpi_result: ele?.kpi_result,
                                observation_log: ele?.observation_log,
                                kpi_lookup_id: lookupKpiId?.length ? lookupKpiId[0]?.id : null,
                                kpi_value: ele?.kpi_value

                            })

                            if (!ele?.kpi_name?.length) {
                                errorFlag = true;
                                errorMessage = `KPI Name Is Required In ${formulation?.formulationName} Formulation.`
                            }
                            else {
                                if (ele?.kpi_name?.length  && (![1,0].includes(ele?.kpi_result))){
                                    errorFlag = true;
                                    errorMessage = `KPI Result Is Required In ${formulation?.formulationName} Formulation.`
                                } else if (ele?.kpi_name?.length && (ele?.observation_log === null || String(ele?.observation_log).trim()?.length === 0)) {
                                    errorFlag = true;
                                    errorMessage = `KPI Observation Is Required In ${formulation?.formulationName} Formulation.`;
                                }
                            }
                        // }
                    // }
                })

                switch (true) {
                    case (!formulation?.formulationResult?.kpi?.inference?.length || String(formulation?.formulationResult?.kpi?.inference)?.trim()?.length < 20):
                        errorFlag = true;
                        errorMessage = `Inference must have 20 characters in ${formulation?.formulationName} Formulation.`;
                        break;
                    case (!formulation?.formulationResult?.kpi?.objective?.length || String(formulation?.formulationResult?.kpi?.objective)?.trim()?.length < 20):
                        errorFlag = true;
                        errorMessage = `Objective must have 20 characters in ${formulation?.formulationName} Formulation.`;
                        break;
                    default:
                        break;
                }
                

                if((formulation?.formulationResult?.kpi?.inference !== data?.[index]?.formulationResult?.kpi?.inference || formulation?.formulationResult?.kpi?.objective !== data?.[index]?.formulationResult?.kpi?.objective) || kpisData?.length ){
                    const data = {
                    formulationId: formulation?.formulationId,
                    inference : formulation?.formulationResult?.kpi?.inference,
                    objective : formulation?.formulationResult?.kpi?.objective, 
                    kpis: kpisData
                    }
                    formulationsData.push(data)
                } else if (formulation?.formulationResult?.kpi?.kpis?.length  == 0) {
                    const data = {
                        formulationId: formulation?.formulationId,
                        inference : formulation?.formulationResult?.kpi?.inference,
                        objective : formulation?.formulationResult?.kpi?.objective, 
                        kpis: []
                        }
                        formulationsData.push(data) 
                }
            }
        })
        if (errorFlag){
            dispatch(pushAlertMessage({message:errorMessage, type:"error"}));
        } else {
            await dispatch(startAnimation());
            await dispatch(UpdateBulkProductFormulations(+productId, formulationsData, async (response:any)=>{
                if(response?.status) {
                    setIsEdit(null);
                    await dispatch(getComparedFormulationsData(+productId, formulationIds, ["kpi"]));
                    navigate(-1)
                }
            } 
            ))
            await dispatch(stopAnimation()); 
        }
     }

    return (
        <div className="">
            <div id={id} className={`accordion-collapse kpi-table collapse ${defaultOpen ? 'show' : ''}`} aria-labelledby="headingOne" data-bs-parent="#accordionExample">
                <div className="accordion-body">
      
                {
                    editableData?.map((formulation:any)=>{
                        return (
                            <>
                                <IndividualFormulation title={formulation?.formulationName}
                                    defaultOpen={true}
                                    id={formulation?.formulationId}
                                    data={formulation}
                                    setFunctionComponent={() => { }}
                                    active_function={null}
                                    productId={productId}
                                    formulationIds={formulationIds}  
                                    handleInputChange={handleInputChange}
                                    handleFocus={handleFocus}
                                    kpisList={kpisList}
                                    />
                            </>
                        )
                    })
                   }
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



export const IndividualFormulation = (props:any)=>{
    const { title, id, defaultOpen, data, productId, formulationIds, handleInputChange, kpisList, handleFocus } = props;

    const [kpiList, setKpiList] = useState<any[]>([]);


    useEffect(() => {
        const kpiNamesSet = new Set();
        if (data?.formulationResult?.kpi?.kpis?.length) {
            data.formulationResult.kpi.kpis.forEach((kpi:any) => {
                kpiNamesSet.add(kpi.kpi_name);
            });
        }
        const KpiNames = Array.from(kpiNamesSet);


        let uniqueKpiNames:any[] =[];
        kpisList?.length && KpiNames?.length ? kpisList?.forEach((ele:any)=>{if(!KpiNames?.includes(ele?.kpiName)){
            uniqueKpiNames.push(ele?.kpiName)
        }}) : kpisList?.length ? kpisList?.forEach((ele:any)=> uniqueKpiNames.push(ele?.kpiName)) : []
        
        const formattedKpiNames = uniqueKpiNames?.length ? uniqueKpiNames?.map((name:any) => ({
            label: name,
            value: name 
        })) : [];
        
        
        setKpiList(formattedKpiNames);

    }, [data, kpisList]);
    
    
    return (
        <div className="accordion-item">
        <h2 className="accordion-header" id="headingOne">
            <button
                className={`accordion-button ${!defaultOpen ? 'collapsed' : ''}`}
                type="button"
                data-bs-toggle="collapse"
                data-bs-target={`#individualFormulation${id}`}
                aria-expanded="true"
                aria-controls={`individualFormulation${id}`}
            >
                {title} <span><img src={Images.PlusPng} alt="" className='plus' /><img src={Images.MinusPng} alt="" className='minus' /></span>
            </button>
        </h2>
        <div id={`individualFormulation${id}`} className={`accordion-collapse kpi-table collapse ${defaultOpen ? 'show' : ''}`} aria-labelledby="headingOne" data-bs-parent="#accordionExample">
            <div className="accordion-body">
            <div className="additivesList">
            <div className="kpi-form row">
                <h4>Edit Formulation</h4>
                <div className="form-outline mb-4 formInput col-sm-12">
                <div className="sensory-table my-4">
            
                    <div className="addTables abTables">
                        <div className="table-responsive addGroupTable tableSticky-hideScroll">
                            <table className="table withoutStrips">
                                <thead>
                                    <tr>
                                        <th className="text-left">Sr. no</th>
                                        <th className="text-center" style={{ minWidth: "100px" }}>KPI Name</th>
                                        <th className="text-center" style={{ minWidth: "150px" }}>KPI Result</th>
                                        <th className="text-center obeservation" >Observation Log</th>
                                        <th className="text-end" style={{ width: "80px" }}>Actions</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {
                                        data?.formulationResult?.kpi?.kpis?.length > 0 ?
                                            data?.formulationResult?.kpi?.kpis?.map((el: any, index: number) => {
                                                
                                                
                                                return (
                                                    <tr key={index}>
                                                        <td className="text-left">{index + 1}</td>
                                                        <td className="">
                                                            {
                                                                
                                                                el?.kpi_id == null ? (
                                                                    <>

                                                                        <KpiSelector kpi_name={el?.kpi_name} index={index} formulationId={data?.formulationId} kpiList={kpiList} handleInputChange={handleInputChange} />
                                                                                                                                     
                                                                    </>

                                                                ) : (
                                                                    <div className="kpi-value-text">
                                                                        <p className="mb-0">{el?.kpi_name}</p>
                                                                    </div>

                                                                )
                                                            }

                                                        </td>

                                                        
                                                        <td className="text-center">
                                                            <div className={``}>
                                                                <SelectWithPopover
                                                                    // className="select-container cursor-pointer"
                                                                    activeIndexValue={index}
                                                                    value={el?.kpi_result}
                                                                    name="lookupResult"
                                                                    placeholder={'KPI Result'}
                                                                    onChange={(e)=>handleInputChange(e.target.value, +data?.formulationId,'kpis', el?.kpi_name, 'kpi_result')}
                                                                    options={[
                                                                        { label: 'Pass', value: 1 },
                                                                        { label: 'Fail', value: 0 },
                                                                    ]}
                                                                    // onBlur={() => handleBlur()}
                                                                    className={`select-container cursor-pointer single-form-select ${el?.kpiResultError ? 'error' : ''
                                                                        }`}
                                                                />

                                                            </div>

                                                        </td>
                                                        <td className="text-center">
                                                          
                                                                    <div>
                                                                        <input
                                                                            value={el?.observation_log || ''}
                                                                            style={{ width: '100%', height: '100%', borderRadius: '5px', maxWidth: "180px" }}
                                                                            placeholder={"observation Log"}
                                                                            // disabled={loading || workFlowStatus === trialCompleteStatus}
                                                                            type="text"
                                                                            name="observationLog"
                                                                            onChange={(e)=>handleInputChange(e.target.value, +data?.formulationId,'kpis', el?.kpi_name, 'observation_log')}
                                                                            // onBlur={() => handleBlur(index, 'observationLog')}
                                                                            onFocus={(e) => handleFocus(+data?.formulationId,'kpis', el?.kpi_name, 'observation_log')}
                                                                            
                                                                            className={`single-form-select log-observation ${el?.kpiObservationError ? 'error' : ''
                                                                                }`}
                                                                        />
                                                                    </div>

                                                        </td>
                                                        
                                                        <td className={`text-end `}  style={{ width: "auto" }} >
                                                            <div className="form-check">
                                                                {data.length === 1 ? "-" :
                                                                    <i
                                                                        className="fa fa-trash hand"
                                                                        onClick={()=>{
                                                                            
                                                                            handleInputChange("", +data?.formulationId,'kpis', undefined, 'Remove',index)}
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
                            <div className='mt-2'>
                                <button className="btn-primary ms-1 mb-2" onClick={()=>handleInputChange("", +data?.formulationId,'kpis', undefined, 'Add')}> <i className="fa-duotone fa-plus"></i>Add</button>
                            </div>

                        </div>
                    </div>
                </div>

                </div>

                <div className="form-outline mb-4 formInput col-sm-12 ">
                    <label className="form-label" htmlFor="form2Example1">
                        Objective
                        <b className="text-danger m-lg-1">*</b>
                    </label>
                    {/* <textarea
                        rows={7}
                        // disabled={state.loading || [trialCompleteStatus].includes(kpiDataProp.workFlowStatus)}
                        name={'objective'}
                        value={data?.formulationResult?.kpi?.objective ||'-' }
                        onChange={(e)=>handleInputChange(e.target.value, +data?.formulationId,'Objective')}
                        // onBlur={handleErrorKpis}
                        // onFocus={() => resetSelectError('objective')}
                        className={`w-100 `}
                    /> */}

                        <TinyMCEEditor
                            value={data?.formulationResult?.kpi?.objective }
                            init={{
                                height: 250,
                                menubar: false,
                                branding: false,
                                setup: (editor: any) => {
                                    editor.on('focus', function (e: any) {
                                        const element = editor.getContainer();
                                        if (element) {
                                            element.style.borderColor = '#eee';
                                        }
                                    });
                                   
                                },
                            }}
                            className={` w-100`}
                            onEditorChange={(e:any)=>handleInputChange(e, +data?.formulationId,'Objective')}
                        />


                </div>
                <div className="form-outline mb-4 formInput col-sm-12 ">
                    <label className="form-label" htmlFor="form2Example1">
                        Inference
                        <b className="text-danger m-lg-1">*</b>
                    </label>
                    {/* <textarea
                        rows={7}
                        // disabled={state.loading || [ trialCompleteStatus].includes(kpiDataProp.workFlowStatus)}
                        name={'inference'}
                        value={data?.formulationResult?.kpi?.inference ||'-' }
                        // onBlur={handleErrorKpis}
                        // onFocus={() => resetSelectError('inference')}
                        onChange={(e)=>handleInputChange(e.target.value, +data?.formulationId, 'Inference')}
                        className={`w-100`}
                    /> */}
                        <TinyMCEEditor
                            value={data?.formulationResult?.kpi?.inference }
                            init={{
                                height: 250,
                                menubar: false,
                                branding: false,
                                setup: (editor: any) => {
                                    editor.on('focus', function (e: any) {
                                        const element = editor.getContainer();
                                        if (element) {
                                            element.style.borderColor = '#eee';
                                        }
                                    });
                                },
                            }}
                            className={` w-100`}
                            onEditorChange={(e:any)=>{
                                handleInputChange(e, +data?.formulationId,'Inference')}}
                        />

                </div>
            </div>
            
        </div>
            </div>
        </div>
        
    </div>
    )
}


export const KpiSelector = (props:any)=>{
    const {kpi_name, index, formulationId, kpiList, handleInputChange} = props

    const [kpis, setKpis] = useState<any[]>(kpiList||[])

    useEffect(() => {
        setKpis((prev) => [
            ...prev,
            {
                label: kpi_name,
                value: kpi_name
            }
        ]);
    }, []);
    

    return (
        <>
         <Select
            value={kpi_name ? kpi_name : ""}
            placeholder={'Select KPI'}
            name="productKpiListingId"
            onChange={(e)=>handleInputChange(e.target.value, +formulationId,'kpis', undefined, "kpi_name", index)
            }
            required={true}
            // disabled={state.loading}
            options={kpis}
            // onBlur={handleProductKpiLisitng}
            className={`single-form-select`}
            /> 
        </>
    )
}