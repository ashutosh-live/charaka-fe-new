import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import type { AppDispatch } from '../store';
import {
  UserDetailsInterface,
  pushAlertMessage,
  IngredientInterface,
  SaveProductIngredientData,
  SetProductReplacementListData,
  setReplacementGroupList,
  setDefaultReplacementGroupLog,
  setProductAdditivePicklist,
  setProductAdditive,
  setProductFormulationList,
} from '.';
import { closeDialog } from '../slices/dialog';
import * as ProductService from '../services/products';

export interface UserProductPhotosInterface {
  id: number;
  user_product_id: number;
  photo_path: string;
  created_at: string;
  updated_at: string | null;
  deleted_at: string | null;
  default_image: boolean;
}

export interface UserProductDocumentsInterface {
  id: number;
  user_product_id: number;
  file_path: string;
  file: string;
  created_at: string;
  updated_at: string | null;
  created_by?: number;
  updated_by?: number;
}

export interface ProductInterface {
  id: number;
  product_name: string;
  product_category_id: number;
  food_category_id: number;
  user_id: number;
  description: string;
  status: number;
  created_at: string;
  label_image_path: null | string;
  product_photos: UserProductPhotosInterface[];
  product_files: UserProductDocumentsInterface[];
  product_users?: UserDetailsInterface;
  is_test:number;
  product_versions?:any;
  shared_with?:any;
  shared_product_users?:any;
  userProducts ?:any;
  user_product_id?:any;
  created_by ?: any;
  updated_at ?: any;
  updated_by ?: any;
  
}

export interface SharedProductInterface {
  id: number;
  user_product_id: number;
  shared_with: number;
  sharedBy?: string;
  userProducts: UserProductInterface;
  shared_product_users: SharedProductUserInterface;
  status: number;
  created_at: string;
  updated_at: string;
}

interface UserProductInterface extends ProductInterface {
  product_users: UserDetailsInterface;
}

export interface ProductWithAdditivesState extends ProductInterface {
  product_additives: IngredientInterface[] | null;
}

export interface ProductAlreadySharedWithEmails {
  created_at: string;
  id: number;
  shared_with: number;
  status: number;
  updated_at: string;
  user: UserDetailsInterface;
  user_product_id: number;
}

interface ProductState {
  products: ProductsDataInterface;
  sharedProducts: SharedProductsDataInterface;
  popularProducts: ProductsDataInterface;
  product: ProductWithAdditivesState | null;
  productComment: ProductCommentInterface | null;
  emailsProductSharedWith: string[];
  emailsProductAlreadySharedWith: ProductAlreadySharedWithEmails[];
  replacementTags: string[];
  replacementGroupTags: string[];
  productFormulationTags: string[];
  SelectedProductFormulationsIds: number[];
}

interface ProductCommentInterface {
  id: number;
  user_product_id: number;
  comment: string;
  created_at: string;
  updated_at: string;
}

export interface NewProductInterface {
  product_name: string;
  product_category_id: number;
  product_description: string;
  image1: File;
}

export interface UpdateProductInterface {
  product_name: string;
  product_category_id?: number | string | undefined;
  food_category_id?: number | string | undefined;
  product_description: string;
  is_test: boolean;
  product_varient_id?: number | string|undefined;
  product_flavor_id?: number | string|undefined;
}

const defaultProducts: ProductsDataInterface = {
  rows: [],
  count: 0,
  currentPage: 0,
};

const defaultSharedProducts: SharedProductsDataInterface = {
  rows: [],
  count: 0,
  currentPage: 0,
};

// Define the initial state using that type
const initialState: ProductState = {
  products: defaultProducts,
  sharedProducts: defaultSharedProducts,
  popularProducts: defaultProducts,
  product: null,
  emailsProductSharedWith: [],
  emailsProductAlreadySharedWith: [],
  productComment: null,
  replacementTags: [],
  replacementGroupTags: [],
  productFormulationTags: [],
  SelectedProductFormulationsIds: [],
};

interface ProductsDataInterface {
  rows: ProductInterface[];
  count: number;
  currentPage: number;
}

interface ListProductsPayload {
  rows: ProductInterface[];
  count?: number;
  currentPage?: number;
  hasSearched?: boolean;
}

interface SharedProductsDataInterface {
  rows: SharedProductInterface[];
  count: number;
  currentPage: number;
}

interface ListSharedProductsPayload {
  rows: SharedProductInterface[];
  count?: number;
  currentPage?: number;
  hasSearched?: boolean;
}

export interface ProductIdPayload {
  id: number;
}

export interface DeleteProductImagesPayload {
  product_id: number;
  image_ids: number[];
}

export interface DeleteProductDocumentsPayload {
  product_id: number;
  document_ids: number[];
}

export interface AddProductImagePayload extends ProductIdPayload {
  imageParams: FormData;
}

export interface ProductDefaultImagePayload {
  image_id: number | undefined | string;
}

export interface AddProductDocumentPayload extends ProductIdPayload {
  documentParams: FormData;
}

interface NewProductPayload {
  product: ProductWithAdditivesState | null;
}

interface ProductCommentPayloadResponse {
  product: ProductCommentInterface | null;
}

interface GetProductsPayload {
  limit?: number;
  page?: number;
  keyword?: string;
  hasSearched?: boolean;
  productCategory?:number |null;
  foodCategory?:number | null;
  isTest?: boolean;
}

export const productSlice = createSlice({
  name: 'product',
  initialState,
  reducers: {
    ListProductsData: (state, action: PayloadAction<ListProductsPayload>) => {
      let products = AddNewProducts(state.products, action.payload);
      let filteredProducts = products.rows?.filter((product:any)=> !product?.shared_with)
      state.products = {count:filteredProducts.length,
        currentPage:products.currentPage,
        rows:filteredProducts };
    },
    ListSharedProductsData: (
      state,
      action: PayloadAction<ListSharedProductsPayload>
    ) => {
      state.sharedProducts = AddNewProducts(
        state.sharedProducts,
        action.payload
      );
    },
    ListPopularProductsData: (
      state,
      action: PayloadAction<ListProductsPayload>
    ) => {
      state.popularProducts = AddNewProducts(
        state.popularProducts,
        action.payload
      );
    },
    removeProduct: (state, action: PayloadAction<ProductIdPayload>) => {
      state.products = RemoveProduct(state.products, action.payload);
    },
    setProductData: (state, action: PayloadAction<NewProductPayload>) => {
      const { product } = action.payload;
      state.product = product;
    },
    setProductCommentData: (
      state,
      action: PayloadAction<ProductCommentPayloadResponse>
    ) => {
      const { product_comment } = action.payload;
      state.productComment = product_comment;
    },
    addSharedProducts: (state, action: PayloadAction<any>) => {
      state.emailsProductSharedWith = [
        ...state.emailsProductSharedWith,
        ...action.payload,
      ];
    },
    productAlreadySharedWithEmails: (state, action: PayloadAction<any>) => {
      state.emailsProductAlreadySharedWith = [...action.payload];
      state.emailsProductSharedWith = [
        ...state.emailsProductSharedWith,
        ...action.payload.map((obj: any) => obj.user.email),
      ];
    },
    revokeEmailProductAlreadyShared: (state, action: PayloadAction<any>) => {
      state.emailsProductAlreadySharedWith =
        state.emailsProductAlreadySharedWith.filter(
          (obj) => action.payload !== obj.user.id
        );
    },
    SaveReplacementLogTags: (state, action: PayloadAction<string[]>) => {
      state.replacementTags = action.payload;
    },
    SaveReplacementGroupLogTags: (state, action: PayloadAction<string[]>) => {
      state.replacementGroupTags = action.payload;
    },
    SaveProductFormulationLogTags: (state, action: PayloadAction<string[]>) => {
      state.productFormulationTags = action.payload;
    },
    SaveSelectedFormulationIds: (state, action)=>{
      state.SelectedProductFormulationsIds = [...action.payload];
    }
  },
});

const RemoveProduct = (products: any, payload: any) => {
  let newProducts = products.rows.filter((obj: any) => payload.id !== obj.id);
  let count = products.count - 1;
  return { ...products, count: count, rows: newProducts };
};

const AddNewProducts = (products: any, payload: any) => {
  let newProducts = products.rows,
    count = payload.count ?? 0,
    currentPage = payload.currentPage ?? 0;
  if (payload.hasSearched) {
    newProducts = payload.rows || [];
  } else {
    newProducts = !(payload.rows.length < count)
      ? payload.rows
      : [...newProducts, ...payload.rows];
  }
  return {
    ...products,
    count: count ?? 0,
    rows: newProducts,
    currentPage: currentPage,
  };
};

const {
  ListProductsData,
  ListSharedProductsData,
  ListPopularProductsData,
  removeProduct,
  setProductData,
  addSharedProducts,
  setProductCommentData,
  productAlreadySharedWithEmails,
  revokeEmailProductAlreadyShared,
  SaveReplacementLogTags,
  SaveReplacementGroupLogTags,
  SaveProductFormulationLogTags,
  SaveSelectedFormulationIds,
} = productSlice.actions;

export const createProduct =
  (params: FormData, callBack: (status: boolean, response: any) => void) =>
  async (dispatch: AppDispatch) => {
    const { status, ...response } = await ProductService.createProduct(params);
    if (!status) {
      dispatch(
        pushAlertMessage({
          type: 'error',
          message: response.message,
          skip: response.errors?.length > 0,
        })
      );
    } else {
      dispatch(setProductData({ product: response.data }));
      dispatch(
        pushAlertMessage({ message: 'product.created', type: 'success' })
      );
    }
    callBack(status, response);
  };

export const updateProduct =
  (
    id: number,
    params: UpdateProductInterface,
    callBack: (status: boolean, response: any) => void
  ) =>
  async (dispatch: AppDispatch) => {
    const { status, ...response } = await ProductService.updateProduct(
      id,
      params
    );
    if (!status) {
      dispatch(
        pushAlertMessage({
          type: 'error',
          message: response.message,
          skip: response.errors?.length > 0,
        })
      );
    } else {
      // dispatch(setProductData({ product: response.data }));
      dispatch(
        pushAlertMessage({ message: 'product.updated', type: 'success' })
      );
    }
    callBack(status, response);
  };

export const getProduct =
  (id: number, callBack?: VoidFunction) => async (dispatch: AppDispatch) => {
    const response = await ProductService.getProduct(id);
    if (!response.status) {
      dispatch(pushAlertMessage({ type: 'error', message: response.message }));
      if (callBack) {
        callBack();
      }
    } else {
      dispatch(setProductData({ product: response.data }));
      dispatch(
        setProductCommentData({
          product_comment: response.data.product_comment,
        })
      );
      dispatch(SaveProductIngredientData(response.data?.product_additives));
      dispatch(SetProductReplacementListData(response.data?.replacementData));
      dispatch(setReplacementGroupList(response.data?.replacementGroupList));
      dispatch(setDefaultReplacementGroupLog());
      dispatch(
        setProductAdditivePicklist(response.data?.productAdditivePicklist)
      );
      dispatch(setProductAdditive(response.data?.product_additives))
    }
    return response.data;
  };

  export const getRefreshProduct =
  (id: number, callBack?: VoidFunction) => async (dispatch: AppDispatch) => {
    const response = await ProductService.getProduct(id);
    if (!response.status) {
      dispatch(pushAlertMessage({ type: 'error', message: response.message }));
      if (callBack) {
        callBack();
      }
    } else {
      dispatch(setProductData({ product: response.data }));
      dispatch(SaveProductIngredientData(response.data?.product_additives));
      dispatch(SetProductReplacementListData(response.data?.replacementData));
      dispatch(
        setProductCommentData({
          product_comment: response.data.product_comment,
        })
      );
   
    }
    return response.data;
  };
export const getProducts =
  (query: GetProductsPayload,checkAddDualTriangleModel?:number|null) => async (dispatch: AppDispatch) => {
    const response = await ProductService.getProducts(query);
    if (!response.status) {
      dispatch(pushAlertMessage({ type: 'error', message: response.message }));
    } else {
      if(checkAddDualTriangleModel !== null)
      {
       dispatch(setProductFormulationList([]))
      } 
      dispatch(
        ListProductsData({
          rows: response.data.rows,
          count: response.data.count,
          currentPage: query.page,
          hasSearched: query.hasSearched,
        })
      );
    }
  };

export const getSharedProducts =
  (query: GetProductsPayload) => async (dispatch: AppDispatch) => {
    const response = await ProductService.getSharedProducts(query);
    if (!response.status) {
      dispatch(pushAlertMessage({ type: 'error', message: response.message }));
    } else {
      dispatch(
        ListSharedProductsData({
          rows: response.data.rows,
          count: response.data.count,
          currentPage: query.page,
          hasSearched: query.hasSearched,
        })
      );
    }
  };

export const getPopularProducts =
  (query: GetProductsPayload) => async (dispatch: AppDispatch) => {
    const response = await ProductService.getPopularProducts(query);
    if (!response.status) {
      dispatch(pushAlertMessage({ type: 'error', message: response.message }));
    } else {
      dispatch(
        ListPopularProductsData({
          rows: response.data.rows,
          count: response.data.count,
          currentPage: query.page,
          hasSearched: query.hasSearched,
        })
      );
    }
  };

export const deleteProduct =
  (payload: ProductIdPayload, callback?: VoidFunction) =>
  async (dispatch: AppDispatch) => {
    const response: any = await ProductService.deleteProduct(payload);
    if (!response.status) {
      dispatch(pushAlertMessage({ type: 'error', message: response.message }));
    } else {
      dispatch(removeProduct(payload));
      if (callback) {
        callback();
      }
      dispatch(
        pushAlertMessage({ message: 'product.deleted', type: 'success' })
      );
    }
  };

export const deleteProductImage =
  (
    payload: DeleteProductImagesPayload,
    successMessage?: boolean,
    callback?: Function
  ) =>
  async (dispatch: AppDispatch) => {
    const response: any = await ProductService.deleteProductImage(payload);
    if (!response.status) {
      dispatch(pushAlertMessage({ type: 'error', message: response.message }));
    } else if (successMessage) {
      dispatch(
        pushAlertMessage({ type: 'success', message: response.message })
      );
    }
    callback && callback(response);
  };

export const addProductImages =
  (
    payload: AddProductImagePayload,
    successMessage?: boolean,
    callback?: Function
  ) =>
  async (dispatch: AppDispatch) => {
    const response: any = await ProductService.addProductImages(payload);
    if (!response.status) {
      dispatch(pushAlertMessage({ type: 'error', message: response.message }));
    } else if (successMessage) {
      dispatch(
        pushAlertMessage({ type: 'success', message: response.message })
      );
    }
    callback && callback(response);
  };

export const SetProductDefaultImage =
  (
    productId: number,
    params: ProductDefaultImagePayload,
    successMessage?: boolean,
    callback?: Function
  ) =>
  async (dispatch: AppDispatch) => {
    const response: any = await ProductService.setProductDefaultImage(
      productId,
      params
    );
    if (!response.status) {
      dispatch(pushAlertMessage({ type: 'error', message: response.message }));
    } else if (successMessage) {
      dispatch(
        pushAlertMessage({ type: 'success', message: response.message })
      );
    }
    callback && callback(response);
  };

export const createSharedProducts =
  (
    productId: number,
    encryptedProductId: string,
    emailsArray: string[],
    callback?: Function
  ) =>
  async (dispatch: AppDispatch) => {
    const response: any = await ProductService.addSharedProduct(
      productId,
      encryptedProductId,
      emailsArray
    );
    if (!response.status) {
      dispatch(pushAlertMessage({ type: 'error', message: response.message }));
    } else {
      if (response.data.EmailSharedWith.length > 0) {
        dispatch(addSharedProducts(response.data.EmailSharedWith));
        if (response.status)
          dispatch(
            pushAlertMessage({ type: 'success', message: response.message })
          );
      }
      callback && callback(response);
    }
  };

export const getEmailsListProductAlreadyShared =
  (productId: number, callback?: Function) => async (dispatch: AppDispatch) => {
    const response: any =
      await ProductService.getListEmailsProductAlreadySharedWith(productId);
    if (!response.status) {
      dispatch(pushAlertMessage({ type: 'error', message: response.message }));
    } else {
      dispatch(productAlreadySharedWithEmails(response.data));
    }
    callback && callback(response);
  };

export const revokeUserEmailProductAccess =
  (productId: number, userId: number, callback?: Function) =>
  async (dispatch: AppDispatch) => {
    const response: any =
      await ProductService.RevokeEmailProductAlreadySharedWith(
        productId,
        userId
      );
    if (!response.status) {
      dispatch(pushAlertMessage({ type: 'error', message: response.message }));
    } else {
      dispatch(revokeEmailProductAlreadyShared(userId));
      dispatch(
        pushAlertMessage({ type: 'success', message: response.message })
      );
    }
    callback && callback(response);
  };

export const SaveProductComment =
  (productId: number, comment: string, callback?: Function) =>
  async (dispatch: AppDispatch) => {
    const response: any = await ProductService.SaveProductComment(
      productId,
      comment
    );
    if (!response.status) {
      dispatch(pushAlertMessage({ type: 'error', message: response.message }));
    } else {
      dispatch(setProductCommentData({ product_comment: response.data }));
      dispatch(
        pushAlertMessage({ type: 'success', message: response.message })
      );
    }
    callback && callback(response);
  };

export const GetReplacementLogTags =
  (productId: number, callback?: Function) => async (dispatch: AppDispatch) => {
    dispatch(SaveReplacementLogTags([]));
    const response: any = await ProductService.GetReplacementLogTags(productId);
    if (!response.status) {
      dispatch(pushAlertMessage({ type: 'error', message: response.message }));
    } else {
      dispatch(SaveReplacementLogTags(response.data));
    }
    callback && callback(response);
  };

export const GetReplacementGroupLogTags =
  (productId: number, callback?: Function) => async (dispatch: AppDispatch) => {
    dispatch(SaveReplacementGroupLogTags([]));
    const response: any = await ProductService.GetReplacementGroupLogTags(
      productId
    );
    if (!response.status) {
      dispatch(pushAlertMessage({ type: 'error', message: response.message }));
    } else {
      dispatch(SaveReplacementGroupLogTags(response.data));
    }
    callback && callback(response);
  };
export const GetProductFormulationLogTags =
  (productId: number, callback?: Function) => async (dispatch: AppDispatch) => {
    dispatch(SaveProductFormulationLogTags([]));
    const response: any = await ProductService.GetProductFormulationLogTags(
      productId
    );
    if (!response.status) {
      dispatch(pushAlertMessage({ type: 'error', message: response.message }));
    } else {
      dispatch(SaveProductFormulationLogTags(response.data));
    }
    callback && callback(response);
  };

export const SetSelectedProductFormulationIds =
(formulationIdsList:number[], callback?: Function) => async (dispatch: AppDispatch) => {
  dispatch(SaveSelectedFormulationIds(formulationIdsList));
};

export const CreateReplacementGroup =
  (productId: number, replacementData: any, callback?: Function) =>
  async (dispatch: AppDispatch) => {
    const response: any = await ProductService.CreateReplacementGroups(
      productId,
      replacementData
    );
    if (!response.status) {
      dispatch(pushAlertMessage({ type: 'error', message: response.message }));
    } else {
      dispatch(
        pushAlertMessage({ type: 'success', message: response.message })
      );
      dispatch(closeDialog());
    }
    callback && callback(response);
  };

export const UpdateReplacementGroup =
  (
    productId: number,
    groupId: number,
    replacementData: any,
    callback?: Function
  ) =>
  async (dispatch: AppDispatch) => {
    const response: any = await ProductService.updateReplacementGroup(
      productId,
      groupId,
      replacementData
    );
    if (!response.status) {
      dispatch(pushAlertMessage({ type: 'error', message: response.message }));
    } else {
      dispatch(
        pushAlertMessage({ type: 'success', message: response.message })
      );
      dispatch(closeDialog());
    }
    callback && callback(response);
  };

export const CreateProductFormulation =
  (productId: number, replacementData: any, callback?: Function) =>
  async (dispatch: AppDispatch) => {
    const response: any = await ProductService.CreateProductFormulation(
      productId,
      replacementData
    );
    if (!response.status) {
      dispatch(pushAlertMessage({ type: 'error', message: response.message }));
    } else {
      dispatch(
        pushAlertMessage({ type: 'success', message: response.message })
      );
      dispatch(closeDialog());
    }
    callback && callback(response);
  };

  export const CreateBaseProductFormulation =
  (productId: number, replacementData: any, callback?: Function) =>
  async (dispatch: AppDispatch) => {
    const response: any = await ProductService.CreateBaseProductFormulation(
      productId,
      replacementData
    );
    if (!response.status) {
      dispatch(pushAlertMessage({ type: 'error', message: response.message }));
    } else {
      dispatch(
        pushAlertMessage({ type: 'success', message: response.message })
      );
      dispatch(closeDialog());
    }
    callback && callback(response);
  };

export const UpdateProductFormulation =
  (
    productId: number,
    formulationId: number,
    formulationData: any,
    callback?: Function
  ) =>
  async (dispatch: AppDispatch) => {
    const response: any = await ProductService.updateProductFormulation(
      productId,
      formulationId,
      formulationData
    );
    if (!response.status) {
      dispatch(pushAlertMessage({ type: 'error', message: response.message }));
    } else {
      dispatch(
        pushAlertMessage({ type: 'success', message: response.message })
      );
      dispatch(closeDialog());
    }
    callback && callback(response);
  };

  export const UpdateProductFormulationStatus =
  (
    productId: number,
    formulationId: number,
    formulationData: any,
    callback?: Function
  ) =>
  async (dispatch: AppDispatch) => {
    const response: any = await ProductService.updateProductFormulationStatus(
      productId,
      formulationId,
      formulationData
    );
    if (!response.status) {
      dispatch(pushAlertMessage({ type: 'error', message: response.message }));
    } else {
      dispatch(
        pushAlertMessage({ type: 'success', message: response.message })
      );
      dispatch(closeDialog());
    }
    callback && callback(response);
  };

  export const UpdateBulkProductFormulations =
  (
    productId: number,
    formulationData: any,
    callback?: Function
  ) =>
  async (dispatch: AppDispatch) => {
    const response: any = await ProductService.updateBulkProductFormulations(
      productId,
      formulationData
    );
    if (!response.status) {
      dispatch(pushAlertMessage({ type: 'error', message: response.message }));
    } else {
      dispatch(
        pushAlertMessage({ type: 'success', message: response.message })
      );
      dispatch(closeDialog());
    }
    callback && callback(response);
  };

  export const AddDuplicateReplacementGroups =
  (productId: number,groupIds: number[],  callback?: Function) =>
  async (dispatch: AppDispatch) => {
   
    const response: any = await ProductService.AddDuplicateReplacementGroups(
      productId,
      groupIds
    );

    if (!response.status) {
      dispatch(pushAlertMessage({ type: 'error', message: response.message }));
    } else {
      dispatch(
        pushAlertMessage({ type: 'success', message: response.message })
      );
    }
    callback && callback(response);
  };

  export const DeleteProductDocument =
  (
    payload: DeleteProductDocumentsPayload,
    successMessage?: boolean,
    callback?: Function
  ) =>
  async (dispatch: AppDispatch) => {
    const response: any = await ProductService.DeleteProductDocument(payload);
    if (!response.status) {
      dispatch(pushAlertMessage({ type: 'error', message: response.message }));
    } else if (successMessage) {
      dispatch(
        pushAlertMessage({ type: 'success', message: response.message })
      );
    }
    callback && callback(response);
  };

export const AddProductDocuments =
  (
    payload: AddProductDocumentPayload,
    successMessage?: boolean,
    callback?: Function
  ) =>
  async (dispatch: AppDispatch) => {
    const response: any = await ProductService.AddProductDocuments(payload);
    if (!response.status) {
      dispatch(pushAlertMessage({ type: 'error', message: response.message }));
    } else if (successMessage) {
      dispatch(
        pushAlertMessage({ type: 'success', message: response.message })
      );
    }
    callback && callback(response);
  };

export default productSlice.reducer;
