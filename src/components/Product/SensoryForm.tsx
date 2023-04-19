import React, { useEffect, useState } from 'react';
import { GetCategoryOption, LoaderButtonIcon, MessageAlertDiv } from "../../helper";
import Select, { ReactSelectInterface } from "../Select";
import { useAppSelector, useAppDispatch } from '../../hooks';
import { createTrial, getSensoryTrialForEdit, getTrialByFormulationId, updateTrial } from '../../slices/productKpis';

export const SensoryForm = (props: { loading: boolean, formulationId: number }) => {
    const { loading, formulationId } = props;
    const dispatch = useAppDispatch();
    const productTeamMembers = useAppSelector((state) => state.productTeamMembers.data);
    const productFormulationTrialData = useAppSelector((state) => state.productKpis.productSensoryTrial);
    const productSensoryEvaluations = useAppSelector((state) => state.productKpis.sensoryKPIData);
    const productTeamMembersOptions = GetCategoryOption(productTeamMembers as any);

    const defaultValue = {
        sensoryKPI: 0,
        kpiValue: '',
        userId: 0,
        userName: '',
        sensoryKPIError: '',
        kpiValueError: '',
        userIdError: '',
        userNameError: '',
        id: 0
    }
    const [state, setState] = useState(defaultValue);
    const [isLoading, setIsLoading] = useState(false);

    useEffect(() => {
        if (productFormulationTrialData) {
            const { user_product_sensory_evaluation_kpi_id, sensory_evaluation_kpi_value, sensory_evaluation_kpi_user_id, sensory_evaluation_kpi_user_name, id } = productFormulationTrialData;
            setState({
                sensoryKPI: user_product_sensory_evaluation_kpi_id,
                kpiValue: sensory_evaluation_kpi_value,
                userId: sensory_evaluation_kpi_user_id,
                userName: sensory_evaluation_kpi_user_name,
                sensoryKPIError: '',
                kpiValueError: '',
                userIdError: '',
                userNameError: '',
                id
            })
        } else {
            setState(defaultValue)
        }
    }, [productFormulationTrialData])
    useEffect(() => {
        return () => {
            dispatch(getSensoryTrialForEdit(null));
        }
    }, [])

    const resetErrorMessage = (
        e: React.ChangeEvent<
            HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
        >
    ) => {
        const { name } = e.target;
        setState((prevState) => ({ ...prevState, [`${name}Error`]: '' }));
    };

    const resetSelectError = (name: string) => {
        setState((prevState) => ({ ...prevState, [`${name}Error`]: `` }));
    };

    const handleSelectProp = (e: ReactSelectInterface) => {
        const { name, value } = e.target;
        setState({
            ...state,
            [name]: value
        }),
            validate({
                ...state,
                [name]: value
            })
    };

    const validate = (stateClone = null) => {
        let error = false;
        const clonedState: any = stateClone || state;
        setState((prevState) => ({
            ...prevState,
            sensoryKPIError: '',
            kpiValueError: '',
            userIdError: '',
            userNameError: '',
        }));
        if (clonedState.kpiValue.trim() === '') {
            setState((prevState) => ({
                ...prevState,
                kpiValueError: 'trial_kpi_value.required',
            }));
            error = true;
        }
        if (!clonedState.userId) {
            setState((prevState) => ({
                ...prevState,
                userIdError: 'trial_user_id.required',
            }));
            error = true;
        }
        if (clonedState.userName === '') {
            setState((prevState) => ({
                ...prevState,
                userNameError: 'trial_user_name.required',
            }));
            error = true;
        }
        if (!clonedState.sensoryKPI) {
            setState((prevState) => ({
                ...prevState,
                sensoryKPIError: 'trial_kpi_id.required',
            }));
            error = true;
        }
        return !error;
    };

    const handleSubmit = async (event: React.MouseEvent<HTMLButtonElement>) => {
        event.preventDefault();
        if (validate()) {
            setIsLoading(true);
            const { kpiValue, sensoryKPI, userId, userName } = state;
            const data = { sensory_evaluation_kpi_value: kpiValue, user_product_sensory_evaluation_kpi_id: sensoryKPI, sensory_evaluation_kpi_user_id: userId, sensory_evaluation_kpi_user_name: userName, user_product_formulation_id: formulationId };
            if(!productFormulationTrialData) {

                await (dispatch(createTrial({ formulationTrials: [data] }, async (status, kpiResponse) => {
                    console.log('added trial')
                    await dispatch(getTrialByFormulationId(formulationId))
                    setState(defaultValue)
                })))
            } else {
                await (dispatch(updateTrial({ formulationTrials: [{...data, id: state.id}] }, async (status, kpiResponse) => {
                    console.log('updated trial')
                    await dispatch(getTrialByFormulationId(formulationId))
                    setState(defaultValue)
                }))) 
            }
        }
        setIsLoading(false);
    }
    return <>
    <h4 className="mt-4">{productFormulationTrialData ? 'Update' : 'Create'} Formulation Trial</h4>
        <div className="row">

            <div className="form-outline mb-4 formInput col-sm-6">
                <label className="form-label" htmlFor="form2Example1">
                    Sensory Evaluation KPI
                    <b className="text-danger m-lg-1">*</b>
                </label>
                <Select
                    value={state.sensoryKPI}
                    placeholder={'Select Sensory Evaluation KPI'}
                    name="sensoryKPI"
                    onChange={handleSelectProp}
                    required={true}
                    disabled={loading || isLoading}
                    options={productSensoryEvaluations.map(val => { return { label: val.sensory_evaluation_kpi, value: val.id } })}
                    onFocus={() => resetSelectError('sensoryKPI')}
                    className={`single-form-select ${state.sensoryKPIError ? 'error' : ''
                        }`}
                />
                <MessageAlertDiv
                    message={state.sensoryKPIError}
                    type={'error'}
                />
            </div>


            <div className="form-outline formInput col-sm-6">
                <label className="form-label fmtBold" htmlFor="form2Example1">
                    KPI value
                </label>
                <div className="formulationName">
                    <input
                        type="text"
                        id="kpiValue"
                        name="kpiValue"
                        placeholder={'Enter KPI value'}
                        disabled={loading || isLoading}
                        value={state.kpiValue}
                        onChange={handleSelectProp}
                    />
                    <MessageAlertDiv message={state.kpiValueError} type="error" />
                </div>
            </div>
        </div>

        <div className="row">

            <div className="form-outline mb-4 formInput col-sm-6">
                <label className="form-label" htmlFor="form2Example1">
                    User Id
                    <b className="text-danger m-lg-1">*</b>
                </label>
                <Select
                    value={state.userId}
                    placeholder={'Select User'}
                    name="userId"
                    onChange={handleSelectProp}
                    required={true}
                    disabled={loading || isLoading}
                    options={productTeamMembersOptions}
                    onFocus={() => resetSelectError('userId')}
                    className={`single-form-select ${state.userIdError ? 'error' : ''
                        }`}
                />
                <MessageAlertDiv
                    message={state.userIdError}
                    type={'error'}
                />
            </div>

            <div className="form-outline formInput col-sm-6">
                <label className="form-label fmtBold" htmlFor="form2Example1">
                    User Name
                </label>
                <div className="formulationName">
                    <input
                        type="text"
                        id="userName"
                        name="userName"
                        placeholder={'Enter User Name'}
                        disabled={loading || isLoading}
                        value={state.userName}
                        onChange={handleSelectProp}
                    />
                    <MessageAlertDiv message={state.userNameError} type="error" />
                </div>
            </div>
        </div>
        <div className="col-sm-12 mt-2 d-flex justify-content-end w-100 align-items-center flex-wrap">
            <button
                className="btn-primary"
                type={'submit'}
                disabled={isLoading || loading}
                onClick={handleSubmit}
            >
                {productFormulationTrialData ? 'Update' : 'Submit'}
                <LoaderButtonIcon loading={loading || isLoading} />
            </button>
            {productFormulationTrialData && <button
                className="btn-primary"
                type={'button'}
                disabled={isLoading || loading}
                onClick={() => {
                    dispatch(getSensoryTrialForEdit(null))
                }}
            >
                Create a new trial
                <LoaderButtonIcon loading={loading || isLoading} />
            </button>}
        </div>


    </>
};