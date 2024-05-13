import React, { Fragment, useEffect, useRef } from 'react';
import { useParams } from 'react-router-dom';
import { useAppDispatch, useAppSelector } from '../../../../../hooks';
import { getTriangleFormulationTestReportById, startAnimation, stopAnimation } from '../../../../../slices';
import { calculateMinimumCorrectJudgment, generatePDF } from '../../../../../helper';

const TriangleTestReport = () => {
    const downloadRef = useRef(null);
    const dispatch = useAppDispatch();
    const params = useParams();
    const testId = +(params.test_id || 0);
    const formualtionId = +(params.formulationId || 0);
    const { formulationTriangleTestReportData } = useAppSelector(
        (state) => state.searchReplacement
    );

    useEffect(() => {
        async function GetData() {
            await dispatch(startAnimation());
            await dispatch(getTriangleFormulationTestReportById(formualtionId, testId));
            await dispatch(stopAnimation());
        }
        GetData();
    }, [formualtionId, testId])

    const handlePdfDownload = async () => {
        const element: any = downloadRef?.current;
        const generatedPDF = await generatePDF([element], 20);
        const blobPDF = new Blob([generatedPDF], { type: 'application/pdf' });

        createDownloadLink(blobPDF);
    };

    const createDownloadLink = (blob: Blob) => {
        const link = document.createElement('a');
        link.href = URL.createObjectURL(blob);
        link.download = 'triangle-evaluation-report.pdf';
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
                        <h2 className="mb-4">Triangle Evaluation Report</h2>
                        <div className="row">
                            <div className="col-md-12">
                                <h4><strong>Objective:</strong></h4>
                                <p className=''>
                                    The triangle test is employed when the test objective is to determine whether detectable sensory differences exist between two products.
                                </p>
                            </div>

                            {formulationTriangleTestReportData && formulationTriangleTestReportData?.formulations && formulationTriangleTestReportData?.formulations.length > 0 &&
                                <div className="col-md-12">
                                    <h4><strong>Sample Details:</strong></h4>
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
                                                {formulationTriangleTestReportData?.formulations.map(({ formulation_id, formulation_name, product_name }, index) => {
                                                    return (
                                                        <tr key={formulation_id}>
                                                            <td>{product_name || ""}</td>
                                                            <td>{formulation_name || ""}</td>
                                                            <td>{formulation_id === formulationTriangleTestReportData?.primary_formulation_id ? "P" : String.fromCharCode(81 + index)}</td>
                                                        </tr>
                                                    )
                                                })
                                                }
                                            </tbody>
                                        </table>
                                    </div>
                                    <div className="w-50 table-responsive mt-4">
                                        <table className="table border mb-0">
                                            <tbody>
                                                <tr>
                                                    <td><strong>{"Total Number of Panelist"}</strong></td>
                                                    <td>{`${formulationTriangleTestReportData?.allPanelists || 0}`}</td>
                                                </tr>
                                                <tr>
                                                    <td><strong>{"Minimum Correct Judgment"}</strong></td>
                                                    <td>{calculateMinimumCorrectJudgment(formulationTriangleTestReportData?.allPanelists || 0)}</td>
                                                </tr>
                                            </tbody>
                                        </table>
                                        <small>*Based on the Table of significance in triangle tests given (source: Rosier et.al 1978), the minimum correct judgment to establish significant differentiation for a level of error of α = 0.05</small>
                                    </div>

                                    <h4 className='mt-4'><strong>Result:</strong></h4>
                                    {/* Add your result section here */}
                                    <div className="table-responsive">
                                        <table className="table">
                                            <thead>
                                                <tr style={{ backgroundColor: '#F4F5F7' }}>
                                                    <th colSpan={formulationTriangleTestReportData?.results?.formulations?.length === 3 ? 6 : 5}>Responses</th>
                                                </tr>
                                                <tr style={{ backgroundColor: '#F4F5F7' }} >
                                                    {formulationTriangleTestReportData?.results && Object.entries(formulationTriangleTestReportData?.results).length > 0 &&
                                                        formulationTriangleTestReportData?.results?.formulations && formulationTriangleTestReportData?.results?.formulations.length > 0 ? formulationTriangleTestReportData?.results?.formulations.map(({ formulationId }, index) => {
                                                            return (
                                                                <Fragment key={formulationId}>
                                                                    <th>{`No. of panelist finds Code ${+formulationId === formulationTriangleTestReportData?.primary_formulation_id ? "P" : String.fromCharCode(81 + index)} as Odd`}</th>
                                                                </Fragment>
                                                            )
                                                        })
                                                        : null
                                                    }
                                                    <th>No. of positive comments</th>
                                                    <th>No. of negative comments</th>
                                                    <th>Total</th>
                                                </tr>
                                            </thead>
                                            <tbody>
                                                <tr>
                                                    {formulationTriangleTestReportData?.results && Object.entries(formulationTriangleTestReportData?.results).length > 0 &&
                                                        formulationTriangleTestReportData?.results?.formulations && formulationTriangleTestReportData?.results?.formulations.length > 0 ? formulationTriangleTestReportData?.results?.formulations.map(({ formulationId, count }, index) => {
                                                            return (
                                                                <Fragment key={formulationId}>
                                                                    <td>{count}</td>
                                                                </Fragment>
                                                            )
                                                        })
                                                        : null
                                                    }
                                                    <td>{formulationTriangleTestReportData?.results?.totalGood}</td>
                                                    <td>{formulationTriangleTestReportData?.results?.totalBad}</td>
                                                    <td>{formulationTriangleTestReportData?.results?.totalCount}</td>
                                                </tr>
                                            </tbody>
                                        </table>
                                    </div>
                                    <div>
                                    {formulationTriangleTestReportData?.testResults && formulationTriangleTestReportData?.testResults.length > 0 ?
                                <React.Fragment>
                                    <h4><strong>Suggestions/Comments:</strong></h4>
                                    <ul>
                                    {formulationTriangleTestReportData.testResults.map((testResult, index) => (
                                        <li key={index}>{`${testResult.comment} - by ${testResult.user_name}`}</li>
                                    ))}
                                    </ul>
                                </React.Fragment>
                                : null}
                                    </div>

                                    <h4><strong>Conclusion:</strong></h4>
                                    <ul>
                                        {formulationTriangleTestReportData?.results && Object.entries(formulationTriangleTestReportData?.results).length > 0 &&
                                            formulationTriangleTestReportData?.results?.formulations && formulationTriangleTestReportData?.results?.formulations.length > 0 ? formulationTriangleTestReportData?.results?.formulations.map(({ formulationId, count }, index) => {
                                                return (
                                                    <Fragment key={formulationId}>
                                                        <li>{`Code ${+formulationId === formulationTriangleTestReportData?.primary_formulation_id ? "P" : String.fromCharCode(81 + index)} has ${count > calculateMinimumCorrectJudgment(formulationTriangleTestReportData?.allPanelists || 0) ? "greater" : "lesser"} votes than Minimum Correct Judgment.`}</li>
                                                    </Fragment>
                                                )
                                            })
                                            : null
                                        }
                                    </ul>
                                </div>
                            }
                        </div>
                    </div>
                </div>
            </div>
        </section>
    );
};

export default TriangleTestReport;