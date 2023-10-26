import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import type { AppDispatch } from '../store';
import { pushAlertMessage } from './alerts';
import * as ProductService from '../services/products';

export interface ProductTeamMembers {
    id: number;
    user_product_id: number,
    team_member_role_id: number,
    user_id: number,
    created_at: null | string;
    created_by: null | string;
    updated_at: null | string;
    updated_by: null | string;
    first_name: null | string;
    last_name: null | string;
}

export interface Users {
    id: number;
    name: string,
    companyId:number|null
}

export interface ProductTeamMembersRoles {
    id: number;
    name: string,
    status: number,
    created_at: null | string;
    created_by: null | string;
    updated_at: null | string;
    updated_by: null | string;
}

interface ProductTeamMembersState {
    data: Users[];
    roles: ProductTeamMembersRoles[];
    teamMemberData: ProductTeamMembers[],
    productTeamLeadId: number
  }
  
  // Define the initial state using that type
  const initialState: ProductTeamMembersState = {
    data: [],
    roles: [],
    teamMemberData: [],
    productTeamLeadId:0
  };
  
  export const productTeamMemberSlice = createSlice({
    name: 'productTeamMembers',
    initialState,
    reducers: {
      saveUsers: (
        state,
        action: PayloadAction<Users[]>
      ) => {
        console.log(action.type)
        return {...state, data: action.payload}
      },
      saveTeamMemberRoles: (
        state,
        action: PayloadAction<ProductTeamMembersRoles[]>
      ) => {
        return {...state, roles: action.payload}
      },
      saveProductTeamMemberData: (
        state,
        action: PayloadAction<ProductTeamMembers[]>
      ) => {
        return {...state, teamMemberData: action.payload}
      },
       saveTeamRoleIds : (state,
        action: PayloadAction<ProductTeamMembers[]>) => {
        const teamLead = findTeamLead(action.payload);
        if (teamLead) {
          state.productTeamLeadId = teamLead.user_id;
        }
      }
    },
  });
  
  const { saveUsers, saveTeamMemberRoles, saveProductTeamMemberData,saveTeamRoleIds } = productTeamMemberSlice.actions;
  
  const findTeamLead = (arr:ProductTeamMembers[]) => {
    return arr.find((el) => el.team_member_role_id === productTeamMemberLeadRoleId);
  };

  export const getUsers = () => async (dispatch: AppDispatch) => {
    const response = await ProductService.getUsers();
    if (!response.status) {
      dispatch(pushAlertMessage({ type: 'error', message: response.message }));
    } else {
      dispatch(saveUsers(response.data.rowList.map((val: any) => {return {id: val.id, name: val.data.name.label,companyId:val.data.companyId.label}})));
    }
  };
  export const deleteTeamMember = (id: number, callBack: Function) => async (dispatch: AppDispatch) => {
    const response = await ProductService.deleteTeamMember(id);
    if (!response.status) {
      dispatch(pushAlertMessage({ type: 'error', message: response.message }));
    } else {
        callBack && callBack();
    }
  };
  export const getTeamMemberRoles = () => async (dispatch: AppDispatch) => {
    const response = await ProductService.getProductTeamMembersRoles();
    if (!response.status) {
      dispatch(pushAlertMessage({ type: 'error', message: response.message }));
    } else {
      dispatch(saveTeamMemberRoles(response.data));
    }
  };

  export const createTeamMembers =
  (params: any, callBack: (status: boolean, response: any) => void) =>
  async (dispatch: AppDispatch) => {
    const { status, ...response } = await ProductService.createTeamMembers(params);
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
  export const updateTeamMember =
  (params: any, callBack: (status: boolean, response: any) => void) =>
  async (dispatch: AppDispatch) => {
    const { status, ...response } = await ProductService.updateTeamMember(params);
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
  export const getProductTeamMembersByProductId = (id: number) => async (dispatch: AppDispatch) => {
    const response = await ProductService.getProductTeamMembersByProductId(id);
    if (!response.status) {
      dispatch(pushAlertMessage({ type: 'error', message: response.message }));
    } else {
      dispatch(saveProductTeamMemberData(response.data));
      dispatch(saveTeamRoleIds(response.data))
    }
  };
  export const productTeamMemberLeadRoleId = 1

export default productTeamMemberSlice.reducer;
