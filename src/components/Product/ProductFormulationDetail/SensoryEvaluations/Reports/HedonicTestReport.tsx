import React, { useEffect, useRef } from 'react';
import { useParams } from 'react-router-dom';
import { useAppDispatch, useAppSelector } from '../../../../../hooks';
import {
    getHedonicFormulationTestReportById,
    startAnimation,
    stopAnimation,
} from '../../../../../slices';


import { getSensoryEvaluationKPIByProductId } from '../../../../../slices/productKpis';
import TestReportCircleChart from '../../../../Charts/TestReportCircleChart';
import { generatePDF } from '../../../../../helper';

interface duplicateItem{
    formulationName:string,
    user_product_formulation_id:number
}



const HeadonicTestReport = () => {
    const downloadRef = useRef(null);
    const dispatch = useAppDispatch();
    const params = useParams();
    const testId = +(params.test_id || 0);
    const formulationId = +(params.formulationId || 0);
    const productId = +(params.product_id || 0);

    const { formulationHedonicTestReportData } = useAppSelector(
        (state) => state.searchReplacement
    );
  
        
    const sensoryEvaluationData = useAppSelector((state) => state.productKpis.sensoryKPIData);

    useEffect(() => {
        async function getData() {
            await dispatch(startAnimation());
            await dispatch(getHedonicFormulationTestReportById(formulationId, testId));
            await dispatch(getSensoryEvaluationKPIByProductId(productId));
            await dispatch(stopAnimation());
        }

        getData();
    }, [formulationId, testId]);



    const groupedData:any = {};
    formulationHedonicTestReportData?.averageKpiDetails?.forEach((entry:any) => {
        if (!groupedData[entry.kpi_name]) {
          groupedData[entry.kpi_name] = [];
        }
        groupedData[entry.kpi_name].push(entry.averageKpiValue);
      });
      const uniqueFormulations:duplicateItem[] = [];
const seenCombinations = new Set();
if(formulationHedonicTestReportData && formulationHedonicTestReportData?.averageKpiDetails)
{
    formulationHedonicTestReportData?.averageKpiDetails?.forEach(item => {
        const key = `${item.formulation_name}-${item.user_product_formulation_id}`;
        
        if (!seenCombinations.has(key)) {
            seenCombinations.add(key);
            uniqueFormulations.push({
                formulationName: item.formulation_name,
                user_product_formulation_id: item.user_product_formulation_id
            });
        }
    });
}

const formulationNames = Array.from(new Set((formulationHedonicTestReportData?.averageKpiDetails ?? []).map(item => {
    return item.code;
})));

const handlePdfDownload = async () => {
    const element: any = downloadRef?.current;
    const generatedPDF = await generatePDF([element], 20);
    const blobPDF = new Blob([generatedPDF], { type: 'application/pdf' });

    createDownloadLink(blobPDF);
};

const createDownloadLink = (blob: Blob) => {
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = 'hedonic-evaluation-report.pdf';
    document.documentElement.appendChild(link);
    link.click();
    document.documentElement.removeChild(link);
};

    return (
        <section className="main-section">
            <div className="container-fluid">
                <div className="inner-section fs-15">
                    <div className="text-end">
                        <button className="btn btn-primary" onClick={handlePdfDownload}>
                            Download Report
                        </button>
                    </div>
                    <div ref={downloadRef}>
                        <h2 className="mb-4">Hedonic Evaluation Report</h2>
                        <div className="row">
                        <h4><strong>Objective:</strong></h4>
                                <p className=''>
                                The Hedonic rating test is used to measure the consumer acceptability and preference of food products. The panelist is asked to rate the acceptability of the products according to the scoring given in the table below:
                                </p>
                        <div className="col-md-12">
                                <table className="table withoutStrips">
                                    <thead>
                                        <tr>
                                            <th>Sr. no</th>
                                            <th>Attribute</th>
                                            <th>Low (1-3)</th>
                                            <th>Mid (4-6)</th>
                                            <th>High (7-9)</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {
                                            sensoryEvaluationData.map((el: any, index: number) => {
                                                return (
                                                    <tr key={index}>
                                                        <td scope="col">{index + 1}</td>
                                                        <td scope="col">{el?.sensory_evaluation_kpi}</td>
                                                        <td scope="col">{el?.low}</td>
                                                        <td scope="col">{el?.mid}</td>
                                                        <td scope="col">{el?.high}</td>
                                                    </tr>
                                                )
                                            })
                                        }
                                    </tbody>
                                </table>

                            </div>
                            <div className="col-md-12">
                                <ul>
                                    <li>{"Total number of panelists: "}<strong>{`${formulationHedonicTestReportData?.allPanelists || 0}`}</strong></li>
                                </ul>
                            </div>

                            {formulationHedonicTestReportData && formulationHedonicTestReportData?.formulations && formulationHedonicTestReportData?.formulations.length > 0 &&
                                <div className="col-md-12">
                                    <h4><strong>Sample Code:</strong></h4>
                                    <div className="table-responsive">
                                        <table className="table">
                                            <thead>
                                                <tr style={{ backgroundColor: '#F4F5F7' }}>
                                                    <th style={{ minWidth: "150px" }}>Product</th>
                                                    <th style={{ minWidth: "150px" }}>Formulation Name</th>
                                                    <th style={{ minWidth: "150px" }}>Sample Code</th>
                                                </tr>
                                            </thead>
                                            <tbody>
                                                {formulationHedonicTestReportData?.formulations.map(({ formulation_id, formulation_name, product_name,code }, index) => {
                                                    return (
                                                        <tr key={formulation_id}>
                                                            <td>{product_name || ""}</td>
                                                            <td>{formulation_name || ""}</td>
                                                            <td>{code}</td>
                                                        </tr>
                                                    )
                                                })
                                                }
                                            </tbody>
                                        </table>
                                    </div>
                                    <h4><strong>Average of Sensory Scores :</strong></h4>
                                    {/* Add your result section here */}
                                    <div className="table-responsive">
                                        <table className="table">
                                            <thead>
                                                <tr style={{ backgroundColor: '#F4F5F7' }}>
                                                    <th >Attributes</th>
                                                    {formulationNames.map((el:any,index:number) => 
                                                    {
                                                        return <th key={el}> {el}</th>
                                                    }
                                                    )}
                                                    
                                                </tr>
                                            </thead>
                                            <tbody>
                                                {Object.keys(groupedData)?.map((kpiName, index) => (
                                           <tr key={index}>
                                             <td>{kpiName}</td>
                                     {groupedData[kpiName].map((averageValue:any, avgIndex:number) => (
                                          <td key={avgIndex}>{averageValue.toFixed(2)}</td>
                                         ))}
                                          </tr>
                                                    ))}
                                             
                                            </tbody>
                                        </table>
                                    </div>
                                </div>
                            }
                         
                        </div>
                        <div className="mt-4">
                        <h4><strong>Data Presentation:</strong></h4>
                        <TestReportCircleChart averageData={formulationHedonicTestReportData?.averageKpiDetails || []}
                         primaryFormulation={formulationHedonicTestReportData?.primary_formulation_id || 0}/>
                         {formulationHedonicTestReportData?.testResults && formulationHedonicTestReportData?.testResults.length > 0 ?
                            <React.Fragment>
                                <h4><strong>Suggestions/Comments:</strong></h4>
                                <ul>
                                {formulationHedonicTestReportData.testResults.map((testResult, index) => (
                                    <li key={index}>{`${testResult.comment} - by ${testResult.user_name}`}</li>
                                ))}
                                </ul>
                            </React.Fragment>
                        : null}
                        </div>
                        
                        <h4><strong>Result:</strong></h4>
                                    {/* Add your result section here */}
                                    <div className="table-responsive">
                                        <table className="table">
                                            <thead>
                                            <tr style={{ backgroundColor: '#F4F5F7' }}>
                                                    <th style={{ minWidth: "150px" }}>Product</th>
                                                    <th style={{ minWidth: "150px" }}>Formulation Name</th>
                                                    <th style={{ minWidth: "150px" }}>Sample Code</th>
                                                    <th style={{ minWidth: "150px" }}>Overall Acceptability</th>
                                                </tr>
                                            </thead>
                                            <tbody>
                                            {formulationHedonicTestReportData?.averageKpiDetails?.map((entry:any) => {
                                                        if(entry.kpi_name.toLowerCase() =="overall acceptability"){
                                                            return (
                                                                <tr >
                                                                <td>{entry.product_name || ""}</td>
                                                                <td>{entry.formulation_name || ""}</td>
                                                                <td>{entry.code}</td>
                                                                <td>{entry.averageKpiValue.toFixed(2) || ""}</td>
                                                                </tr>
                                                            )
                                                        }
                                                        
                                                    })
                                                    }
                                            </tbody>
                                        </table>
                                    </div>
                    </div>
                </div>
            </div>
        </section>
    );
};

export default HeadonicTestReport;