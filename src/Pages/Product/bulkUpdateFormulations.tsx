import * as Images from '../../assets/images';
import _ from 'lodash';

import { useAppSelector, useAppDispatch } from '../../hooks';

import React, { useEffect, useState, useRef } from 'react';
import { EditorConfig, MessageAlertDiv, S3ProductFormulationImage } from '../../helper';
import { useLocation, useNavigate } from "react-router-dom";
import { getComparedFormulationsData, openDialog, pushAlertMessage, SaveComparedformulation, startAnimation, stopAnimation, UpdateBulkProductFormulations } from '../../slices';
import { Tooltip } from '@mui/material';
import Select from '../../components/Select';
import TinyMCEEditor, { ReadOnlyEditor } from '../../components/Editor';
import { EditProductFormulationTable } from '../../components/Product/ProductFormulationDetail/EditProductFormulation/EditProductFormulationTable';
import SelectWithPopover from '../../components/Popover/SelectWithPopover';
import { getProductKpi } from '../../slices/productKpis';
import { ActionYoutubeSearchedFor } from 'material-ui/svg-icons';
import { useDispatch } from 'react-redux';
import { EDIT_FORMULATION_DETAILS } from '../../components/DialogComponents';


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
            await dispatch(getComparedFormulationsData(productId, formulationIds, ["kpi","weight", "percentage"]))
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
    data?:any; // WeightDataItem[];
    productKpiData:any[]
}

export const KpiFormulation = (props: AccordianKpiFormulationInterface) => {
    const navigate = useNavigate();
    const { title, id, defaultOpen, data, productId, formulationIds, productKpiData } = props;    
    const dispatch = useAppDispatch();
    const [kpisList, setKpisLists]  = useState<any[]>([]);
    const [selectedKpis, setSelectedKpis] = useState<any[]>([]);
    const [kpiList , setKpiList] = useState<any[]>([]);
    const [fieldErrors, setFieldErrors] = useState<any>({});


    useEffect(()=>{
        const kpisListData = productKpiData?.map((ele:any)=>{
            return {
                kpiName: ele?.name
            }
        }) 

        setKpisLists([...kpisListData])

    }, [productKpiData])

    

    const formulationId = data?.map((item) => item?.formulationId);
    const [isEdit, setIsEdit] = useState<any>(null);
    const [editableData, setEditableData] = useState<any[]>();
    const [weights, setWeights] = useState<{ [key: string]: string }>({});

    useEffect(() => {
      const initialWeights: { [key: string]: string } = {};
      data?.forEach((item: any) => {
        item?.formulationResult?.weight?.forEach((weight: any) => {
            const key = `${item.formulationId}-${weight.ingredient_id}`;
            initialWeights[key] =parseFloat(weight.weight).toFixed(3);;
        });
      });
  
      setWeights(initialWeights);
      AddSelectedKpis(data);
  }, [data]);
  
    
    useEffect(()=>{
        const updatedData = data?.map((item:any) => {
            const existingKpiNames = item.formulationResult.kpi.kpis.map((kpi:any) => kpi.kpi_name);
        
            const allKpiNamesExceptCurrent = data
                ?.filter((currItem:any) => currItem.formulationId !== item.formulationId)
                .map((currItem:any) => currItem.formulationResult.kpi.kpis.map((kpi:any) => kpi.kpi_name))
                .flat();
        
            const uniqueKpiNames = allKpiNamesExceptCurrent?.filter((kpiName:any, index:number, self:any) =>
                index === self.indexOf(kpiName) && !existingKpiNames.includes(kpiName)
            );
            // const newKpis = uniqueKpiNames?.map((kpiName:any) => ({
            //     kpi_name: kpiName,
            //     kpi_id: null,
            //     kpi_lookup_id: null,
            //     kpi_result: null,
            //     kpi_value: null,
            //     observation_log: null,
            //     created_at: null
            // }));
        
            // const updatedKpis = [...item.formulationResult.kpi.kpis, ...newKpis];
            
            const updatedKpis = [...item.formulationResult.kpi.kpis];
        
            const updatedItem = {
                formulationId: item.formulationId,
                formulationName: item.formulationName,
                formulationResult: {
                    kpi: {
                        ...item.formulationResult.kpi,
                        kpis: updatedKpis
                    },
                    weight: Array.isArray(item.formulationResult.weight)
                        ? item.formulationResult.weight
                        : [item.formulationResult.weight],
                        percentage: Array.isArray(item.formulationResult.percentage)
                        ? item.formulationResult.percentage
                        : [item.formulationResult.percentage],
                }
            };
        
            return updatedItem;
        });
        setEditableData(updatedData)
        AddSelectedKpis(data)
    },[data])

    useEffect(() => {
        const kpiNamesSet = new Set();
        if (editableData?.length) {
            editableData?.forEach((ele:any)=>{

                ele?.formulationResult?.kpi?.kpis?.forEach((kpi:any) => {
                    kpiNamesSet.add(kpi.kpi_name);
                });
            })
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

    }, [editableData, kpisList]);


    const AddSelectedKpis = (data:any[]|undefined)=>{
        const kpiNames = Array.from(
            new Set(
                data
                    ?.flatMap((item) => item?.formulationResult?.kpi?.kpis?.map((kpi:any) => kpi?.kpi_name))
                    .filter((kpiName) => kpiName !== undefined)
            )
        );

        setSelectedKpis(kpiNames)
    }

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
    

    const handleInputChange = (value: string, formulationId: number | undefined, label: string, kpiName?:string, type?:string, KpiIndex?:number) => {    
        let AddKpiError = false;
        const updatedData = editableData?.map((item, index) => {
            const HasNewKpi = item?.formulationResult?.kpi?.kpis?.filter((ele:any)=>ele?.kpi_name    == null)
            if (type == "Add" && HasNewKpi?.length){
                AddKpiError = true;
            }
            else if(type == "Add"){
                const data = {
                    "kpi_id": null,
                    "kpi_lookup_id": null,
                    "kpi_name": null,
                    "kpi_result": null,
                    "kpi_value": null,
                    "observation_log": null,
                    "created_at": ""
                }

                const updatedItem = { ...item, formulationResult: { ...item?.formulationResult, kpi: {...item?.formulationResult?.kpi, kpis: [...item?.formulationResult?.kpi?.kpis, data] } } };

                
            
                return updatedItem;
            } else if (type == "kpi_name") {
                const data = [...item?.formulationResult?.kpi?.kpis];
                item?.formulationResult?.kpi?.kpis?.forEach((ele:any, index:number)=>{
                   if (ele?.kpi_name == null ){
                    data[index] = {
                        "kpi_id": null,
                        "kpi_lookup_id": null,
                        "kpi_name": value,
                        "kpi_result": null,
                        "kpi_value": null,
                        "observation_log": null,
                        "created_at": ""
                    }
                   }
                })

                const updatedItem = { ...item, formulationResult: { ...item?.formulationResult, kpi: {...item?.formulationResult?.kpi, kpis: [...data] } } };

                
            
                return updatedItem;
            }
            if (item?.formulationId === formulationId) {
                const updatedKpi = deepCopyKpi(item.formulationResult.kpi);
                
                if (type == "Remove" && Number(KpiIndex) > -1){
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
                    if (fieldErrors?.kpi_name == null && kpidata[KpiIndex]?.kpi_name?.length ) {
                        setFieldErrors({})
                    }  

                } else if (type) {
                    if (kpiName) {

                        updatedKpi[label.toLowerCase()]?.forEach((ele:any)=>{
                            if (ele?.kpi_name === kpiName && type === "kpi_result" ){
                                ele['kpi_result'] = value;
                                if (fieldErrors?.kpi_name == ele?.kpi_name) {
                                    setFieldErrors({})
                                }
                            } else if (ele?.kpi_name === kpiName && type === "observation_log") {
                                ele['observation_log'] = value;
                                if (fieldErrors?.kpi_name == ele?.kpi_name) {
                                    setFieldErrors({})
                                }                        
                            }
                        })
                    } else if (type === "kpi_result") {
                        dispatch(pushAlertMessage({message:"Please Add Kpi Name.", type:"error"}));
                    }
                } else if (label == "Inference" || label == 'Objective') {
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

        if (AddKpiError) {
            dispatch(pushAlertMessage({message:"Please Add Kpi Name.", type:"error"}));
        } else {
            setEditableData(updatedData);
            AddSelectedKpis(updatedData)
        }
        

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
    

     const HandleClick = async (formulation:any, type:string ) => {
        await dispatch(startAnimation())
        setIsEdit({formulation,type})
        openEditProductFormulationModal(EDIT_FORMULATION_DETAILS, {formulation,type,handleInputChange})
        await dispatch(stopAnimation())
    } 

     const openEditProductFormulationModal = (
        configSettings: any,
        data: any,
      ) => {
        const type = data?.type;
        const formulation = data?.formulation;
        const handleInputChange = data?.handleInputChange
        dispatch(
          openDialog({
            config: configSettings,
            options: {
              submit: async (formulationData: any) => {
                return true
              },
              handleInputChange,
              type,
              formulation
              
            },
          })
        );
      };

     const handleSubmitBulkUpdate = async () => {
        
        let formulationsData:Array<any> = [];
        let errorFlag = false;
        let errorMessage = "";
        editableData?.forEach((formulation:any, index:number)=>{
            if (formulation?.formulationId == data?.[index]?.formulationId) {
                let kpisData:any[] = [];

                // Validate formulation name
                if (!formulation?.formulationName?.trim().length) {
                  errorFlag = true;
                  errorMessage = `Formulation Name cannot be empty`;
                  setFieldErrors({ formulationId: formulation?.formulationId, error: "formulationName" });
                } 

                // Validate weights
                formulation?.formulationResult?.weight?.forEach((weight: any) => {
                  if (!weight?.weight?.trim().length) {
                      errorFlag = true;
                      errorMessage = `Weight cannot be empty in ${formulation?.formulationName} Formulation.`;
                      setFieldErrors({ formulationId: formulation?.formulationId, error: "weight" });
                  }
                });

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
                                setFieldErrors({...ele, error : "kpi_name"});
                            }
                            else {
                                if (ele?.kpi_name?.length  && (![1,0].includes(ele?.kpi_result))){
                                    errorFlag = true;
                                    errorMessage = `KPI Result Is Required In ${formulation?.formulationName} Formulation.`
                                    setFieldErrors({...ele, error : "kpi_result", formulationId: formulation?.formulationId});
                                } else if (ele?.kpi_name?.length && (ele?.observation_log === null || String(ele?.observation_log).trim()?.length === 0)) {
                                    errorFlag = true;
                                    errorMessage = `KPI Observation Is Required In ${formulation?.formulationName} Formulation.`;
                                    setFieldErrors({...ele, error : "observation_log", formulationId: formulation?.formulationId});
                                }
                            }
                        // }
                    // }
                })

                switch (true) {
                    case (!formulation?.formulationResult?.kpi?.inference?.length || String(formulation?.formulationResult?.kpi?.inference)?.trim()?.length < 20):
                        errorFlag = true;
                        errorMessage = `Inference must have 20 characters in ${formulation?.formulationName} Formulation.`;
                        setFieldErrors({formulationId: formulation?.formulationId, error : "Inference"});

                        
                        break;
                    case (!formulation?.formulationResult?.kpi?.objective?.length || String(formulation?.formulationResult?.kpi?.objective)?.trim()?.length < 20):
                        errorFlag = true;
                        errorMessage = `Objective must have 20 characters in ${formulation?.formulationName} Formulation.`;
                        setFieldErrors({formulationId: formulation?.formulationId, error : "Objective"});
                        break;
                    default:
                        break;
                }
                

                if((formulation?.formulationResult?.kpi?.inference !== data?.[index]?.formulationResult?.kpi?.inference || formulation?.formulationResult?.kpi?.objective !== data?.[index]?.formulationResult?.kpi?.objective) || kpisData?.length ){
                    const data = {
                    formulationId: formulation?.formulationId,
                    inference : formulation?.formulationResult?.kpi?.inference,
                    objective : formulation?.formulationResult?.kpi?.objective, 
                    kpis: kpisData,
                    formulationName : formulation?.formulationName,
                    weight: formulation?.formulationResult?.weight,
                    percentage: formulation?.formulationResult?.percentage
                    }
                    formulationsData.push(data)
                } else if (formulation?.formulationResult?.kpi?.kpis?.length  == 0) {
                    const data = {
                        formulationId: formulation?.formulationId,
                        inference : formulation?.formulationResult?.kpi?.inference,
                        objective : formulation?.formulationResult?.kpi?.objective, 
                        kpis: [],
                        formulationName : formulation?.formulationName,
                        weight: formulation?.formulationResult?.weight,
                        percentage: formulation?.formulationResult?.percentage
                        }
                        formulationsData.push(data) 
                }
              }
            })
        
        if (errorFlag){
            dispatch(pushAlertMessage({message:errorMessage, type:"error"}));
        } else {
            setFieldErrors({})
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

     const preprocessData = () => {
        const ingredientMap: { [key: string]: any[] } = {};
        const firstFormulationWeight: any = {};
        const firstFormulationPercentage: any = {};
        editableData?.forEach((formulation: any, index: number) => {
            const weightData = formulation.formulationResult.weight || [];
            const percentageData = formulation.formulationResult.percentage || [];
    
            const combinedData:any = {};
    
            weightData.forEach((ingredient: any) => {
              if (!ingredient) return;
              const { ingredient_name, ingredient_id, weight, created_at, total_weight } = ingredient;
              if (ingredient_name && ingredient_id) {
                  const key = `${ingredient_name}_${ingredient_id}`;
                  if (!combinedData[key]) {
                      combinedData[key] = { weight, created_at, total_weight, percentage: null };
                  } else {
                      combinedData[key].weight = weight;
                  }
              }
          });
    
          percentageData.forEach((ingredient: any) => {
            if (!ingredient) return;
            const { ingredient_name, ingredient_id, percentage, created_at } = ingredient;
            if (ingredient_name && ingredient_id) {
                const key = `${ingredient_name}_${ingredient_id}`;
                if (!combinedData[key]) {
                    combinedData[key] = { percentage, created_at, total_weight: null, weight: null };
                } else {
                    combinedData[key].percentage = percentage;
                }
            }
        });
    
            Object.keys(combinedData).forEach(key => {
                const ingredient = combinedData[key];
                const { weight, percentage, created_at, total_weight } = ingredient;
                const numericWeight = weight === null ? "N/A" : parseFloat(weight).toFixed(3);
                const numericPercentage = percentage === null ? "N/A" : parseFloat(percentage).toFixed(3);
    
                if (index === 0) {
                    firstFormulationWeight[key] = numericWeight;
                    firstFormulationPercentage[key] = numericPercentage;
                }
    
                ingredientMap[key] = ingredientMap[key] || [];
                const diff = firstFormulationWeight[key] === undefined || numericWeight === 'N/A' ? '' : (parseFloat(numericWeight) - parseFloat(firstFormulationWeight[key])).toFixed(3);
                const percentageDiff = firstFormulationPercentage[key] === undefined || numericPercentage === 'N/A' ? '' : (parseFloat(numericPercentage) - parseFloat(firstFormulationPercentage[key])).toFixed(3);
    
                ingredientMap[key].push({
                    formulationName: formulation.formulationName,
                    weight: numericWeight,
                    percentage: numericPercentage,
                    // ...(dataKey === 'weight' && { diff }),
                    created_at,
                    total_weight: total_weight
                });
            });
        });
        return ingredientMap;
    };

    const handleFormulationNameChange = (e: React.ChangeEvent<HTMLInputElement>, formulationId: number) => {
      const updatedData = editableData?.map((item) =>
        item.formulationId === formulationId ? { ...item, formulationName: e.target.value } : item
      );
      setEditableData(updatedData);
    };

    const handleWeightChange = (e: React.ChangeEvent<HTMLInputElement>, formulationId: number, ingredient_id: number) => {
      const newWeight = e.target.value;
      const key = `${formulationId}-${ingredient_id}`;
      
      // Update the weights state
      setWeights(prevWeights => ({
          ...prevWeights,
          [key]: newWeight,
      }));
      
      const updatedData = editableData?.map((item) => {
          if (item.formulationId === formulationId) {
              const updatedWeights = item.formulationResult.weight?.map((weight: any) =>
                  weight.ingredient_id === ingredient_id ? { ...weight, weight: newWeight } : weight
              ) || [];
      
              const totalWeight = updatedWeights.reduce((acc: number, weight: any) => acc + parseFloat(weight.weight), 0);
      
              const updatedPercentages = updatedWeights.map((weight: any) => ({
                  ...weight,
                  percentage: ((parseFloat(weight.weight) / totalWeight) * 100).toFixed(3),
              }));
      
              return {
                  ...item,
                  formulationResult: {
                      ...item.formulationResult,
                      weight: updatedWeights,
                      percentage: updatedPercentages,
                  },
              };
          }
          return item;
      });
      setEditableData(updatedData);
  };
    
    
  
    const ingredientMap = preprocessData();

    const isCreatedBiggerMap: { [key: string]: boolean } = {};
    const highLightMap: { [key: string]: boolean } = {};
    Object.keys(ingredientMap).forEach((ingredientKey) => {
        const ingredientItems = ingredientMap[ingredientKey];
        if (ingredientItems.length > 1) {
            for (let i = 1; i < ingredientItems.length; i++) {
                if (ingredientItems[i].weight !== 'N/A' &&
                    ingredientItems[i - 1].weight !== 'N/A' && ingredientItems[i].weight !== ingredientItems[i - 1].weight) {
                    isCreatedBiggerMap[ingredientKey] = true;
                    break;
                }
            }

        }
        if (ingredientItems.length === 1) {
            if (ingredientItems[0].weight !== 'N/A') {
                highLightMap[ingredientKey] = true;
            }

        }
    });
     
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
             {title}{' '}
             <span>
               <img src={Images.PlusPng} alt="" className="plus" />
               <img src={Images.MinusPng} alt="" className="minus" />
             </span>
           </button>
         </h2>
         <div
           id={id}
           className={`accordion-collapse kpi-table collapse ${
             defaultOpen ? 'show' : ''
           }`}
           aria-labelledby="headingOne"
           data-bs-parent="#accordionExample"
         >
           <div className="accordion-body">
             <div className="table-responsive">
               <table
                 style={{ width: '100%' }}
                 className="table formulation-table-update"
               >
                 <thead style={{ textAlign: 'center'}}  >
                   <tr style={{ backgroundColor: '#F4F5F7' }}>
                     <th rowSpan={2}>Ingredients</th>
                     {editableData?.map((formulation) => (
                          <th colSpan={2} key={formulation.formulationId}>
                             <input
                              type="text"
                              value={formulation.formulationName}
                              onChange={(e) => handleFormulationNameChange(e, formulation.formulationId)}
                            />
                          </th>
                      ))}
                   </tr>
                   <tr style={{ backgroundColor: '#F4F5F7' }}>
                     {editableData?.map((weight, index) => (
                       <>
                         <th>Percentage</th>
                         <th style={{ textAlign: 'center' }}>Weight</th>
                       </>
                     ))}
                   </tr>
                 </thead>
                 <tbody style={{ textAlign: 'center'}}>
                   {Object.keys(ingredientMap).map((ingredientKey, index) => {
                     const total_weight =
                       ingredientMap[ingredientKey][index]?.total_weight || '-';
                     const [ingredientName] = ingredientKey.split('_');
                     const isCreatedBigger =
                       isCreatedBiggerMap[ingredientKey] || false;
                     const isDifferenceNA =
                       highLightMap[ingredientKey] || false;
                     const rowStyle = isCreatedBigger
                       ? {
                           backgroundColor: 'rgb(231 165 165)',
                           borderColor: 'white',
                           fontWeight: 'bold',
                         }
                       : {};
                     const rowStyles = isDifferenceNA
                       ? {
                           backgroundColor: 'rgba(220, 53, 69, 0.16)',
                           borderColor: 'white',
                           fontWeight: 'bold',
                         }
                       : {};
                     const commonCellStyle = Object.keys(rowStyles).length
                       ? rowStyles
                       : rowStyle;
                     return (
                       <tr key={ingredientKey}>
                         <td style={commonCellStyle}>{ingredientName}</td>
                         {editableData?.map((formulation, index) => {
                           const dataSet = ingredientMap[ingredientKey].find(
                             (item) =>
                               item.formulationName ===
                               formulation.formulationName
                           );
                           const ingredientId = formulation.formulationResult.weight.find(
                            (weight:any) => weight.ingredient_name === ingredientName
                          )?.ingredient_id;
                          const key = `${formulation.formulationId}-${ingredientId}`;
                           return (
                            <React.Fragment key={formulation.formulationId}>
                              <td style={commonCellStyle}>{dataSet ? 
                                <input
                                  type="text"
                                  value={dataSet.percentage}
                                  disabled={true}
                                /> : 'N/A'}</td>
                              <td style={commonCellStyle}>
                                {dataSet ? (
                                  <>
                                    <input
                                        type="text"
                                        value={weights[key] || ''}
                                        step="0.001"
                                        onInput={(e) => {
                                          const value = e.currentTarget.value;
                                          if (value.includes('.') && value.split('.')[1].length > 3) {
                                              e.currentTarget.value = parseFloat(value).toFixed(3);
                                          }
                                      }}
                                        onChange={(e) => handleWeightChange(e, formulation.formulationId, ingredientId)}
                                    />
                                    {formulation.formulationId > 0 && dataSet && dataSet.diff ? (
                                      <sup
                                        className={`${
                                          Number(dataSet.diff) === 0.0 ? 'comparisonDifference' : ''
                                        } `}
                                      >
                                        {Number(dataSet.diff) < 0 ? dataSet.diff : `+ ${dataSet.diff}`}
                                      </sup>
                                    ) : null}
                                  </>
                                ) : (
                                  'N/A'
                                )}
                              </td>
                            </React.Fragment>
                          );
                         })}
                       </tr>
                     );
                   })}
                  <tr>
                    <td>Total Weight</td>
                    {editableData?.map((formulation) => {
                      const weightArray = formulation.formulationResult?.weight;
                      const totalWeight = Array.isArray(weightArray)
                        ? weightArray.reduce((acc: any, item: any) => acc + parseFloat(item?.weight || 0), 0)
                        : 0;
                      return (
                        <React.Fragment key={formulation.formulationId}>
                          <td></td>
                          <td align="center">{totalWeight.toFixed(3)}</td>
                        </React.Fragment>
                      );
                    })}
                  </tr>
                 </tbody>
               </table>
               <hr></hr>
               <table
                 style={{ width: '100%' }}
                 className="table formulation-table-update"
               >
                 <thead>
                   <tr>
                     <th></th>
                     {formulationId?.map(
                       (
                         formulationName: any,
                         index: React.Key | null | undefined
                       ) => {
                         const formulation = data?.find(
                           (item: ActionYoutubeSearchedFor) =>
                             item?.formulationId === formulationName
                         );
                         return (
                           <th key={index} colSpan={selectedKpis.length + 3}>
                             {formulation?.formulationName}
                           </th>
                         );
                       }
                     )}
                   </tr>
                 </thead>
                 <tbody>
                   {['Objective', 'Inference', 'KPIs', ...selectedKpis].map(
                     (label) => (
                       <>
                         <tr key={label}>
                           {label == null ? (
                             <td>
                               <KpiSelector
                                 kpi_name={label}
                                 index={''}
                                 formulationId={''}
                                 kpiList={kpiList}
                                 handleInputChange={handleInputChange}
                                 fieldErrors={fieldErrors}
                               />
                             </td>
                           ) : (
                             <td>{label}</td>
                           )}

                           {editableData?.length &&
                             editableData?.map((item) =>
                               label == 'KPIs' ? (
                                 <td
                                   colSpan={selectedKpis.length + 3}
                                   style={{ textAlign: 'center' }}
                                 >
                                   <div
                                     style={{
                                       display: 'flex',
                                       justifyContent: 'space-between',
                                       alignItems: 'center',
                                     }}
                                   >
                                     <div>Kpi Result</div>
                                     <div
                                       style={{
                                         paddingLeft: '35px',
                                         paddingRight: '10px',
                                       }}
                                     >
                                       Observation Log
                                     </div>
                                     <div>Actions</div>
                                   </div>
                                   {/* {"Kpi Result / Observation Log"} */}
                                 </td>
                               ) : // selectedKpis.map((kpiName) => {
                               //     const kpi = item?.formulationResult?.kpi?.kpis?.find((k) => k.kpi_name === kpiName);
                               //     return (
                               //         <td key={`${item.formulationId}-${kpiName}-${label.toLowerCase()}`}>
                               //             {label === 'KPI' ? kpiName : (kpi ? (label === 'KPI Value' ? kpi.kpi_value : kpi.kpi_result ? Number(kpi.kpi_result) === 1 ? 'Pass' : 'Fail' : '-') : '-')}
                               //         </td>
                               //     );
                               // })

                               [...selectedKpis].includes(label) ? (
                                 <td
                                   colSpan={selectedKpis.length + 3}
                                   key={`${
                                     item.formulationId
                                   }-${label?.toLowerCase()}`}
                                 >
                                   {item?.formulationResult?.kpi?.kpis?.length
                                     ? item?.formulationResult?.kpi?.kpis?.map(
                                         (ele: any, index: number) => {
                                           return (
                                             <>
                                               {ele?.kpi_name == label ? (
                                                 <>
                                                   <div
                                                     style={{
                                                       display: 'flex',
                                                       alignItems: 'center',
                                                       justifyContent:
                                                         'space-between',
                                                     }}
                                                   >
                                                     <Select
                                                       value={ele?.kpi_result}
                                                       name="kpi_result"
                                                       onChange={(e) =>
                                                         handleInputChange(
                                                           e.target.value,
                                                           +item?.formulationId,
                                                           'kpis',
                                                           ele?.kpi_name,
                                                           'kpi_result'
                                                         )
                                                       }
                                                       required={true}
                                                       disabled={false}
                                                       options={[
                                                         {
                                                           label: 'Pass',
                                                           value: 1,
                                                         },
                                                         {
                                                           label: 'Fail',
                                                           value: 0,
                                                         },
                                                       ]}
                                                       menuPosition={true}
                                                       className={`single-form-select bulk-formulation-input ${
                                                         fieldErrors?.error ==
                                                           'kpi_result' &&
                                                         fieldErrors?.formulationId ==
                                                           item.formulationId &&
                                                         fieldErrors?.kpi_name ==
                                                           ele?.kpi_name
                                                           ? 'error'
                                                           : ''
                                                       }`}
                                                     />

                                                     <input
                                                       type="text"
                                                       value={
                                                         ele?.observation_log
                                                       }
                                                       style={{
                                                         width: 'auto',
                                                         marginBottom: '2px',
                                                         marginTop: '2px',
                                                         marginLeft: '5px',
                                                         marginRight: '5px',
                                                       }}
                                                       placeholder={
                                                         'Enter Observation Log'
                                                       }
                                                       className={`bulk-formulation-input ${
                                                         fieldErrors?.error ==
                                                           'observation_log' &&
                                                         fieldErrors?.formulationId ==
                                                           item.formulationId &&
                                                         fieldErrors?.kpi_name ==
                                                           ele?.kpi_name
                                                           ? 'error'
                                                           : ''
                                                       }`}
                                                       onChange={(e) =>
                                                         handleInputChange(
                                                           e.target.value,
                                                           +item?.formulationId,
                                                           'kpis',
                                                           ele?.kpi_name,
                                                           'observation_log'
                                                         )
                                                       }
                                                     />

                                                     <div className="form-check">
                                                       {ele.length === 1 ? (
                                                         '-'
                                                       ) : (
                                                         <i
                                                           className="fa fa-trash hand"
                                                           onClick={() => {
                                                             handleInputChange(
                                                               '',
                                                               +item?.formulationId,
                                                               'kpis',
                                                               undefined,
                                                               'Remove',
                                                               index
                                                             );
                                                           }}
                                                           aria-hidden="true"
                                                         ></i>
                                                       )}
                                                     </div>
                                                   </div>
                                                 </>
                                               ) : null}
                                             </>
                                           );
                                         }
                                       )
                                     : null}
                                 </td>
                               ) : label === 'Observation Log' ? (
                                 selectedKpis?.map((kpiName) => {
                                   const kpi =
                                     item?.formulationResult?.kpi?.kpis?.find(
                                       (k: any) => k.kpi_name === kpiName
                                     );
                                   return (
                                     <td
                                       key={`${
                                         item?.formulationId
                                       }-${kpiName}-${label.toLowerCase()}`}
                                       className="compareObjInfTextUpdate"
                                     >
                                       <Tooltip
                                         title={kpi?.observation_log || ''}
                                       >
                                         <span className="compareObjInfTextUpdate">
                                           {kpi?.observation_log || ''}
                                         </span>
                                       </Tooltip>
                                     </td>
                                   );
                                 })
                               ) : (
                                 <td
                                   colSpan={selectedKpis.length + 3}
                                   key={`${
                                     item.formulationId
                                   }-${label?.toLowerCase()}`}
                                 >
                                   {label === 'Objective' ? (
                                     <div className="">
                                       <div
                                         className=""
                                         style={{
                                           display: 'flex',
                                           justifyContent: 'flex-end',
                                         }}
                                       >
                                         <i
                                           className="fas fa-edit cursor-pointer"
                                           onClick={() =>
                                             HandleClick(item, 'Objective')
                                           }
                                         ></i>
                                       </div>

                                       <Tooltip
                                         title={
                                           item?.formulationResult?.kpi
                                             ?.objective || ''
                                         }
                                       >
                                         <span className="compareObjInfTextUpdate">
                                           {htmlToText(
                                             item?.formulationResult?.kpi
                                               ?.objective || '-'
                                           )}
                                         </span>
                                       </Tooltip>
                                     </div>
                                   ) : (
                                     <div>
                                       <div
                                         className=""
                                         style={{
                                           display: 'flex',
                                           justifyContent: 'flex-end',
                                         }}
                                       >
                                         <i
                                           className="fas fa-edit cursor-pointer"
                                           onClick={() =>
                                             HandleClick(item, 'Inference')
                                           }
                                         ></i>
                                       </div>

                                       <Tooltip
                                         title={
                                           item?.formulationResult?.kpi
                                             ?.inference || ''
                                         }
                                       >
                                         <span className="compareObjInfTextUpdate">
                                           {htmlToText(
                                             item?.formulationResult?.kpi
                                               ?.inference || '-'
                                           )}
                                         </span>
                                       </Tooltip>
                                     </div>
                                   )}
                                 </td>
                               )
                             )}
                         </tr>
                       </>
                     )
                   )}
                 </tbody>
               </table>
             </div>

             <div className="mt-2">
               <button
                 className="btn-primary ms-1 mb-2"
                 onClick={() =>
                   handleInputChange('', undefined, 'kpis', undefined, 'Add')
                 }
               >
                 {' '}
                 <i className="fa-duotone fa-plus"></i>Add
               </button>
             </div>
           </div>
         </div>

         <div
           style={{
             display: 'flex',
             justifyContent: 'end',
             paddingLeft: '20px',
             paddingRight: '20px',
           }}
         >
           <button
             className="btn-primary ms-3 mb-2"
             onClick={() => {
               handleSubmitBulkUpdate();
             }}
           >
             Bulk Update formulations
           </button>
         </div>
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
                                                <td className="text-center" colSpan={10}>{"No Data Found!"}</td>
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
    const {kpi_name, index, formulationId, kpiList, handleInputChange, fieldErrors} = props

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
            menuPosition={true}
            className={`single-form-select ${fieldErrors?.error == "kpi_name" && fieldErrors?.kpi_name == null ? 'error' : ''
        }`}
            /> 
        </>
    )
}


export const EditFormulationEditorModal = (props:any) => {
    const {formulation, title, handleInputChange, type, close} = props;
    const valueType = type?.toLowerCase()
    const [editValue, setEditValue] = useState<String>(formulation?.formulationResult?.kpi[valueType])

    

    
    const dispatch = useAppDispatch()
    const openAddProductFormulationModal = (
        configSettings: any,
        editGroup: any
      ) => {
        dispatch(
          openDialog({
            config: configSettings,
            options: {
              submit: async (formulationData: any) => {
                return true
              }
            },
          })
        );
      };

      const onClickHandle = async ()=>{
        const validate = ValidationFunc(editValue);
        if (!validate) {
            await dispatch(startAnimation())
            handleInputChange(editValue, +formulation?.formulationId,type);
            close()
            await dispatch(stopAnimation())

        }else {
            dispatch(pushAlertMessage({message:`${type} must have 20 characters in ${formulation?.formulationName} Formulation.`, type:"error"}));
        }
      }

      const ValidationFunc = (value:string|any)=>{
        if (value?.trim()?.length < 20 ){
            return true;
        } else {
            return false
        }
      }
      

    return (
        <>
         <div>
        <h4 className="d-flex align-items-center">
          {`Edit Formulation Details`}
        </h4>
      </div>
        <TinyMCEEditor
            value={editValue}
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
            onEditorChange={(e:any)=>{setEditValue(e)}}
          
        />

        <div className='mt-2' style={{display:"flex", justifyContent:"flex-end"}}>
            <button className='btn-primary' onClick={()=>onClickHandle()}>Save</button>
        </div>

        </>

    )
}