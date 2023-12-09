import React, { useEffect, useState } from 'react';
import * as Images from '../../assets/images';
import { GetProductFormulationsOption, GetProductsOption, MessageAlertDiv } from '../../helper';
import Select, { ReactSelectInterface } from '../Select';
import { useAppDispatch, useAppSelector } from '../../hooks';
import { GetProductFormulations, GetSecondProductFormulations, getProducts } from '../../slices';
import _, { first } from 'lodash';
import { useNavigate } from 'react-router-dom';

type Props = {
    submit: (name: string) => void;
    type: string,
    close: () => void;
};

export interface IStateProps {
    name: string;
    first_product_id: string;
    first_formulation_id: string;
    second_product_id: string;
    second_formulation_id: string;
}

export interface IErrorMessageProps {
    name_error: string;
    first_product_id_error: string;
    first_formulation_id_error: string;
    second_product_id_error: string;
    second_formulation_id_error: string;
}

const AddDualTriangleTrialFormulationLogModel = (props: Props) => {
    const { submit, type, close } = props;
    const dispatch = useAppDispatch();
    const navigate = useNavigate();

    const { rows: products } = useAppSelector((state) => state.product.products);
    const productFormulationList = useAppSelector(
        (state) => state.searchReplacement.productFormulationList
    );
    const secondProductFormulationList = useAppSelector(
        (state) => state.searchReplacement.secondProductFormulationList
    );
    const productsListOptions = GetProductsOption(products);
    const productFormulationsListOptions = GetProductFormulationsOption(productFormulationList);
    const secondProductFormulationsListOptions = GetProductFormulationsOption(secondProductFormulationList);
    const [state, setState] = useState<IStateProps>({ name: '', first_product_id: '', first_formulation_id: '', second_product_id: '', second_formulation_id: '' });
    const [errorMessage, setErrorMessage] = useState<IErrorMessageProps>({ name_error: '', first_product_id_error: '', first_formulation_id_error: '', second_product_id_error: '', second_formulation_id_error: '' });

    useEffect(() => {
        if (products && products.length === 0) {
            dispatch(getProducts({}));
        }
    }, [products])

    useEffect(() => {
        async function getData() {
            await dispatch(GetProductFormulations(+state.first_product_id, {}, () => navigate('/', { replace: true })));
        }
        getData()
    }, [state.first_product_id])

    useEffect(() => {
        async function getData() {
            await dispatch(GetSecondProductFormulations(+state.second_product_id, {}, () => navigate('/', { replace: true })));
        }
        getData()
    }, [state.second_product_id])

    const changeEvent = (event: React.ChangeEvent<HTMLInputElement>) => {
        const {
            target: { value },
        } = event;
        setState({ ...state, name: value })
        setErrorMessage({ ...errorMessage, name_error: '' });
    };

    const handleSelect = (e: ReactSelectInterface) => {
        const { name, value } = e.target;
        setState((prevState: any) => ({
            ...prevState,
            [name]: value,
        }));
        setErrorMessage({ ...errorMessage, [`${name}_error`]: '', });
    };

    const validateAndSubmit = (
        event:
            | React.MouseEvent<HTMLButtonElement>
            | React.FormEvent<HTMLFormElement>
    ) => {
        event.preventDefault();
        if (state.name === '') {
            setErrorMessage({ ...errorMessage, name_error: 'name.required' });
        } else if (state.first_product_id === '') {
            setErrorMessage({ ...errorMessage, first_product_id_error: 'product.required' });
        } else if (state.first_formulation_id === '') {
            setErrorMessage({ ...errorMessage, first_formulation_id_error: 'formulation.required' });
        } else if (state.second_product_id === '') {
            setErrorMessage({ ...errorMessage, second_product_id_error: 'product.required' });
        } else if (state.second_formulation_id === '') {
            setErrorMessage({ ...errorMessage, second_formulation_id_error: 'formulation.required' });
        } else {
            submit({name: state.name, formulationIds: [`${state.first_formulation_id}`, `${state.second_formulation_id}`]});
        }
    };

    return (
        <>
            <h4 className="d-flex align-items-center">
                <img src={Images.PlusCircleSvg} className="me-3 " alt="" />Add {type === 'duoTrio' ? 'Dual' : 'Triangle'} Test
            </h4>

            <form className="mt-4" onSubmit={validateAndSubmit}>
                <div className="form-outline mb-4 formInput">
                    <label className="form-label" htmlFor="form2Example1">
                        Name
                        <b className="text-danger m-lg-1">*</b>
                    </label>
                    <input
                        type="text"
                        name="name"
                        className={errorMessage.name_error ? 'form-control error' : 'form-control'}
                        value={state.name}
                        maxLength={50}
                        onChange={changeEvent}
                        placeholder="Test Name"
                    />
                    <MessageAlertDiv message={errorMessage.name_error} type="error" />
                </div>
                <div className='row'>
                    <div className='col-sm-12'>
                        <label className="form-label" htmlFor="form2Example1">
                            Select First Formulation
                            <b className="text-danger m-lg-1">*</b>
                        </label>
                        <div className='row'>
                            <div className="col-sm-6">
                                <div className="form-outline mb-4 formInput">
                                    <Select
                                        value={state.first_product_id}
                                        placeholder={'Select Product'}
                                        name="first_product_id"
                                        onChange={handleSelect}
                                        required={true}
                                        //   disabled={state.loading}
                                        options={productsListOptions}
                                        //   onFocus={() =>
                                        //     resetSelectError('product_category_id')
                                        //   }
                                        //   onBlur={() =>
                                        //     checkSelectValidation('product_category_id')
                                        //   }
                                        className={`single-form-select ${errorMessage.first_product_id_error ? 'error' : ''
                                            }`}
                                    />
                                    <MessageAlertDiv
                                        message={errorMessage.first_product_id_error}
                                        type={'error'}
                                    />
                                </div>
                            </div>
                            <div className="col-sm-6">
                                <div className="form-outline mb-4 formInput">
                                    <Select
                                        value={state.first_formulation_id}
                                        placeholder={'Select Formulation'}
                                        name="first_formulation_id"
                                        onChange={handleSelect}
                                        required={true}
                                        disabled={state.first_product_id === ''}
                                        options={productFormulationsListOptions}
                                        //   onFocus={() =>
                                        //     resetSelectError('product_category_id')
                                        //   }
                                        //   onBlur={() =>
                                        //     checkSelectValidation('product_category_id')
                                        //   }
                                        className={`single-form-select ${errorMessage.first_formulation_id_error ? 'error' : ''
                                            }`}
                                    />
                                    <MessageAlertDiv
                                        message={errorMessage.first_formulation_id_error}
                                        type={'error'}
                                    />
                                </div>
                            </div>
                        </div>
                    </div>
                    <div className='col-sm-12'>
                        <label className="form-label" htmlFor="form2Example1">
                            Select Second Formulation
                            <b className="text-danger m-lg-1">*</b>
                        </label>
                        <div className='row'>
                            <div className="col-sm-6">
                                <div className="form-outline mb-4 formInput">
                                    <Select
                                        value={state.second_product_id}
                                        placeholder={'Select Product'}
                                        name="second_product_id"
                                        onChange={handleSelect}
                                        required={true}
                                        //   disabled={state.loading}
                                        options={productsListOptions}
                                        //   onFocus={() =>
                                        //     resetSelectError('product_category_id')
                                        //   }
                                        //   onBlur={() =>
                                        //     checkSelectValidation('product_category_id')
                                        //   }
                                        className={`single-form-select ${errorMessage.second_product_id_error ? 'error' : ''
                                            }`}
                                    />
                                    <MessageAlertDiv
                                        message={errorMessage.second_product_id_error}
                                        type={'error'}
                                    />
                                </div>
                            </div>
                            <div className="col-sm-6">
                                <div className="form-outline mb-4 formInput">
                                    <Select
                                        value={state.second_formulation_id}
                                        placeholder={'Select Formulation'}
                                        name="second_formulation_id"
                                        onChange={handleSelect}
                                        required={true}
                                        options={secondProductFormulationsListOptions}
                                        disabled={state.second_product_id === ''}
                                        //   onFocus={() =>
                                        //     resetSelectError('product_category_id')
                                        //   }
                                        //   onBlur={() =>
                                        //     checkSelectValidation('product_category_id')
                                        //   }
                                        className={`single-form-select ${errorMessage.second_formulation_id_error ? 'error' : ''
                                            }`}
                                    />
                                    <MessageAlertDiv
                                        message={errorMessage.second_formulation_id_error}
                                        type={'error'}
                                    />
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

            </form>
            <div className="d-flex flex-wrap justify-content-end mt-4 mb-3">
                <button
                    disabled={!state.name || !state.first_product_id || !state.first_formulation_id || !state.second_product_id || !state.second_formulation_id}
                    type="button"
                    className="btn btn-primary ms-2"
                    onClick={validateAndSubmit}
                >
                    Submit
                </button>
            </div>
        </>
    );
};

export default AddDualTriangleTrialFormulationLogModel;
