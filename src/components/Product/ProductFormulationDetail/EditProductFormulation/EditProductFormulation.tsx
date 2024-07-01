import { useState } from "react";
import { ProductFormulationStateInterface } from "../../../../Pages/Product";
import { MessageAlertDiv } from "../../../../helper"
import { ProductKPIs } from "../../../../slices/productKpis";
import TinyMCEEditor from "../../../Editor";
import Select, { ReactSelectInterface } from "../../../Select";
import { EditProductFormulationTable } from "./EditProductFormulationTable";
const  trialCompleteStatus = "trial_complete";

interface EditProductFormulationProps {
    state : ProductFormulationStateInterface;
    kpiDataProp: any;
    prepardListOption: any;
    handleErrorKpis: any;
    handleSelectKPI: (e: React.ChangeEvent<HTMLInputElement>, index: number) => void;
    handleIsestedByExternalLabCheckbox: (e: React.ChangeEvent<HTMLInputElement>, index: number) => void;
    handledeleteProductFormulationKPI: (e: React.MouseEvent<HTMLIFrameElement>, index: number) => void;
    KPIListOptions: any;
    handleFocus: any;
    handleBlur: any
    handleUpdate: () => void;
    checkValidation: (name: string) => void;
    resetSelectError: (name: string) => void;
    handleSelectProp: (e: ReactSelectInterface) => void;
    productKPIList: ProductKPIs[];
    handleEditorTextProp ?:any;
}

export const EditProductFormulation = (props : EditProductFormulationProps) => {
    const [objectiveEdit,setObjectiveEdit] = useState(false)
    const [InferenceEdit,setInferenceEdit] = useState(false)
    const {
        state,
        kpiDataProp, 
        prepardListOption,
        handleFocus,
        resetSelectError,
        handleErrorKpis,
        handleSelectProp,
        handleUpdate,
        checkValidation,
        handleSelectKPI,
        handleIsestedByExternalLabCheckbox,
        KPIListOptions,
        handledeleteProductFormulationKPI,
        handleBlur,
        productKPIList,
        handleEditorTextProp
    } = props;
    return (
        <div className="additivesList">
            <div className="kpi-form row">
                <h4>Edit Formulation</h4>
                <div className="form-outline mb-4 formInput col-sm-12">
                    <EditProductFormulationTable
                        handleFocus={handleFocus}
                        workFlowStatus={kpiDataProp.workFlowStatus}
                        handleErrorKpis={handleErrorKpis} 
                        kpisData={((kpiDataProp && kpiDataProp.kpis) || [])} 
                        handleSelectKPI={handleSelectKPI} 
                        handleIsestedByExternalLabCheckbox={handleIsestedByExternalLabCheckbox} 
                        loading={state.loading} 
                        KPIListOptions={KPIListOptions} 
                        handledeleteKPI={handledeleteProductFormulationKPI} 
                        handleBlur={handleBlur} 
                        productKPIList={productKPIList}
                    />
                    <MessageAlertDiv
                        message={kpiDataProp.kpisError}
                        type={'error'}
                    />
                </div>
                <div className="form-outline mb-4 formInput col-sm-6">
                    <label className="form-label" htmlFor="form2Example1">
                        Formulation Result
                        <b className="text-danger m-lg-1">*</b>
                    </label>
                    <Select
                        value={kpiDataProp.formulationResult}
                        placeholder={'Select Formulation Result'}
                        name="formulationResult"
                        onChange={handleSelectProp}
                        required={true}
                        disabled={state.loading || kpiDataProp.workFlowStatus === trialCompleteStatus}
                        options={[
                            { label: 'Pass', value: 1 },
                            { label: 'Fail', value: 0 },
                        ]}
                        onFocus={() => resetSelectError('formulationResult')}
                        className={`single-form-select ${kpiDataProp.formulationResultError ? 'error' : ''
                            }`}
                    />
                    <MessageAlertDiv
                        message={kpiDataProp.formulationResultError}
                        type={'error'}
                    />
                </div>

                <div className="form-outline mb-4 formInput col-sm-6">
                    <label className="form-label" htmlFor="form2Example1">
                        Prepared By
                        <b className="text-danger m-lg-1">*</b>
                    </label>

                    <Select
                        value={kpiDataProp.preparedByUserId}
                        placeholder={'Select Prepared By'}
                        name="preparedByUserId"
                        onChange={handleSelectProp}
                        required={true}
                        disabled={state.loading || [trialCompleteStatus].includes(kpiDataProp.workFlowStatus)}
                        options={prepardListOption}
                        onFocus={() => resetSelectError('preparedByUserId')}
                        onBlur={() => checkValidation('preparedByUserId')}
                        className={`single-form-select ${kpiDataProp.preparedByUserIdError ? 'error' : ''
                            }`}
                    />
                    <MessageAlertDiv
                        message={kpiDataProp.preparedByUserIdError}
                        type={'error'}
                    />
                </div>
                <div className="form-outline mb-4 formInput col-sm-6">
                    <label className="form-label" htmlFor="form2Example1">
                        Conducted By
                        <b className="text-danger m-lg-1">*</b>
                    </label>
                    <Select
                        value={kpiDataProp.conductedByUserId}
                        placeholder={'Select Conducted By'}
                        name="conductedByUserId"
                        disabled={state.loading || [trialCompleteStatus].includes(kpiDataProp.workFlowStatus)}
                        onChange={handleSelectProp}
                        required={true}
                        options={prepardListOption}
                        onFocus={() => resetSelectError('conductedByUserId')}
                        onBlur={() => checkValidation('conductedByUserId')}
                        className={`single-form-select ${kpiDataProp.conductedByUserIdError ? 'error' : ''
                            }`}
                    />
                    <MessageAlertDiv
                        message={kpiDataProp.conductedByUserIdError}
                        type={'error'}
                    />
                </div>
                <div className="form-outline mb-4 formInput col-sm-6">
                    <label className="form-label" htmlFor="form2Example1">
                        Approved By
                        <b className="text-danger m-lg-1">*</b>
                    </label>
                    <Select
                        value={kpiDataProp.approvedByUserId}
                        placeholder={'Select Approved By'}
                        name="approvedByUserId"
                        onChange={handleSelectProp}
                        disabled={state.loading || [trialCompleteStatus].includes(kpiDataProp.workFlowStatus)}
                        required={true}
                        options={prepardListOption}
                        onFocus={() => resetSelectError('approvedByUserId')}
                        onBlur={() => checkValidation('approvedByUserId')}
                        className={`single-form-select ${kpiDataProp.approvedByUserIdError ? 'error' : ''
                            }`}
                    />
                    <MessageAlertDiv
                        message={kpiDataProp.approvedByUserIdError}
                        type={'error'}
                    />
                </div>
                <div className="form-outline mb-4 formInput col-sm-6"> 
                    <label className="form-label" htmlFor="form2Example1">Control formulation</label>
                    <Select
                        value={kpiDataProp.isControlFormulation}
                        placeholder={'Is Control Formulation'}
                        name="isControlFormulation"
                        onChange={handleSelectProp}
                        options={[
                            { label: 'No', value: 0 },
                            { label: 'Yes', value: 1 },
                        ]}
                        onFocus={() => resetSelectError('isControlFormulation')}
                        className="single-form-select"
                    />
                 </div>
                <div className="form-outline mb-4 formInput col-sm-12 ">
                    <label className="form-label" htmlFor="form2Example1">
                        Preparation Steps
                        {/* <b className="text-danger m-lg-1">*</b> */}
                    </label>
                    <textarea
                        rows={7}
                        disabled={state.loading || [ trialCompleteStatus].includes(kpiDataProp.workFlowStatus)}
                        name={'preparationSteps'}
                        value={kpiDataProp.preparationSteps}
                        onChange={handleSelectProp}
                        onFocus={() => resetSelectError('preparationSteps')}
                        className={`single-form-select d-block w-100 ${kpiDataProp.preparationStepsError ? 'error' : ''
                            }`}
                    />
                    <MessageAlertDiv
                        message={kpiDataProp.preparationStepsError}
                        type={'error'}
                    />
                </div>
                <div className="form-outline mb-4 formInput col-sm-12 ">
                    <label className="form-label" htmlFor="form2Example1">
                        Objective
                        <b className="text-danger m-lg-1">*</b>
                        {objectiveEdit ? (
                            ''
                        ) : (
                            <i
                            className="fas fa-edit cursor-pointer"
                            onClick={() => setObjectiveEdit(true)}
                            ></i>
                        )}
                    </label>
                    {/* <textarea
                        rows={7}
                        disabled={state.loading || [trialCompleteStatus].includes(kpiDataProp.workFlowStatus)}
                        name={'objective'}
                        value={kpiDataProp.objective}
                        onChange={handleSelectProp}
                        onBlur={handleErrorKpis}
                        onFocus={() => resetSelectError('objective')}
                        className={`w-100 ${kpiDataProp.objectiveError ? 'error' : ''
                            }`}
                    /> */}
                    {
                        objectiveEdit ? (<TinyMCEEditor
                            value={kpiDataProp.objective}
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
                            className={`w-100 ${kpiDataProp.objectiveError ? 'error' : ''}`}
                            onEditorChange={(e:any)=>handleEditorTextProp(e,'objective')}
                        />) : (
                            <div>
                                <span dangerouslySetInnerHTML={{ __html: kpiDataProp.objective}} />
                            </div>
                        )
                    }
                    <MessageAlertDiv
                        message={kpiDataProp.objectiveError}
                        type={'error'}
                    />
                </div>
                <div className="form-outline mb-4 formInput col-sm-12 ">
                    <label className="form-label" htmlFor="form2Example1">
                        Inference
                        <b className="text-danger m-lg-1">*</b>
                        {InferenceEdit ? (
                        ''
                        ) : (
                        <i
                            className="fas fa-edit cursor-pointer"
                            onClick={() => setInferenceEdit(true)}
                        ></i>
                        )}
                    </label>
                    {/* <textarea
                        rows={7}
                        disabled={state.loading || [ trialCompleteStatus].includes(kpiDataProp.workFlowStatus)}
                        name={'inference'}
                        value={kpiDataProp.inference}
                        onBlur={handleErrorKpis}
                        onFocus={() => resetSelectError('inference')}
                        onChange={handleSelectProp}
                        className={`w-100 ${kpiDataProp.inferenceError ? 'error' : ''
                            }`}
                    /> */}
                    {
                        InferenceEdit ? (
                            <TinyMCEEditor
                        value={kpiDataProp.inference}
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
                        className={`w-100 ${kpiDataProp.inferenceError ? 'error' : ''}`}
                        onEditorChange={(e:any)=>handleEditorTextProp(e,'inference')}
                    />
                        ) : (
                        <div>
                            <span dangerouslySetInnerHTML={{ __html: kpiDataProp.inference}} />
                        </div>)
                    }
                    
                    <MessageAlertDiv
                        message={kpiDataProp.inferenceError}
                        type={'error'}
                    />
                </div>
            </div>
            <div className="d-flex flex-wrap justify-content-end">
                <button
                    type="button"
                    className="btn btn-primary ms-2"
                    onClick={handleUpdate}
                    disabled={state.loading || [trialCompleteStatus].includes(kpiDataProp.workFlowStatus)}
                >
                    Update
                </button>
            </div>
        </div>
    )
}