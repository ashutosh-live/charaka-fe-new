import React, { useEffect, useState } from 'react';
import * as Images from '../../assets/images';
import {
  GetProductFormulationsOption,
  GetProductsOption,
  Loader,
  MessageAlertDiv,
} from '../../helper';
import Select, { ReactSelectInterface } from '../Select';
import { useAppDispatch, useAppSelector } from '../../hooks';
import {
  GetProductFormulations,
  GetSecondProductFormulations,
  getProducts,
} from '../../slices';
import { useNavigate } from 'react-router-dom';

type Props = {
  submit: (name: string) => void;
  type: string;
  close: () => void;
  foodCategoryId: number | null;
  formulationId:number;
};

export interface IStateProps {
  name: string;
  first_product_id: string;
  first_formulation_id: string;
  second_product_id: string;
  second_formulation_id: string;
  product_ids: (string | number | null)[];
  formulation_ids: (string | number | null)[];
}

export interface IErrorMessageProps {
  name_error: string;
  formulation_id_error: string;
  [key: string]: string;
}

const AddDualTriangleTrialFormulationLogModel = (props: Props) => {
  const { submit, type,formulationId, close, foodCategoryId } = props;
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const { rows: products } = useAppSelector((state) => state.product.products);
  const productFormulationList = useAppSelector((state) => state.searchReplacement.productFormulationList);
  const secondProductFormulationList = useAppSelector(
    (state) => state.searchReplacement.secondProductFormulationList
    );
  const findPrimaryFormulation:any = productFormulationList.length >0 ? productFormulationList.find((el:any)=> el.formulationId ==formulationId) :'';

  const productsListOptions = GetProductsOption(products);
  const secondProductFormulationsListOptions = GetProductFormulationsOption(secondProductFormulationList);
  const defaultFormulationsCount = type === "Hedonic" ? 3 : 2;
  const MAX_FORMULATIONS = 8;
  const [state, setState] = useState<IStateProps>({
    name: '',
    first_product_id: '',
    first_formulation_id: '',
    second_product_id: '',
    second_formulation_id: '',
    product_ids: Array.from({ length: defaultFormulationsCount }).fill('') as (string | number | null)[],
    formulation_ids: Array.from({ length: defaultFormulationsCount }).fill('') as (string | number | null)[],
  });

  const [loading, setLoading] = useState<boolean>(false);

  const [errorMessage, setErrorMessage] = useState<IErrorMessageProps>({
    name_error: '',
    formulation_id_error: '',
  });

  useEffect(() => {
    if (products && products.length === 0) {
      dispatch(
        getProducts({
          ...(foodCategoryId ? { foodCategory: foodCategoryId } : null),
        },null)
      );
    }
  }, [products]);

  const changeEvent = (event: React.ChangeEvent<HTMLInputElement>) => {
    const { target: { value } } = event;
    setState({ ...state, name: value });
    setErrorMessage({ ...errorMessage, name_error: '' });
  };

  const handleSelect = (e: ReactSelectInterface) => {
    const { name, value } = e.target;
    const [field, index] = name.split('_');

    if (field === 'product') {
      setState((prevState) => ({
        ...prevState,
        product_ids: prevState.product_ids.map(
          (id, i) => (i === parseInt(index, 10) ? value : id)
        ),
        formulation_ids: prevState.formulation_ids.map(
          (formulation_id, i) => (i === parseInt(index, 10) ? '' : formulation_id)
        ),
      }));
    } else if (field === 'formulation') {
      setState((prevState) => ({
        ...prevState,
        formulation_ids: prevState.formulation_ids.map(
          (id, i) => (i === parseInt(index, 10) ? value : id)
        ),
      }));
    } else {
      setState((prevState: any) => ({
        ...prevState,
        [name]: value,
      }));
    }
    setErrorMessage({ ...errorMessage, [`${name}_error`]: '' });
  };

  const fetchFormulationData = async (productId: string, index: number) => {
    await dispatch(GetSecondProductFormulations(+productId, {}, () =>
      navigate('/', { replace: true })
    ));
  };

  useEffect(() => {
    if(state.product_ids && state.product_ids.length > 0){
      const fetchFormulationDataForSelectedProducts = async () => {
        const nonEmptyProductIds = state.product_ids.filter((id) => id !== '');
  
        for (const [index, product_id] of nonEmptyProductIds.entries()) {
          await setLoading(true);
          await fetchFormulationData(product_id, index);
          await setLoading(false);
        }
      };
      fetchFormulationDataForSelectedProducts();
    }
  }, [state.product_ids]);

  const validateAndSubmit = (
    event:
      | React.MouseEvent<HTMLButtonElement>
      | React.FormEvent<HTMLFormElement>
  ) => {
    event.preventDefault();

    if (state.name === '') {
      setErrorMessage({ ...errorMessage, name_error: 'name.required' });
    } else {
      setErrorMessage({ ...errorMessage, name_error: '' });
    }

    const hasEmptyProduct = state.product_ids.slice(0, 3).some((id) => id === '');
    const hasEmptyFormulation = state.formulation_ids.slice(0, 3).some((id) => id === '');

    if (type === 'Hedonic' && (hasEmptyProduct || hasEmptyFormulation)) {
      setErrorMessage({
        ...errorMessage,
        formulation_id_error: 'formulation.required',
      });
    } else if (!hasEmptyProduct || !hasEmptyFormulation) {
      setErrorMessage({ ...errorMessage, formulation_id_error: '' });
    }

    if (state.name !== '' && (!hasEmptyProduct && !hasEmptyFormulation)) {
      const formulationIds: (number | string)[] = state.formulation_ids.length > 0 ? state.formulation_ids.filter(obj => obj !== "") : [];
      submit({
        name: state.name,
        formulationIds: [...formulationIds],
      });
    }
  };

  const handleAddNewFormulation = () => {
    if (state.product_ids.length < MAX_FORMULATIONS) {
      setState((prevState) => ({
        ...prevState,
        product_ids: [...prevState.product_ids, ''],
        formulation_ids: [...prevState.formulation_ids, ''],
      }));
    }
  };

  const handleDeleteFormulation = (index: number) => {
    if (index >= 0 && index < state.product_ids.length) {
      const updatedProducts = [...state.product_ids];
      const updatedFormulations = [...state.formulation_ids];

      updatedProducts.splice(index, 1);
      updatedFormulations.splice(index, 1);

      setState({
        ...state,
        product_ids: updatedProducts,
        formulation_ids: updatedFormulations,
      });
    }
  };
  const renderFormulationDivs = () => {
    return state.product_ids.map((_, index) => (
      <div className="col-sm-12" key={index}>
        <label className="form-label" htmlFor={`formulation_${index}`}>
          {`Select ${type ==='duoTrio' ? 'Duo Trio' :type} Formulation ${index + 1}`}
          {index < 3 ? <b className="text-danger m-lg-1">*</b> : ''}
        </label>
        <div className="row">
          <div className="col-sm-6">
            <div className="form-outline mb-4 formInput">
              <Select
                value={state.product_ids[index]}
                placeholder={'Select Product'}
                name={`product_${index}`}
                onChange={handleSelect}
                required={true}
                options={productsListOptions}
                selectedIndex={index}
                className={`single-form-select ${
                  errorMessage[`product_${index}_error`] ? 'error' : ''
                }`}
                menuPosition={true}
              />
              <MessageAlertDiv
                message={errorMessage[`product_${index}_error`]}
                type={'error'}
              />
            </div>
          </div>
          <div className="col-sm-6">
            <div className="form-outline mb-4 formInput">
              <Select
                value={state.formulation_ids[index]}
                placeholder={'Select Formulation'}
                name={`formulation_${index}`}
                onChange={handleSelect}
                required={type === 'Hedonic' && index < 3}
                disabled={state.product_ids[index] === ''}
                options={secondProductFormulationsListOptions.filter(
                  (d) => d.productId === state.product_ids[index]
                )}
                className={`single-form-select ${
                  errorMessage[`formulation_${index}_error`] ? 'error' : ''
                }`}
                menuPosition={true}
              />
              <MessageAlertDiv
                message={errorMessage[`formulation_${index}_error`]}
                type={'error'}
              />
            </div>
          </div>
          {index > 2 ? <div className="col-sm-1">
            <button className="delete-icon delete-icon-test" onClick={() => {handleDeleteFormulation(index)}}>
              <img src={Images.DeleteSvg} alt="" />
            </button>
          </div>: ''}
        </div>
      </div>
    ));
  };

  return (
    <>
    <div className={`${loading ? 'position-relative' : ''}`}>
    {loading ? <div className='position-absolute d-flex justify-content-center align-items-center w-100 h-100' style={{ zIndex: "999"}}>
            <Loader loading={loading} />
        </div>
    : null}
      <h4 className="d-flex align-items-center">
        <img src={Images.PlusCircleSvg} className="me-3 " alt="" />Add{' '}
        {type === 'duoTrio'
          ? 'Duo Trio'
          : type === 'Hedonic'
          ? 'Hedonic'
          : 'Triangle'}{' '}
        Test
      </h4>

      <form className="adonic-test-form mt-4" onSubmit={validateAndSubmit}>
        <div className="form-outline mb-4 formInput">
          <label className="form-label" htmlFor="form2Example1">
            Name
            <b className="text-danger m-lg-1">*</b>
          </label>
          <input
            type="text"
            name="name"
            className={
              errorMessage.name_error ? 'form-control error' : 'form-control'
            }
            value={state.name}
            maxLength={50}
            onChange={changeEvent}
            placeholder="Test Name"
          />
          <MessageAlertDiv message={errorMessage.name_error} type="error" />
        </div>
        <div className="form-outline mb-4 formInput">
          <label className="form-label" htmlFor="form2Example1">
             Primary Formulation
          </label>
          <input
            type="text"
            name="primaryFormulation"
            value={findPrimaryFormulation?.formulationName}
            readOnly={true}
            className={
              'form-control '
            }
            style={{backgroundColor:'#f1f1f1'}}
            disabled
          />
          <MessageAlertDiv message={errorMessage.name_error} type="error" />
        </div>
        <div className="row overflow-auto" style={{ maxHeight: '600px' }}>
          {type === "Hedonic" ? <div className='test-logs'>
                  <button type="button" className="btn btn-primary ms-auto" disabled={state.product_ids.length === MAX_FORMULATIONS} onClick={() => handleAddNewFormulation()}>Add Formulation</button>
          </div>: ''}
          {renderFormulationDivs()}
        </div>

        <div className="d-flex flex-wrap justify-content-end mt-4 mb-3">
          <button
            disabled={
              !state.name ||
              (type === 'Hedonic' &&
                state.formulation_ids.slice(0, 3).some((id) => id === '')) ||
              (type !== 'Hedonic' &&
                state.product_ids.some((id) => id === '') &&
                state.formulation_ids.some((id) => id === ''))
            }
            type="button"
            className="btn btn-primary ms-2"
            onClick={validateAndSubmit}
          >
            Submit
          </button>
        </div>
      </form>
    </div>
    </>
  );
};

export default AddDualTriangleTrialFormulationLogModel;
