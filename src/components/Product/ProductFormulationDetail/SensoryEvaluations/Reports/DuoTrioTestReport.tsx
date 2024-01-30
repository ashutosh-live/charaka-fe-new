import React, { useEffect, useRef } from 'react';
import { useParams } from 'react-router-dom';
import TestReportPieChart from '../../../../Charts/TestReportPieChart';
import { useAppDispatch, useAppSelector } from '../../../../../hooks';
import {
    getDuoTrioFormulationTestReportById,
    startAnimation,
    stopAnimation,
} from '../../../../../slices';
import { calculateChartPercentage } from '../../../../../helper';
import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';

export async function generatePDF(divs: any, margin = 5) {
    const pdf = new jsPDF('p', 'px', 'a4', true);
    const pageWidth = pdf.internal.pageSize.getWidth();
    const pageHeight = pdf.internal.pageSize.getHeight();

    for (let i = 0; i < divs.length; i++) {
        const canvas = await html2canvas(divs[i], { scale: 1 });
        const imgData = canvas.toDataURL('image/jpeg');
        const imageWidth = pageWidth - 2 * margin;
        const aspectRatio = canvas.width / canvas.height;
        const imageHeight = imageWidth / aspectRatio;

        const xPosition = margin;
        const yPosition = margin;

        pdf.addImage(imgData, 'JPEG', xPosition, yPosition, imageWidth, imageHeight);

        if (i !== divs.length - 1) {
            pdf.addPage();
        }
    }
    return pdf.output('arraybuffer');
}

const DualTrioTestReport = () => {
    const downloadRef = useRef(null);
    const dispatch = useAppDispatch();
    const params = useParams();
    const testId = +(params.test_id || 0);
    const formulationId = +(params.formulationId || 0);
    const { formulationDuoTrioTestReportData } = useAppSelector(
        (state) => state.searchReplacement
    );
    const chartData =
        formulationDuoTrioTestReportData?.formulations?.map(({ formulation_id }, index) =>
            formulation_id === formulationDuoTrioTestReportData?.primary_formulation_id ? 'P' : String.fromCharCode(81 + index)
        ) || [];

    useEffect(() => {
        async function getData() {
            await dispatch(startAnimation());
            await dispatch(getDuoTrioFormulationTestReportById(formulationId, testId));
            await dispatch(stopAnimation());
        }

        getData();
    }, [formulationId, testId]);

    const handlePdfDownload = async () => {
        const element: any = downloadRef?.current;
        const generatedPDF = await generatePDF([element], 20);
        const blobPDF = new Blob([generatedPDF], { type: 'application/pdf' });

        createDownloadLink(blobPDF);
    };

    const createDownloadLink = (blob: Blob) => {
        const link = document.createElement('a');
        link.href = URL.createObjectURL(blob);
        link.download = 'duo-trio-evaluation-report.pdf';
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
                        <h2 className="mb-4">Duo - Trio Evaluation Report</h2>
                        <div className="row">
                            <div className="col-md-12">
                                <h4><strong>Objective:</strong></h4>
                                <p className=''>
                                    The duo trio test is done to detect product differences that may
                                    result from a change in ingredient processing, and the sample
                                    similar to the reference sample has to be found.
                                </p>

                                <h4><strong>Duo Trio Test Principle:</strong></h4>
                                <ul>
                                    <li>{"In the duo trio test, the panelists are presented with three coded samples."}</li>
                                    <li>{"Coded sample ‘C’ will be the reference sample."}</li>
                                    <li>{"Assessors may identify the most similar sample to the reference."}</li>
                                    <li>{"Total number of panelists: "}<strong>{`${formulationDuoTrioTestReportData?.allPanelists || 0}`}</strong></li>
                                </ul>
                            </div>

                            {formulationDuoTrioTestReportData && formulationDuoTrioTestReportData?.formulations && formulationDuoTrioTestReportData?.formulations.length > 0 &&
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
                                                {formulationDuoTrioTestReportData?.formulations.map(({ formulation_id, formulation_name, product_name }, index) => {
                                                    return (
                                                        <tr key={formulation_id}>
                                                            <td>{product_name || ""}</td>
                                                            <td>{formulation_name || ""}</td>
                                                            <td>{formulation_id === formulationDuoTrioTestReportData?.primary_formulation_id ? "P" : String.fromCharCode(81 + index)}</td>
                                                        </tr>
                                                    )
                                                })
                                                }
                                            </tbody>
                                        </table>
                                    </div>

                                    <h4><strong>Result:</strong></h4>
                                    {/* Add your result section here */}
                                    <div className="table-responsive">
                                        <table className="table">
                                            <thead>
                                                <tr style={{ backgroundColor: '#F4F5F7' }}>
                                                    <th colSpan={3}>Responses</th>
                                                </tr>
                                            </thead>
                                            <tbody>
                                                {formulationDuoTrioTestReportData?.results && Object.entries(formulationDuoTrioTestReportData?.results).length > 0 ?
                                                    Object.entries(formulationDuoTrioTestReportData?.results).map(([valId, count], index) => {
                                                        return (
                                                            <tr key={valId}>
                                                                <td>{`No. of panelist finds Sample ${+valId === formulationDuoTrioTestReportData?.primary_formulation_id ? "P" : String.fromCharCode(81 + index)} similar to Control`}</td>
                                                                <td>{count}</td>
                                                                <td>{`Comments relevant to Sample ${+valId === formulationDuoTrioTestReportData?.primary_formulation_id ? "P" : String.fromCharCode(81 + index)}`}</td>
                                                            </tr>
                                                        )
                                                    })
                                                    : null}
                                            </tbody>
                                        </table>
                                    </div>
                                </div>
                            }
                        </div>
                        <div className="mt-4">
                            {formulationDuoTrioTestReportData?.testResults && formulationDuoTrioTestReportData?.testResults.length > 0 ?
                                <React.Fragment>
                                    <h4><strong>Data Presentation:</strong></h4>
                                    <TestReportPieChart data={calculateChartPercentage(formulationDuoTrioTestReportData?.testResults || [])} labels={chartData} />
                                </React.Fragment>
                                : null}
                            {formulationDuoTrioTestReportData?.observation ?
                                <React.Fragment>
                                    <h4><strong>Observation:</strong></h4>
                                    <ul>
                                        <li>{formulationDuoTrioTestReportData?.observation}</li>
                                    </ul>
                                </React.Fragment>
                                : ''}
                        </div>
                    </div>
                </div>
            </div>
        </section>
    );
};

export default DualTrioTestReport;