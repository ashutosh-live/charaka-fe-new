import * as Images from '../../assets/images';
import _, { set } from 'lodash';

import { useAppSelector, useAppDispatch } from '../../hooks';

import React, { useEffect, useState, useRef } from 'react';
import { S3ProductFormulationImage, generatePDF,Camelize } from '../../helper';
import { useLocation } from "react-router-dom";
import { getComparedFormulationsData, GetProductFormulations, SaveComparedformulation, setComparedFormulationList, startAnimation, stopAnimation, UpdateProductFormulation, UpdateProductFormulationStatus,openDialog,closeDialog,formulationWorkflowStatusInterface,formulationWorkflowStatus } from '../../slices';
import { Tooltip } from '@mui/material';
import Select from '../../components/Select';
import { getProductTeamMembersByProductId } from '../../slices/productTeamMembers';
import { FormulationInterface } from '../../components/DialogComponents/AddFormulationStatus';
import {  Formulation_Status } from '../../components/DialogComponents';
import { addNotification } from '../../slices/notifications';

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
    weight: string | any
}
interface percentageResults {
    created_at: string;
    ingredient_id: number;
    ingredient_name: string;
    weight: string
}
interface formulationResult {
    kpi?: comparisonResult;
    weight?: weightResults | any;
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
    total_weight: string;
    formulationName: string;
    weight?: string;
    percentage?: string;
    created_at?: string;
    diff?:string
}
interface AppState {
    formulation: number[];
    productId: number;
    checkboxes: any
}
interface CheckboxState {
    [checkboxName: string]: null | string;
}

export const ComparisonFormulation = () => {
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

    const [productFormulationList, setProductFormulationList] = useState<Array<any>>([])

    const [isTeamMemberUser, setIsTeamMemberUser] = useState<boolean>(false);

    const downloadRef = useRef(null);

    const { data } = useAppSelector(
        (state) => state.searchReplacement.comparedFormulationList
    );

    const productFormulationListData = useAppSelector(
        (state) => state.searchReplacement.productFormulationList
    );

    const productTeamMemberData = useAppSelector(
        (state) => state.productTeamMembers.teamMemberData
      );

    const currentUser = useAppSelector((state) => state.auth.userDetails);
    
    useEffect(()=>{
        if (productTeamMemberData?.length){
            productTeamMemberData?.forEach((memberData:any)=>{
                if(memberData?.user_id == currentUser?.id) {
                    setIsTeamMemberUser(true)
                }
            })
        }
    },[productTeamMemberData])

    useEffect(()=>{
        async function getData(){
            await dispatch(startAnimation());
            await dispatch(getProductTeamMembersByProductId(productId));
            if (productFormulationListData?.length == 0){
                await dispatch(GetProductFormulations(productId));
            }
            await dispatch(stopAnimation())
        }
        getData()
    }, [])

    useEffect(()=>{
        // if (productFormulationListData?.length && !productFormulationList?.length){
            const FormulationsData = productFormulationListData?.filter((formulation:any)=>{
                if(formulationIds?.includes(formulation?.formulationId)){
                    return formulation;
                }
            })
            console.log("FormulationsData:::::", FormulationsData);
            
            setProductFormulationList(FormulationsData)
        // }
    },[productFormulationListData])
    
    
    useEffect(() => {
        async function GetComparedFormulationData() {
            const keysWithValues = Object.keys(checkboxes).filter((key: any) => checkboxes[key] !== null);
            if (keysWithValues.length > 0) {
                await dispatch(startAnimation())
                await dispatch(setComparedFormulationList([]))
                await dispatch(getComparedFormulationsData(productId, formulationIds, keysWithValues))
                await dispatch(stopAnimation())
            }
        }
        if (formulationIds && formulationIds.length > 0) {
            GetComparedFormulationData()
        }
    }, [checkboxes])

    const handleChange = (key: string) => {
        setCheckboxes((prevCheckboxes) => {
            const updatedCheckboxes = { ...prevCheckboxes };
            updatedCheckboxes[key] = updatedCheckboxes[key] === key ? null : key;
            if (key === 'weight' && updatedCheckboxes['weight'] === null && updatedCheckboxes['percentage'] === "percentage") {
                updatedCheckboxes['percentage'] = null;
            }
            else if (key === 'weight' && updatedCheckboxes['weight'] === key) {
                updatedCheckboxes['percentage'] = "percentage";
            }
            return updatedCheckboxes;
        });
    };
    const handleSubmit = async (e: React.MouseEvent<HTMLButtonElement>) => {
        e.preventDefault()
        const comparedFormulations = Object.keys(checkboxes).filter((key: any) => checkboxes[key] !== null);
        await dispatch(startAnimation())
        await dispatch(SaveComparedformulation(productId, formulationIds, comparedFormulations, comparisonName))
        await dispatch(stopAnimation())

    }
    const keysWithValues = Object.keys(checkboxes).filter((key: any) => checkboxes[key] !== null);

    const handlePdfDownload = async () => {
        let element: any = downloadRef?.current;
        openAllAccordions(element);
        const generatedPDF = await generatePDF([element], 20);
        const blobPDF = new Blob([generatedPDF], { type: 'application/pdf' });
        createDownloadLink(blobPDF);
    };

    const openAllAccordions = (element:any) => {
        const accordionItems = element.querySelectorAll('.accordion-item');
        accordionItems.forEach((item: any) => {
            const toggleButton = item.querySelector('.accordion-button');
            const collapseTargetId = toggleButton?.getAttribute('data-bs-target');
            const collapseTarget = element.querySelector(collapseTargetId);
            if (collapseTarget && !collapseTarget.classList.contains('show')) {
                toggleButton?.click();
            }
        });
    };
    
    const createDownloadLink = (blob: Blob) => {
        const link = document.createElement('a');
        link.href = URL.createObjectURL(blob);
        link.download = 'compared-formulation.pdf';
        document.documentElement.appendChild(link);
        link.click();
        document.documentElement.removeChild(link);
    };

    return (
        <>
            {formulationIds?.length > 0 ?
                <div className="main-section">
                    <div className="container-fluid">
                        <div className="inner-section comparision-sec">
                            <div className="">
                                <h2 className="mt-0">Compared Formulations</h2>
                                <div className="text-end">
                                    <button className="btn btn-primary" onClick={handlePdfDownload}>
                                        Download Report
                                    </button>
                                </div>
                                <div className='row'>
                                    <div className='col-md-6 col-lg-6 col-sm-12'>
                                        <div className='custom-input me-4 d-flex align-items-center'>
                                            <div className="form-outline formInput me-3">
                                                <label className="form-label fmtBold">Comparison Name<span className="text-danger m-lg-1">*</span></label>

                                                <div className="formulationName ">
                                                    <input type="text" id="comparisonName" name="comparisonName" className="form-control mb-2" onChange={(e) => setComaprisonName(e.target.value)} />
                                                </div>
                                            </div>
                                            <div className='mt-4'>
                                                <button className="btn btn-primary save-btn" disabled={!keysWithValues.length || !comparisonName} onClick={handleSubmit}>Save</button>
                                            </div>
                                        </div>
                                    </div>
                                    <div className='col-md-6 col-lg-6 col-sm-12'>
                                        <div className='funtion-tabs pt-4'>
                                            <div className="formulation-list">
                                                <ul className="list-inline">
                                                    <li className="list-inline-item">
                                                        <div className="inner-box">
                                                            <input type="checkbox" name="weight"
                                                                checked={checkboxes['weight'] !== null}
                                                                onChange={() => handleChange('weight')} />
                                                            <label>weight & percentage</label>
                                                        </div>

                                                    </li>                                                    
                                                    <li className="list-inline-item">
                                                        <div className="inner-box">
                                                            <input type="checkbox" name="kpi" checked={checkboxes['kpi'] !== null}
                                                                onChange={() => handleChange('kpi')} />
                                                            <label>KPI</label>
                                                        </div>
                                                    </li>
                                                    <li className="list-inline-item">
                                                        <div className="inner-box">
                                                            <input type="checkbox" name="image"
                                                                checked={checkboxes['image'] !== null}
                                                                onChange={() => handleChange('image')}
                                                            />
                                                            <label>images</label>
                                                        </div>
                                                    </li>
                                                    <li className="list-inline-item">
                                                        <div className="inner-box">
                                                            <input type="checkbox" name="video"
                                                                checked={checkboxes['video'] !== null}
                                                                onChange={() => handleChange('video')}
                                                            />
                                                            <label>videos</label>
                                                        </div>
                                                    </li>
                                                </ul>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                                <div className='d-flex mb-4 align-items-center justify-content-between'>


                                </div>
                            </div>
                            <div ref={downloadRef} className="">
                                <div className="row">
                                    <div className="col-sm-12">
                                        <div className="accordion" id="accordionExample">
                                        
                                        {
                                            isTeamMemberUser ? (
                                                <FormulationUpdate
                                                    title={"Update Fromulation"}
                                                    hide={false}
                                                    defaultOpen={true}
                                                    id={"accordion-item-0"}
                                                    productId={productId}
                                                    setFunctionComponent={() => { }}
                                                    active_function={null}
                                                    data={productFormulationList}
                                                    
                                                />
                                            ) : ""
                                        }

                                            {
                                                checkboxes?.weight == 'weight' || checkboxes?.percentage == 'percentage'
                                                    ?
                                                    <AccordionItem
                                                        title={checkboxes?.weight === 'weight' ? 'Weight & Percentage' : 'Percentage'}
                                                        hide={false}
                                                        defaultOpen={true}
                                                        id={"accordion-item-1"}
                                                        weightData={data}
                                                        setFunctionComponent={() => { }}
                                                        active_function={null}
                                                        dataKey={checkboxes?.weight == 'weight' ? 'weight' : 'percentage'}
                                                    /> : ''
                                            }

                                            {
                                                checkboxes?.image == 'image' ?
                                                    <AccortionItemFormulationFiles title={"Images"}
                                                        hide={false}
                                                        defaultOpen={true}
                                                        id={"accordion-item-2"}
                                                        weightData={data}
                                                        setFunctionComponent={() => { }}
                                                        active_function={null}
                                                    /> : ''
                                            }

                                            {
                                                checkboxes?.kpi == 'kpi' ?
                                                    <AccordianKpiFormulation title={"KPI"}
                                                        hide={false}
                                                        defaultOpen={true}
                                                        id={"accordion-item-3"}
                                                        data={data}
                                                        setFunctionComponent={() => { }}
                                                        active_function={null}
                                                    /> : ''

                                            }

                                            {
                                                checkboxes?.video == 'video' ?

                                                    <AccortionItemFormulationVideo title={"Videos"}
                                                        hide={false}
                                                        defaultOpen={true}
                                                        id={"accordion-item-4"}
                                                        data={data}
                                                        setFunctionComponent={() => { }}
                                                        active_function={null}
                                                    /> : ''
                                            }

                                        </div>
                                    </div>
                                </div>
                            </div>
                            {/* <div className="col-sm-12 mt-2 d-flex justify-content-end w-100 align-items-center flex-wrap">
                                <button className="btn btn-primary save-btn" disabled={!keysWithValues.length || !comparisonName } onClick={handleSubmit}>Save</button>
                            </div> */}

                        </div>
                    </div>
                </div>
                :
                <div className="main-section">
                    <div className="container-fluid">
                        <div className="inner-section comparision-sec">
                            <h2 className="mt-0">Compared Formulations</h2>
                            <div className="col-12 text-center">
                                <h3>No Data Found</h3>
                            </div>
                        </div>
                    </div>
                </div>}
        </>
    );
};


interface AccordionItemPropsInterface {
    setFunctionComponent: Function;
    title: string;
    active_function: string | null;
    id: string;
    hide?: boolean;
    defaultOpen?: boolean;
    data?: WeightDataItem[],
    dataKey?: any
}

export const AccordionItem = (props: AccordionItemPropsInterface) => {
    const { hide, title, id, defaultOpen, weightData, dataKey } = props;
    if ((hide) || (!weightData || weightData.length === 0)) return null;

  const [selectedOption, setSelectedOption] = useState<any>(3);

  const option: any = [
    {
      label: 'Percentage',
      value: 1,
    },
    {
      label: 'Weight',
      value: 2,
    },
    {
      label: 'Both',
      value: 3,
    },
  ];

  const handleSelect = (event: any) => {
    setSelectedOption(event.target.value);
    console.log('🚀 ~ handleSelect ~ event.target.value:', event.target.value);
  };

    // const preprocessData = () => {
    //     const ingredientMap: { [key: string]: IngredientItem[] } = {};
    //     const firstFormulationWeight: any = {};
    //     const firstFormulationPercentage: any = {};

    //     weightData.forEach((formulation: any, index: number) => {
    //         formulation?.formulationResult?.[dataKey]?.forEach((ingredient: any) => {
    //             const { ingredient_name, ingredient_id, [dataKey]: value, created_at, total_weight } = ingredient;
    //             const key = `${ingredient_name}_${ingredient_id}`;
    //             const numericValue = value === null ? "N/A" : (dataKey === 'weight' ? parseFloat(value).toFixed(3) : value);

    //             if (index === 0) {
    //                 firstFormulationWeight[key] = numericValue;
    //             }

    //             ingredientMap[key] = ingredientMap[key] || [];
    //             const diff = firstFormulationWeight[key] === undefined || numericValue=='N/A' ? '' : (numericValue - parseFloat(firstFormulationWeight[key])).toFixed(3);
    //             ingredientMap[key].push({
    //                 formulationName: formulation.formulationName,
    //                 weight: numericValue,
    //                 ...(dataKey === 'weight' && { diff }),
    //                 created_at,
    //                 total_weight: total_weight
    //             });
    //         });
    //         // debugger
    //         if(dataKey == "weight"){
    //             formulation.formulationResult?.["percentage"]?.forEach((ingredient: any) => {
    //                 const { ingredient_name, ingredient_id, ["percentage"]: value, created_at, total_weight } = ingredient;
    //             })
    //         }
    //     });
    //     return ingredientMap;
    // };

    const preprocessData = () => {
        const ingredientMap: { [key: string]: any[] } = {};
        const firstFormulationWeight: any = {};
        const firstFormulationPercentage: any = {};
    
        weightData.forEach((formulation: any, index: number) => {
            const weightData = formulation.formulationResult.weight || [];
            const percentageData = formulation.formulationResult.percentage || [];
    
            const combinedData:any = {};
    
            weightData.forEach((ingredient: any) => {
                const { ingredient_name, ingredient_id, weight, created_at, total_weight } = ingredient;
                const key = `${ingredient_name}_${ingredient_id}`;
                if (!combinedData[key]) {
                    combinedData[key] = { weight, created_at, total_weight, percentage: null };
                } else {
                    combinedData[key].weight = weight;
                }
            });
    
            percentageData.forEach((ingredient: any) => {
                const { ingredient_name, ingredient_id, percentage, created_at } = ingredient;
                const key = `${ingredient_name}_${ingredient_id}`;
                if (!combinedData[key]) {
                    combinedData[key] = { percentage, created_at, total_weight: null, weight: null };
                } else {
                    combinedData[key].percentage = percentage;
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
                    ...(dataKey === 'weight' && { diff }),
                    created_at,
                    total_weight: total_weight
                });
            });
        });
        return ingredientMap;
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
        className={`accordion-collapse collapse ${defaultOpen ? 'show' : ''}`}
        aria-labelledby="headingOne"
      >
        <div className="accordion-body">
          <div className="col-sm-2 p-2">
            <Select
              value={selectedOption}
              name="weight-percentage"
              onChange={handleSelect}
              options={option}
              className={`single-form-select`}
            />
          </div>
          <div className="table-responsive">
            <div className="table-responsive">
                <table className="table weight-table">
                    <thead>
                    <tr style={{ backgroundColor: '#F4F5F7' }}>
                        <th rowSpan={2}>Ingredients</th>
                        {weightData.map((formulation) => (
                        <th colSpan={selectedOption === 3 ? 2 : 1} key={formulation.formulationId}>
                            {formulation.formulationName}
                        </th>
                        ))}
                    </tr>
                    <tr style={{ backgroundColor: '#F4F5F7' }}>
                        {weightData.map((weight, index) => (
                        <>
                            {(selectedOption === 2 || selectedOption === 3) && (
                            <th style={{ textAlign: 'center' }}>Weight</th>
                            )}
                            {(selectedOption === 1 || selectedOption === 3) && (
                            <th style={{ textAlign: 'center' }}>Percentage</th>
                            )}
                        </>
                        ))}
                    </tr>
                    </thead>
                    <tbody>
                    {Object.keys(ingredientMap).map((ingredientKey, index) => {
                        const total_weight =
                        ingredientMap[ingredientKey][index]?.total_weight || '-';
                        const [ingredientName] = ingredientKey.split('_');
                        const isCreatedBigger =
                        isCreatedBiggerMap[ingredientKey] || false;
                        const isDifferenceNA = highLightMap[ingredientKey] || false;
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
                            {weightData.map((formulation, index) => {
                            const dataSet = ingredientMap[ingredientKey].find(
                                (item) =>
                                item.formulationName ===
                                formulation.formulationName
                            );
                            return (
                                <>
                                {(selectedOption === 2 ||
                                    selectedOption === 3) && (
                                    <td
                                    key={`${formulation.formulationId}-weight`}
                                    style={commonCellStyle}
                                    >
                                    {dataSet ? (
                                        <>
                                        {dataSet.weight}
                                        {index > 0 && dataSet && dataSet.diff ? (
                                            <sup
                                            className={`${
                                                Number(dataSet.diff) === 0.0
                                                ? 'comparisonDifference'
                                                : ''
                                            }`}
                                            >
                                            {' '}
                                            {Number(dataSet.diff) < 0
                                                ? dataSet.diff
                                                : `+ ${dataSet.diff}`}
                                            </sup>
                                        ) : null}
                                        </>
                                    ) : (
                                        'N/A'
                                    )}
                                    </td>
                                )}
                                {(selectedOption === 1 ||
                                    selectedOption === 3) && (
                                    <td
                                    key={`${formulation.formulationId}-percentage`}
                                    style={commonCellStyle}
                                    >
                                    {dataSet ? dataSet.percentage : 'N/A'}
                                    </td>
                                )}
                                </>
                            );
                            })}
                        </tr>
                        );
                    })}
                    {(selectedOption === 2 || selectedOption === 3) && (
                        <tr>
                        <td>Total Weight</td>
                        {weightData.map((formulation) => {
                            let totalWeight = 0;
                            formulation.formulationResult.weight.map((item:any) => {
                            totalWeight += parseFloat(item.weight);
                            });
                            console.log('Selected option', selectedOption);

                            return (
                            <>
                                <td align="center" key={formulation.formulationId}>
                                {totalWeight}
                                </td>
                                {selectedOption === 3 && (
                                <td
                                    align="left"
                                    key={`${formulation.formulationId}-empty`}
                                />
                                )}
                            </>
                            );
                        })}
                        </tr>
                    )}
                    </tbody>
                </table>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

interface AccordionItemPropsInterface {
    setFunctionComponent: Function;
    title: string;
    active_function: string | null;
    id: string;
    hide?: boolean;
    defaultOpen?: boolean;
    weightData?: WeightDataItem[]
}

export const AccortionItemFormulationFiles = (props: AccordionItemPropsInterface) => {
    const { hide, title, id, defaultOpen, weightData } = props;
    if ((hide)) return null;


    return (
        <div className="accordion-item">
            <h2 className="accordion-header" id="headingOne">
                <button className={`accordion-button ${!defaultOpen ? "collapsed" : ""}`} type="button"
                    data-bs-toggle="collapse"
                    data-bs-target={`#${id}`}
                    aria-expanded="true"
                    aria-controls={id}>
                    {title} <span><img src={Images.PlusPng} alt="" className='plus' /><img src={Images.MinusPng} alt="" className='minus' /></span>
                </button>
            </h2>
            <div id={id} className={`accordion-collapse collapse ${defaultOpen ? "show" : ""}`}
                aria-labelledby="headingOne" >
                <div className="accordion-body">
                    <div className="table-responsive">
                        <div className="table-responsive">
                            <table className="table">
                                <thead>
                                    <tr>
                                        {weightData &&
                                            weightData.length > 0 &&
                                            weightData.map((item) => (
                                                <th key={item.formulationId} className='text-center'>{item.formulationName}</th>
                                            ))}
                                    </tr>
                                </thead>
                                <tbody>
                                    <tr>
                                        {weightData &&
                                            weightData.length > 0 &&
                                            weightData.map((item) => (
                                                <td key={item.formulationId} className='text-center'>
                                                    {item?.formulationResult?.image?.length > 0 ? item?.formulationResult?.image?.map((file: any, index: number) => (
                                                        <div className='d-flex justify-content-center mb-4'>
                                                            <S3ProductFormulationImage
                                                                key={index}
                                                                image={file}
                                                                src={Images.ImageFile}
                                                                className="document-image w-auto me-3"
                                                            />
                                                        </div>
                                                    )) : 'N/A'}
                                                </td>
                                            ))}
                                    </tr>
                                </tbody>
                            </table>

                        </div>
                    </div>
                </div>
            </div>
        </div>
    )
}
export const AccortionItemFormulationVideo = (props: AccordionItemPropsInterface) => {
    const { hide, title, id, defaultOpen, data } = props;
    if ((hide)) return null;


    return (
        <div className="accordion-item">
            <h2 className="accordion-header" id="headingOne">
                <button className={`accordion-button ${!defaultOpen ? "collapsed" : ""}`} type="button"
                    data-bs-toggle="collapse"
                    data-bs-target={`#${id}`}
                    aria-expanded="true"
                    aria-controls={id}>
                    {title} <span><img src={Images.PlusPng} alt="" className='plus' /><img src={Images.MinusPng} alt="" className='minus' /></span>
                </button>
            </h2>
            <div id={id} className={`accordion-collapse collapse ${defaultOpen ? "show" : ""}`}
                aria-labelledby="headingOne" >
                <div className="accordion-body">
                    <div className="table-responsive">
                        <div className="table-responsive">

                            <table className="table">
                                <thead>
                                    <tr>
                                        {data &&
                                            data.length > 0 &&
                                            data.map((item) => (
                                                <th className='text-center' key={item.formulationId}>{item.formulationName}</th>
                                            ))}
                                    </tr>
                                </thead>
                                <tbody>
                                    <tr>
                                        {data &&
                                            data?.length > 0 &&
                                            data?.map((item) => (
                                                <td key={item.formulationId} className='text-center'>
                                                    {item?.formulationResult?.video?.length > 0 ? (
                                                        item?.formulationResult?.video?.map((file: any, index: number) => {
                                                            return (
                                                                <div className='d-flex justify-content-center mb-2'>
                                                                    <img
                                                                        key={index}
                                                                        src={Images.VideoFileSvg}
                                                                        className="document-video me-3"
                                                                        alt=""
                                                                    />
                                                                </div>
                                                            );
                                                        })
                                                    ) : (
                                                        '-'
                                                    )}
                                                </td>
                                            ))}
                                    </tr>
                                </tbody>
                            </table>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    )
}
interface AccordianKpiFormulationInterface {
    setFunctionComponent: Function;
    title: string;
    active_function: string | null;
    id: string;
    hide?: boolean;
    defaultOpen?: boolean;
    data?: WeightDataItem[]
}


export const AccordianKpiFormulation = (props: AccordianKpiFormulationInterface) => {
    const { hide, title, id, defaultOpen, data } = props;

    if (hide) return null;

    const formulationId = data?.map((item) => item?.formulationId);
    const kpiNames = Array.from(
        new Set(
            data
                ?.flatMap((item) => item?.formulationResult?.kpi?.kpis?.map((kpi) => kpi?.kpi_name))
                .filter((kpiName) => kpiName !== undefined)
        )
    );
    function htmlToText(html:string) {
        var doc = new DOMParser().parseFromString(html, "text/html");
        return doc.body.textContent || "";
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
            <div id={id} className={`accordion-collapse kpi-table collapse ${defaultOpen ? 'show' : ''}`} aria-labelledby="headingOne" >
                <div className="accordion-body">
                    <div className="table-responsive">
                        <table style={{ width: '100%' }} className="table">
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
                                {['Objective', 'Inference', 'KPI', 'KPI Value', 'KPI Result', 'Observation Log'].map((label) => (
                                    <tr key={label}>
                                        <td>{label}</td>
                                        {data?.map((item) =>
                                            (label === 'KPI' || label === 'KPI Value' || label === 'KPI Result') ?
                                                kpiNames.map((kpiName) => {
                                                    const kpi = item?.formulationResult?.kpi?.kpis?.find((k) => k.kpi_name === kpiName);
                                                    return (
                                                        <td key={`${item.formulationId}-${kpiName}-${label.toLowerCase()}`}>
                                                            {label === 'KPI' ? kpiName : (kpi ? (label === 'KPI Value' ? kpi.kpi_value : kpi.kpi_result!==null?Number(kpi.kpi_result)===1?'Pass':'Fail':'-') : '-')}
                                                        </td>
                                                    );
                                                })
                                                :
                                                label ==='Observation Log' ?
                                                (
                                                    kpiNames?.map((kpiName) => {
                                                        const kpi = item?.formulationResult?.kpi?.kpis?.find((k) => k.kpi_name === kpiName);
                                                        return (
                                                            <td key={`${item?.formulationId}-${kpiName}-${label.toLowerCase()}`} className="compareObjInfText">
                                                                <Tooltip title={kpi?.observation_log  || ''}>
                                                                    <span className="compareObjInfText">
                                                                        {kpi?.observation_log || ''}
                                                                    </span>
                                                                </Tooltip>
                                                            </td>
                                                        );
                                                    })
                                                )
                                                :
                                                <td colSpan={kpiNames.length} key={`${item.formulationId}-${label.toLowerCase()}`}>
                                                    {label === 'Objective' ? (
                                                        <Tooltip title={item?.formulationResult?.kpi?.objective || ''}>
                                                            <span className="compareObjInfText">
                                                                {htmlToText(item?.formulationResult?.kpi?.objective || '-')}
                                                            </span>
                                                        </Tooltip>
                                                    ) :
                                                    (
                                                        <Tooltip title={item?.formulationResult?.kpi?.inference || ''}>
                                                            <span className="compareObjInfText">
                                                                {htmlToText(item?.formulationResult?.kpi?.inference || '-')}
                                                            </span>
                                                        </Tooltip>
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
        </div>
    );
};


export const FormulationUpdate = (props: any) => {
    const { hide, title, id, defaultOpen, data, productId } = props;
    const dispatch = useAppDispatch();
    const FormulationStatus = [
        {
            label: 'Trial Complete',
            value: 'trial_complete'
        }, 
        {
            label: 'Rejected',
            value: 'Rejected'
        },
        {
            label: 'Draft',
            value: 'Draft' 
        },
        {
            label: 'Documentation Complete',
            value: 'documentation_complete' 
        },
        {
            label: 'Approved',
            value: 'Approved' 
        }
    ];

    const productTeamLeadId = useAppSelector(
        (state) => state.productTeamMembers.productTeamLeadId
      );
      const currentUser = useAppSelector((state) => state.auth.userDetails);  
    const findTeamLeadStatus = productTeamLeadId && currentUser?.id ? productTeamLeadId === currentUser?.id : false
    const productTeamMemberList = useAppSelector(
        (state) => state.productTeamMembers.teamMemberData
      );
    const handleDraft = (user_id: number | undefined, productTeamLeadId: number, grp: FormulationInterface) => {

        const { formulationId, createdBy, worksFlowStatus } = grp
        let disableButton = false;
        if (!findTeamLeadStatus) {
          if (
            (['Draft', 'trial_complete'].includes(worksFlowStatus)) ||
            (currentUser?.id !== createdBy && worksFlowStatus !== 'Approved') ||
            (currentUser?.id === createdBy && worksFlowStatus === 'documentation_complete') ||
            (currentUser?.id !== createdBy && findTeamLeadStatus && worksFlowStatus === 'Rejected')
          ) {
            disableButton = true;
          }
        }
        if (findTeamLeadStatus) {
          if (currentUser?.id !== createdBy && findTeamLeadStatus && worksFlowStatus === 'Rejected') {
            disableButton = true;
          }
        }
        if (disableButton || worksFlowStatus === 'trial_complete') {
          return;
        }
        const findTeamMemberIds = productTeamMemberList
          .filter((el, index, arr) =>
            arr.findIndex((t) => t.user_id === el.user_id) === index
          )
          .map((el) => el.user_id);
        dispatch(
          openDialog({
            config: Formulation_Status,
            options: {
              findTeamLeadStatus,
              user_id,
              worksFlowStatus,
              formulationCreatedBy: createdBy,
              formulationData: grp,
              submit: async (data: formulationWorkflowStatusInterface) => {
                try {
                  await dispatch(startAnimation());
                  await dispatch(formulationWorkflowStatus(productId, formulationId, data, async (response: any) => {
                    const { status, data } = response
                    if (!!status) {
                      dispatch(closeDialog());
                      const workFlowStatus = data.workflow_status === 'documentation_complete' ? 'Documentation Completed' : data.workflow_status === 'trial_complete' ? 'Trial Completed' : data.workflow_status;
                      const notificationMessage = `The Status of this Formulation <a href='productFormulationLog/${productId}/${formulationId}'> ${Camelize(data.formulationName)} </a> has been updated to ${workFlowStatus} under the <a href='/productDetail/${productId}'> ${Camelize(data.productName)}</a> Product.`;
                      const notificationComment = data.comment || ""
                      if (data.workflow_status === 'Rejected') {
                        await dispatch(addNotification(notificationMessage, notificationComment, [createdBy]));
                      } else if (data.workflow_status === 'Approved' || data.workflow_status === 'trial_complete') {
                        await dispatch(addNotification(notificationMessage, notificationComment, findTeamMemberIds));
                      } else if (data.workflow_status === 'documentation_complete') {
                        await dispatch(addNotification(notificationMessage, notificationComment, [productTeamLeadId]));
                      } else if (data.workflow_status === 'Draft') {
                        await dispatch(addNotification(notificationMessage, notificationComment, [productTeamLeadId]));
                      }
    
                      await dispatch(GetProductFormulations(productId));
                      await dispatch(stopAnimation());
                    }
                    if (!status) {
                      dispatch(closeDialog());
                      await dispatch(stopAnimation());
                    }
                  }))
                } catch (error) {
                  dispatch(stopAnimation());
                }
              }
            },
          })
        );
      };
    if (hide) return null;

    return (
        <div className="accordion-item">
            <h2 className="accordion-header" id="headingOne">
                <button
                    className={`accordion-button ${defaultOpen ? 'collapsed' : ''}`}
                    type="button"
                    data-bs-toggle="collapse"
                    data-bs-target={`#${id}`}
                    aria-expanded="true"
                    aria-controls={id}
                >
                    {title} <span><img src={Images.PlusPng} alt="" className='plus' /><img src={Images.MinusPng} alt="" className='minus' /></span>
                </button>
            </h2>
            <div id={id} className={`accordion-collapse kpi-table collapse ${defaultOpen ? 'show' : ''}`} aria-labelledby="headingOne" >
                <div className="accordion-body">
                    <div className="table-responsive">
                        <table style={{ width: '100%' }} className="table">
                            <thead>
                                <tr>
                                    <th>Formulation Name</th>
                                    <th>Status</th>
                                    <th>Formualation Result</th>
                                   
                                </tr>
                            </thead>
                            <tbody style={{ verticalAlign: 'middle' }}>
                                {
                                    data?.map((formulation:any)=>{                                        
                                        return (
                                            <>
                                                <tr>
                                                    <td>{formulation?.formulationName}</td>
                                                    <td className='formulation-action-wrap'> 
                                                        <div className='ormulation-action-wrap' onClick={()=>handleDraft(1,"formulation",formulation)}>
                                                            {
                                                            formulation?.worksFlowStatus?
                                                            <h5 className={`detail-${['Approved', 'documentation_complete', 'trial_complete'].includes(formulation.worksFlowStatus) ? 'approved-workflow' : formulation.worksFlowStatus === 'Rejected' ? 'reject-workflow' : 'workflow'}`}>{formulation.worksFlowStatus === 'documentation_complete' ? 'Documentation Completed' : formulation.worksFlowStatus ==='trial_complete' ? 'Trial Completed': formulation.worksFlowStatus}</h5> :''
                                                            }
                                                        
                                                        </div>
                                                    </td>
                                                    <td className='formulation-action-wrap' style={{ color: formulation.formulationResult === 1 ? 'green' : formulation.formulationResult === 0 ? 'red' : 'inherit' }}>
                                                        {formulation.formulationResult === 1 ? 'Pass' : formulation.formulationResult === 0 ? 'Fail' : '-'}
                                                    </td>
                                                </tr>
                                            </>
                                        )
                                    })
                                }
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>
        </div>
    );
};



export const UpdateFormulationButton = (props: any) => {
  const { FormulationStatusList, formulationStatus, productId, formulationId } =
    props;
  let options;
  if (formulationStatus == 'Rejected') {
    options = [
      {
        label: 'Rejected',
        value: 'Rejected',
      },
      {
        label: 'Draft',
        value: 'Draft',
      },
    ];
  } else if (formulationStatus == 'Approved') {
    options = [
      {
        label: 'Approved',
        value: 'Approved',
      },
      {
        label: 'Documentation Complete',
        value: 'documentation_complete',
      },
    ];
  } else if (formulationStatus == 'documentation_pending') {
    options = [
      {
        label: 'Documentation Pending',
        value: 'documentation_pending',
      },
      {
        label: 'Documentation Resolved',
        value: 'documentation_resolved',
      },
    ];
  } else if (
    formulationStatus == 'documentation_complete' ||
    formulationStatus == 'documentation_resolved'
  ) {
    options = [
      {
        label:
          formulationStatus == 'documentation_complete'
            ? 'Documentation Complete'
            : 'Documentation Resolved',
        value: formulationStatus,
      },
      {
        label: 'Documentation Pending',
        value: 'documentation_pending',
      },
      {
        label: 'Trial Complete',
        value: 'trial_complete',
      },
    ];
  } else if (formulationStatus == 'trial_complete') {
    options = [
      {
        label: 'Trial Complete',
        value: 'trial_complete',
      },
    ];
  } else {
    options = [
      {
        label: 'Draft',
        value: 'Draft',
      },
      {
        label: 'Approved',
        value: 'Approved',
      },
      {
        label: 'Rejected',
        value: 'Rejected',
      },
    ];
  }
  const dispatch = useAppDispatch();

  const [status, setStatus] = useState<any>(formulationStatus);

  const handleSelect = async (e: any) => {
    setStatus(e.target.value);
    const update = {
      workflow_status: e.target.value,
    };
    await dispatch(startAnimation());
    await dispatch(
      UpdateProductFormulationStatus(
        productId,
        formulationId,
        update,
        async (response: any) => {
          if (response?.status) {
            await dispatch(GetProductFormulations(productId));
          }
        }
      )
    );
    await dispatch(stopAnimation());
  };

  return (
    <Select
      value={status}
      name="formulation_status"
      onChange={handleSelect}
      required={true}
      disabled={false}
      options={options}
      className={`single-form-select formulation-select`}
      menuPosition={true}
    />
  );
};