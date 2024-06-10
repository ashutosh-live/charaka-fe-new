import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import type { AppDispatch } from '../store';
import { pushAlertMessage } from './alerts';
import * as ProductService from '../services/products';
import { closeDialog } from './dialog';

export interface ProductKPIs {
    productKPIDetails: any;
    id: number;
    user_product_id: number,
    user_product_kpi_lookup_id: number,
    user_product_variant_id: number,
    kpi_level: number,
    kpi_value: string,
    created_at: null | string;
    created_by: null | string;
    updated_at: null | string;
    updated_by: null | string;
}

export interface ProductKPIListing {
    id: number;
    name: string,
    is_quantify: number,
    created_at: null | string;
    created_by: null | string;
    updated_at: null | string;
    updated_by: null | string;
}

export interface ProductSensoryKPI {
  id: number;
  user_product_id: number,
  user_product_kpi_lookup_id: number,
  sensory_evaluation_kpi: string,
  description: object,
  created_at: null | string;
  created_by: null | string;
  updated_at: null | string;
  updated_by: null | string;
}
export interface ProductSensoryTrial {
  id: number;
  user_product_sensory_evaluation_kpi_id: number,
  user_product_formulation_id: number,
  sensory_evaluation_kpi_value: string,
  sensory_evaluation_kpi_user_id: number, 
  sensory_evaluation_kpi_user_name: string,
  sensory_evaluation_kpi: string,
  assessment_date?:Date,
  created_at: null | string;
  created_by: null | string;
  updated_at: null | string;
  updated_by: null | string;
}
export interface ProductSensoryKpiLisitng {
  id: number;
  description: JSON |null,
  high: string,
  low: string,
  mid:string,
  sensory_evaluation_kpi:string,
  created_at: null | string;
  created_by: null | string;
  updated_at: null | string;
  updated_by: null | string;
}

interface ProductTeamMembersState {
    kpiListing: ProductKPIListing[];
    productKpiData: ProductKPIs[],
    sensoryKPIData: ProductSensoryKPI[],
    productSensoryTrialList: ProductSensoryTrial[],
    productSensoryTrial: ProductSensoryTrial | null,
    sensoryKpiListing: ProductSensoryKpiLisitng[]
  }

  
  // Define the initial state using that type
  const initialState: ProductTeamMembersState = {
    kpiListing: [],
    productKpiData: [],
    sensoryKPIData: [],
    productSensoryTrialList: [],
    productSensoryTrial: null,
    sensoryKpiListing:[]
  };
  
  export const productKPISlice = createSlice({
    name: 'productKpis',
    initialState,
    reducers: {
      saveProductKpiListing: (
        state,
        action: PayloadAction<ProductKPIListing[]>
      ) => {
        return {...state, kpiListing: action.payload}
      },
      saveSensoryKpiListing: (
        state,
        action: PayloadAction<ProductSensoryKpiLisitng[]>
      ) => {
        return {...state, sensoryKpiListing: action.payload}
      },
      saveKPIs: (
        state,
        action: PayloadAction<ProductKPIs[]>
      ) => {
        return {...state, productKpis: action.payload}
      },
      saveProductKPIData: (
        state,
        action: PayloadAction<ProductKPIs[]>
      ) => {
        return {...state, productKpiData: action.payload}
      },
      saveProductSensoryKPIData: (
        state,
        action: PayloadAction<ProductSensoryKPI[]>
      ) => {
        return {...state, sensoryKPIData: action.payload}
      },
      saveProductSensoryTrialList: (
        state,
        action: PayloadAction<ProductSensoryTrial[]>
      ) => {
        return {...state, productSensoryTrialList: action.payload}
      },
      saveProductSensoryTrial: (
        state,
        action: PayloadAction<ProductSensoryTrial>
      ) => {
        return {...state, productSensoryTrial: action.payload}
      },
    },
  });
  
  const { saveProductKpiListing: saveProductKpi, saveProductKPIData, saveProductSensoryKPIData, saveProductSensoryTrialList, saveProductSensoryTrial,saveSensoryKpiListing:saveSensoryKpi } = productKPISlice.actions;
  
  export const getProductKpi = () => async (dispatch: AppDispatch) => {
    const response = await ProductService.getProductKPI();
    if (!response.status) {
      dispatch(pushAlertMessage({ type: 'error', message: response.message }));
    } else {
      dispatch(saveProductKpi(response.data));
    }
  };
  export const deleteSensoryEvaluationKPI = (ids: number[], callBack: Function) => async (dispatch: AppDispatch) => {
    const response = await ProductService.deleteSensoryEvaluationKPI(ids);
    if (!response.status) {
      dispatch(pushAlertMessage({ type: 'error', message: response.message }));
    } else {
        callBack && callBack();
    }
  };

  export const deleteFormulationTrial = (ids: number[], callBack: Function) => async (dispatch: AppDispatch) => {
    const response = await ProductService.deleteFormulationTrial(ids);
    if (!response.status) {
      dispatch(pushAlertMessage({ type: 'error', message: response.message }));
    } else {
      dispatch(pushAlertMessage({ type: 'success', message: response.message }));
      dispatch(closeDialog());
      callBack && callBack();
    }
  };

  export const createKPI =
  (params: any, callBack: (status: boolean, response: any) => void) =>
  async (dispatch: AppDispatch) => {
    const { status, ...response } = await ProductService.createKPI(params);
    if (!status) {
      dispatch(
        pushAlertMessage({
          type: 'error',
          message: response.message,
          skip: response.errors?.length > 0,
        })
      );
    } else {
    }
    callBack(status, response);
  };

  export const createSensoryKPI =
  (params: any, callBack: (status: boolean, response: any) => void) =>
  async (dispatch: AppDispatch) => {
    const { status, ...response } = await ProductService.createSensoryKPI(params);
    if (!status) {
      dispatch(
        pushAlertMessage({
          type: 'error',
          message: response.message,
          skip: response.errors?.length > 0,
        })
      );
    } else {
    }
    callBack(status, response);
  };

  export const createTrial =
  (params: any, callBack: (status: boolean, response: any) => void) =>
  async (dispatch: AppDispatch) => {
    const { status, ...response } = await ProductService.createTrial(params);
    if (!status) {
      dispatch(
        pushAlertMessage({
          type: 'error',
          message: response.message,
          skip: response.errors?.length > 0,
        })
      );
    } else {
      dispatch(
        pushAlertMessage({ message: 'trial.created', type: 'success' })
      );
    }
    callBack(status, response);
  };

  export const updateSensoryEvaluationKPI = (params: any, callBack: (status: boolean, response: any) => void) =>
  async (dispatch: AppDispatch) => {
    const { status, ...response } = await ProductService.updateSensoryEvaluationKPI(params);
    if (!status) {
      dispatch(
        pushAlertMessage({
          type: 'error',
          message: response.message,
          skip: response.errors?.length > 0,
        })
      );
    } else {
    //   dispatch(
    //     pushAlertMessage({ message: 'product.created', type: 'success' })
    //   );
    }
    callBack(status, response);
  };

  export const updateTrial = (params: any, callBack: (status: boolean, response: any) => void) =>
  async (dispatch: AppDispatch) => {
    const { status, ...response } = await ProductService.updateTrial(params);
    if (!status) {
      dispatch(
        pushAlertMessage({
          type: 'error',
          message: response.message,
          skip: response.errors?.length > 0,
        })
      );
    } else {
      dispatch(
        pushAlertMessage({ message: 'Trial Updated successfully!', type: 'success' })
      );
    }
    callBack(status, response);
  };

  export const updateKPI =
  (params: any, callBack: (status: boolean, response: any) => void) =>
  async (dispatch: AppDispatch) => {
    const { status, ...response } = await ProductService.updateKPI(params);
    if (!status) {
      dispatch(
        pushAlertMessage({
          type: 'error',
          message: response.message,
          skip: response.errors?.length > 0,
        })
      );
    } else {
    //   dispatch(
    //     pushAlertMessage({ message: 'product.created', type: 'success' })
    //   );
    }
    callBack(status, response);
  };
  export const getKPIByProductId = (id: number) => async (dispatch: AppDispatch) => {
    const response = await ProductService.getKPIByProductId(id);
    if (!response.status) {
      dispatch(pushAlertMessage({ type: 'error', message: response.message }));
    } else {
      dispatch(saveProductKPIData(response.data));
    }
  };
  export const getTrialByFormulationId = (id: number) => async (dispatch: AppDispatch) => {
    const response = await ProductService.getTrialByFormulationId(id);
    if (!response.status) {
      dispatch(pushAlertMessage({ type: 'error', message: response.message }));
    } else {
      dispatch(saveProductSensoryTrialList(response.data));
    }
  };

  export const getSensoryEvaluationKPIByProductId = (id: number) => async (dispatch: AppDispatch) => {
    const response = await ProductService.getSensoryEvaluationKPIByProductId(id);
    if (!response.status) {
      dispatch(pushAlertMessage({ type: 'error', message: response.message }));
    } else {

      dispatch(saveProductSensoryKPIData(response.data));
    }
  };

  export const editDefaultSensoryEvaluationKPIByFoodCategoryId = (payload: Array<any>) => async (dispatch: AppDispatch) => {
    const response = await ProductService.editDefaultSensoryEvaluationKPIByFoodCategoryId( payload);
    if (!response.status) {
      dispatch(pushAlertMessage({ type: 'error', message: response.message }));
    } else {
      dispatch(
        pushAlertMessage({ type: 'success', message: response.message })
      );
    }
  };

  export const getSensoryTrialForEdit = (data: any) => async (dispatch: AppDispatch) => {
    dispatch(saveProductSensoryTrial(data));
  };


  export const getSensoryKpi = () => async (dispatch: AppDispatch) => {
    const response = await ProductService.sensoryEvaluationKpi();
    if (!response.status) {
      dispatch(pushAlertMessage({ type: 'error', message: response.message }));
    } else {
      dispatch(saveSensoryKpi(response.data));
    }
  };
  export const deleteProductKPI = (ids: number[], callBack: Function) => async (dispatch: AppDispatch) => {
    const response = await ProductService.deleteProductKPI(ids);
    if (!response.status) {
      dispatch(pushAlertMessage({ type: 'error', message: response.message }));
    } else {
        callBack && callBack();
    }
  };

export const productPrimaryKPIID = 0;

export default productKPISlice.reducer;
