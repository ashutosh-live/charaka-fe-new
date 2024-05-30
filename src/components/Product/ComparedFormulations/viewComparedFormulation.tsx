import { useLocation, useParams } from "react-router-dom";
import { useAppDispatch, useAppSelector } from "../../../hooks";
import { useEffect, useRef } from "react";
import { getComparedFormulationsData, startAnimation, stopAnimation } from "../../../slices";
import { AccordianKpiFormulation, AccordionItem, AccortionItemFormulationFiles, AccortionItemFormulationVideo } from "../../../Pages/Product/ComparisonFormulation";
import { generatePDF } from "../../../helper";

interface AppState {
    formulation: number[];
    productId: number;
    formulationParameter:string[]
}

export const ViewComparedFormulation = () => {
    const params = useParams();
    const dispatch = useAppDispatch();
    const location = useLocation();
    const state = location.state as AppState;
    const formulationIds = state && state.formulation;
    const formulationParameters = state && state.formulationParameter
    const productId = state && state.productId;
    const downloadRef = useRef(null);

   
    const { data } = useAppSelector(
        (state) => state.searchReplacement.comparedFormulationList
    );
    useEffect(() => {
        async function GetComparedFormulationData() {
      
                await dispatch(startAnimation())
                await dispatch(getComparedFormulationsData(productId, formulationIds, formulationParameters))
                await dispatch(stopAnimation())
        
        }
        if (formulationIds && formulationIds.length > 0) {
            GetComparedFormulationData()
        }
    }, [])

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
                                    <div className='custom-input me-4'>
                                        <div className="form-outline formInput">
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
                                                formulationParameters.map((el) => {
                                                    if (el === 'percentage') {
                                                        return (
                                                            <AccordionItem
                                                                title={'Percentage'}
                                                                hide={false}
                                                                defaultOpen={true}
                                                                id={"accordion-item-1"}
                                                                weightData={data}
                                                                setFunctionComponent={() => { }}
                                                                active_function={null}
                                                                dataKey={el}
                                                            />
                                                        );
                                                    } else if (el === 'weight') {
                                                        return (
                                                            <AccordionItem
                                                                title={'Weight'}
                                                                hide={false}
                                                                defaultOpen={true}
                                                                id={"accordion-item-1"}
                                                                weightData={data}
                                                                setFunctionComponent={() => { }}
                                                                active_function={null}
                                                                dataKey={el}
                                                            />
                                                        );
                                                    } else if (el === 'image') {
                                                        return (
                                                            <AccortionItemFormulationFiles title={"Images"}
                                                                hide={false}
                                                                defaultOpen={true}
                                                                id={"accordion-item-2"}
                                                                weightData={data}
                                                                setFunctionComponent={() => { }}
                                                                active_function={null}
                                                            />
                                                        );
                                                    } else if (el === 'kpi') {
                                                        return (
                                                            <AccordianKpiFormulation
                                                                title={"KPI"}
                                                                hide={false}
                                                                defaultOpen={true}
                                                                id={"accordion-item-3"}
                                                                data={data}
                                                                setFunctionComponent={() => { }}
                                                                active_function={null}
                                                            />
                                                        );
                                                    } else if (el === 'video') {
                                                        return (
                                                            <AccortionItemFormulationVideo
                                                                title={"Videos"}
                                                                hide={false}
                                                                defaultOpen={true}
                                                                id={"accordion-item-4"}
                                                                data={data}
                                                                setFunctionComponent={() => { }}
                                                                active_function={null}
                                                            />
                                                        );
                                                    }
                                                })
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
                        <h2 className="mt-0">Compared Formulations</h2>
                        <div className="col-12 text-center">
                            <h3>No Data Found</h3>
                        </div>
                    </div>
                </div>
            </div>}
    </>
    )
}