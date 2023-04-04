import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import type { AppDispatch } from '../store';
import { pushAlertMessage } from './alerts';
import * as ProductService from '../services/products';

export interface ProductKPIs {
    id: number;
    user_product_id: number,
    user_product_kpi_lookup_id: number,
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

interface ProductTeamMembersState {
    kpiListing: ProductKPIListing[];
    productKpiData: ProductKPIs[]
  }
  
  // Define the initial state using that type
  const initialState: ProductTeamMembersState = {
    kpiListing: [],
    productKpiData: []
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
    },
  });
  
  const { saveProductKpiListing: saveProductKpi, saveProductKPIData } = productKPISlice.actions;
  
  export const getProductKpi = () => async (dispatch: AppDispatch) => {
    const response = await ProductService.getProductKPI();
    if (!response.status) {
      dispatch(pushAlertMessage({ type: 'error', message: response.message }));
    } else {
      dispatch(saveProductKpi(response.data));
    }
  };
//   export const deleteTeamMember = (id: number, callBack: Function) => async (dispatch: AppDispatch) => {
//     const response = await ProductService.deleteTeamMember(id);
//     if (!response.status) {
//       dispatch(pushAlertMessage({ type: 'error', message: response.message }));
//     } else {
//         callBack && callBack();
//     }
//   };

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
    //   dispatch(
    //     pushAlertMessage({ message: 'product.created', type: 'success' })
    //   );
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

export const productPrimaryKPIID = 0;

export default productKPISlice.reducer;
