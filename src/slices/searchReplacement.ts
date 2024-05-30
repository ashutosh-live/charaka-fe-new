import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import * as SearchReplacementService from '../services/searchReplacement';
import { AppDispatch } from '../store';
import { pushAlertMessage } from './alerts';
import { closeDialog } from '../slices/dialog';

// ------------- Search Replacement Interfaces Start -------------
export interface PlantNewOrganolepticSensoryPropertyInterface {
  color_appearance: string;
  created_at: string;
  created_by: number;
  elasticity: string;
  form_shape_size: string;
  greasiness: string;
  hardness: string;
  id: number;
  juiciness: string;
  plant_extraction_id: number;
  plant_id: number;
  plasticity: string;
  smell: string;
  sound: string;
  taste_purge_trap: string;
  texture: string;
  updated_at: string;
  updated_by: number;
}
export interface PlantNewPhysicochemicalPropertyInterface {
  id: number;
  plant_id: number;
  plant_extraction_id: number;
  created_at: string;
  created_by: number;
  updated_at: string;
  updated_by: number;
  emulsion_stability: string;
  hlb: string;
  emulsion_ability: string;
  water_holding_capacity: string;
  oil_holding_capacity: string;
  antioxidant_acitivity: string;
  relative_sweetness: string;
  glycemic_index: string;
  zeta_potential: string;
  melting_freezing_point: string;
  boiling_point: string;
  pka: string;
  ph_maximum_concentration: string;
  ec: string;
  moisture: string;
  coefficent_of_expansion: string;
  porosity: string;
  density: string;
  flammability: string;
  thermal_stability: string;
  viscosity: string;
  gelification_emulsification: string;
  crystallization: string;
  adhesive_strength: string;
  cohesive_strength: string;
  leavening_power: string;
  mic_mlc_microbial: string;
  oxidation: string;
  compressive_strength: string;
  tensile_strength: string;
  shear_resistance: string;
  impact: string;
  foam_ability: string;
  foam_capacity: string;
  titrable_acidity: string;
  chelating_activity: string;
  least_gelation_concentration: string;
}

export interface PlantImagesNewInterface {
  id: number;
  plant_id: number;
  file_name: string;
  file_path: string;
  default: number;
  status: number;
}

export interface PlantNewInterface {
  plant_id: number;
  plant_name: string;
  geo_area: string;
  plantImages: PlantImagesNewInterface[];
  plant_scientific_name:string
}

export interface PlantExtractionsNewInterface {
  id: number;
  plant_id: number;
  plant_part_id: number;
  form_id: number;
  status: number;
}

export interface PlantReplacementInterface {
  id: number;
  additive_id: number;
  plant_functionality_id: number;
  plantExtractions: PlantExtractionsNewInterface;
  functionality_name: string;
  plants_form_name: string;
  plant_part_name: string;
  plant: PlantNewInterface;
  productAdditive: ProductAdditiveInterface;
  plantPhysicochemicalProperties: PlantNewPhysicochemicalPropertyInterface;
  plantOrganolepticSensoryProperties: PlantNewOrganolepticSensoryPropertyInterface;
  additiveReplacementTags: AdditivePlantReplacementTagDataInterface[];
}

export interface SearchedPlantPreparationInterface {
  id: number;
  plant_id: number;
  plant_part_id: number;
  form_id: number;
  plant: Plant;
  plantParts: PlantFormsClass;
  plantForms: PlantFormsClass;
  plantPhysicochemicalProperties: PlantPhysicochemicalPropertyInterface | null;
}

export interface SearchedAdditiveInterface {
  id: number;
  data: SearchedSingleAdditiveInterface;
}
export interface SearchedSingleAdditiveInterface {
  additiveName: additiveLabel;
  enumber:  additiveLabel;
  function: additiveLabelAndValue;
  currentStatus: additiveLabel;
  plantReplacement: additiveLabelAndValue;
  assignedTo: additiveUser;
  lastUpdatedBy: additiveUser;
  dueDate: additiveDate;
  currentComment: additiveLabel;
  isUltraprocessed: additiveIsUltraprocessed;
  isAnimalBased: additiveIsUltraprocessed;
}
export interface additiveLabel {
  label: string;
}
export interface additiveLabelAndValue {
  value: number;
  label: string;
}
export interface additiveUser {
  label: string;
  date: number;
  avatar: number;
}
export interface additiveDate {
  date: string;
}
export interface additiveIsUltraprocessed {
  value: number;
  label: string;
}
export interface Plant {
  id: number;
  name: string;
  status: number;
  plantImages: PlantImage[];
  plantsFunctionalities1: PlantFunctionalityInterface[];
}

export interface PlantImage {
  id: number;
  plant_id: number;
  file_name: string;
  file_path: string;
  default: number;
  status: number;
  created_at: Date;
  updated_at: Date;
}

export interface PlantFormsClass {
  id: number;
  name: string;
}

export interface AdditivePlantReplacementTagDataInterface {
  id: number;
  additive_id: number | null;
  additive_plant_replacement_id: number | null;
  additive_group_replacement_id: number | null;
  product_category: number | null;
  food_category: number | null;
  productCategory: AdditivePlantReplacementTagCategoryInterface | null;
  foodCategory: AdditivePlantReplacementTagCategoryInterface | null;
}

export interface AdditivePlantReplacementTagCategoryInterface {
  id: number;
  name: string;
  status: number;
}

export interface PlantReplacementDetailInterface {
  id: number;
  additive_id: number;
  plant_extraction_id: number;
  plant_functionality_id: number;
  plantExtractions: PlantExtractionsInterface;
  plantFunctionality: PlantFunctionalityInterface | null;
}

// export interface PlantReplacementInterface
//   extends PlantReplacementDetailInterface {
//   productAdditive: ProductAdditiveInterface;
//   productAdditiveReplacements: ProductAdditiveReplacementInterface | null;
// }

export interface ProductAdditiveInterface {
  additive: UserProductAdditiveInterface;
  additive_id: number;
  additive_name: string;
  id: number;
  status: number;
  user_product_id: number;
}

export interface UserProductAdditiveInterface {
  id: number;
  name: string;
}

export interface ProductAdditiveReplacementInterface {
  id: number;
  user_product_id: number;
  additives_plant_replacement_id: number;
  status: number;
}

interface ReplacementExtractionCommonInterface {
  id: number;
  plant_id: number;
  plant_part_id: number;
  form_id: number;
  preparation: string;
  status: number;
  plant: PlantDetailInterface;
  plantParts: PlantPartInterface;
  plantForms: PlantFormsInterface;
}

export interface PlantDetailInterface {
  plant_id: number;
  plant_name: string;
  plant_scientific_name?: string;
  plant_family_name?: string;
  plant_species_name?: string;
  plant_genus_name?: string;
  plantImages: PlantImageInterface[];
}

export interface PlantImageInterface {
  id: number;
  plant_id: number;
  status: number;
  created_by: number | null;
  default: number;
  created_at: string;
  file_name: string;
  file_path: string;
  updated_at: string;
  updated_by: null | number;
}

export interface PlantPartInterface {
  plants_part_name: string;
}

export interface PlantFormsInterface {
  id: number;
  name: string;
  status: number;
}

interface PlantExtractionsInterface
  extends ReplacementExtractionCommonInterface {
  plantNutrionalProperties: PlantNutrionalPropertyInterface;
  plantPhysicochemicalProperties: PlantPhysicochemicalPropertyInterface;
  plantOrganolepticSensoryProperties: PlantOrganolepticSensoryPropertyInterface;
}

export interface PlantNutrionalPropertyInterface {
  calories: string;
  proteins: string;
  net_carbohydrates: string;
  free_sugars: string;
  sodium: string;
  total_fats: string;
  saturated_fats: string;
  mono_insaturated_fats: string;
  poly_insaturated_fats: string;
  trans_fats: string;
  cholesterol: string;
  total_fiber: string;
  soluble_fiber: string;
  insoluble_fiber: string;
  vitamins: string;
  minerals: string;
}

export interface PlantPhysicochemicalPropertyInterface {
  emulsion_stability: string;
  hlb: string;
  emulsion_ability: string;
  water_holding_capacity: string;
  oil_holding_capacity: string;
  antioxidant_acitivity: string;
  relative_sweetness: string;
  glycemic_index: string;
  zeta_potential: string;
  melting_freezing_point: string;
  boiling_point: string;
  pka: string;
  ph_maximum_concentration: string;
  ec: string;
  moisture: string;
  coefficent_of_expansion: string;
  porosity: string;
  density: string;
  flammability: string;
  thermal_stability: string;
  viscosity: string;
  gelification_emulsification: string;
  crystallization: string;
  adhesive_strength: string;
  cohesive_strength: string;
  leavening_power: string;
  mic_mlc_microbial: string;
  oxidation: string;
  compressive_strength: string;
  tensile_strength: string;
  shear_resistance: string;
  titrable_acidity: string;
  chelating_activity: string;
  impact: string;
  others: string;
}

export interface PlantOrganolepticSensoryPropertyInterface {
  form_shape_size: string;
  taste_purge_trap: string;
  juiciness: string;
  greasiness: string;
  texture: string;
  hardness: string;
  plasticity: string;
  elasticity: string;
  smell: string;
  sound: string;
  color_appearance: string;
}
export interface AddDualTrianglTest {
  Name: string,
  Type: string
}

export interface PlantFunctionalityInterface {
  id: number;
  plant_id: number;
  plant_part_id: number;
  functionality_id: number;
  plant_sub_part: any;
  source: any;
  source_link: any;
  edible_parts: any;
  additionalInfo: any;
  bioActiveCompounds: any;
  functionalityJustification: any;
  status: number;
  functionality: PlantReplacementFunctionalityInterface;
}

interface PlantReplacementFunctionalityInterface {
  functionality_id: number;
  functionality_name: string;
  functionality_desc: null | string;
  functionality_status: number;
}

// ------------- Search Replacement Interfaces END -------------

// ------------- Replacement List Interfaces START -------------

export interface SearchReplacementListInterface {
  user_product_additive_replacement_id: number;
  additives_plant_replacement_id: number;
  user_product_id: number;
  additives_plant_replacement: AdditivePlantReplacementInterface;
  productReplacementLog: ProductReplacementLogInterface | null;
  additive_name: string;
}

interface AdditivePlantReplacementInterface {
  id: number;
  plant_extraction_id: number;
  additive_id: number;
  additive_name: string;
  plant_functionality_id: number;
  plantFunctionality: PlantFunctionalityInterface | null;
  plantExtractions: ReplacementExtractionCommonInterface;
}

// ------------- Replacement List Interfaces END -------------

// ------------- Product Replacement Log Interfaces START -------------

export interface ProductReplacementLogsFileInterface {
  id: number;
  user_product_replacement_log_id: number;
  file: string;
  status: number;
  created_at: string;
  updated_at: string;
}

export interface ProductReplacementGroupLogsFileInterface {
  id: number;
  user_product_replacement_group_log_id: number;
  file: string;
  status: number;
  created_at: string;
  updated_at: string;
}
export interface ProductFormulationLogsFileInterface {
  id: number;
  user_product_replacement_group_log_id: number;
  file: string;
  status: number;
  created_at: string;
  updated_at: string;
}
export interface ProductReplacementLogsTagInterface {
  id: number;
  user_product_replacement_log_id: number;
  tag: string;
  status: number;
  created_at: string;
  updated_at: string;
}

export interface ProductReplacementGroupLogsTagInterface {
  id: number;
  user_product_replacement_group_log_id: number;
  tag: string;
  status: number;
  created_at: string;
  updated_at: string;
}

export interface ProductFormulationLogsTagInterface {
  id: number;
  user_product_replacement_group_log_id: number;
  tag: string;
  status: number;
  created_at: string;
  updated_at: string;
}
export interface ProductReplacementLogInterface {
  id: number;
  user_product_id: number;
  user_product_additive_replacement_id: number;
  comment: string;
  status: number;
  created_at: string;
  updated_at: string;
}

export interface ProductReplacementGroupLogInterface {
  id: number;
  user_product_id: number;
  user_product_additive_replacement_group_id: number;
  comment: string;
  status: number;
  created_at: string;
  updated_at: string;
}

export interface ProductFormulationLogInterface {
  id: number;
  user_product_id: number;
  formulation_id: number;
  comment: string;
  status: number;
  created_at: string;
  updated_at: string;
}

export interface ReplacementLogInterface
  extends ProductReplacementLogInterface {
  productReplacementLogsFiles: ProductReplacementLogsFileInterface[];
  productReplacementLogsTags: ProductReplacementLogsTagInterface[];
}

export interface ReplacementGroupLogInterface
  extends ProductReplacementGroupLogInterface {
  productReplacementGroupLogsFiles: ProductReplacementGroupLogsFileInterface[];
  productReplacementGroupLogsTags: ProductReplacementGroupLogsTagInterface[];
}

export interface FormulationLogInterface
  extends ProductFormulationLogInterface {
  productFormulationLogsFiles: ProductFormulationLogsFileInterface[];
  productFormulationLogsTags: ProductFormulationLogsTagInterface[];
}
// ------------- Product Replacement Log Interfaces END -------------

// --------------------- Payload and State Interfaces START ---------------------
export interface SearchReplacementPayloadInterface {
  additivesId: number[];
  orderBy?: string
}

export interface PlantPreparationQueryInterface {
  keyword?: string,
}
export interface AdditiveQueryInterface {
  searchColumnList: [],
  searchString: string
}

interface SearchReplacementPayloadAction {
  rows: PlantReplacementInterface[];
  count: number;
}

interface SearchedPlantPreparationsPayloadAction {
  rows: SearchedPlantPreparationInterface[];
  count: number;
}
interface SearchedAdditivePayloadAction {
  page: number,
  rowList: SearchedAdditiveInterface[];
  totalResultCount: number;
}
export interface ProductFormulationAcitvityLog {
  id: number,
  formulationId: number,
  newStatus: string,
  oldStatus: string,
  statusUpdatedBy: string
}
export interface AddFormulationLogDualTriangleTest {
  id: number,
  name: string,
  type: string,
  primary_formulation_id: number,
  all_formulation_ids: number[],
  url: string,
  created_by: number
  updated_by: number
  created_at: string
  updated_at: string
}

export interface IPrimaryProductFormulation {
  formulation_id: number;
  formulation_name: string;
  product_id: number;
}

export interface IAllFormulations {
  formulation_id: number;
  formulation_name: string;
}

export interface IAllSensoryEvaluations {
  id: number;
  user_product_id: number;
  sensory_evaluation_kpi_id: number;
  sensory_evaluation_kpi_name: string;
}
export interface IformulationTestData {
  all_formulation_ids: string;
  created_at: string;
  created_by: number;
  id: number;
  name: string;
  primary_formulation_id: number;
  type: string;
  updated_at: string;
  updated_by: number;
  url: string;
  primaryProductFormulation: IPrimaryProductFormulation;
  allFormulations: IAllFormulations[];
  allSensoryEvaluations: IAllSensoryEvaluations[];
}

export interface IformulationData {
  formulation_id: number;
  formulation_name: string;
  product_id: number;
  product_name: string;
  code?:string
}

export interface ITestResults {
  id: number;
  user_product_formulation_test_id: number;
  selected_formulation_id: number;
  feedback_type: string;
  comment: string;
  user_name: string
}
export interface AverageKpiDetails {
  sensory_evaluation_kpi_value: number;
  user_product_formulation_id: number,
  formulation_name: string,
  kpi_name: string,
  averageKpiValue: number,
  code?:string
}

export interface IFormulationTestReportData extends IformulationTestData {
  allPanelists: number;
  testResults: ITestResults[];
  formulations: IformulationData[];
  total_formulations: string[];
  results: Record<string, number>;
  observation: string;
  averageKpiDetails?:AverageKpiDetails[]
}

export interface IFormulationsResultData {
  formulationId: string | number;
  count: number;
}

export interface IResultData {
  totalCount: number;
  totalGood: number;
  totalBad: number;
  formulations: IFormulationsResultData[];
}
export interface IFormulationTriangleTestReportData extends IformulationTestData {
  allPanelists: number;
  testResults: ITestResults[];
  formulations: IformulationData[];
  total_formulations: string[];
  results: IResultData;
}



export interface SecondProductFormulationInterface {
  productId: number | null;
  formulations: any
}

interface searchReplacementStateInterface {
  searchReplacements: SearchReplacementPayloadAction;
  suggestedSearchReplacements: SearchReplacementPayloadAction;
  searchReplacementList: SearchReplacementListInterface[];
  replacementLogData: ReplacementLogInterface | null;
  replacementGroupLogData: ReplacementGroupLogInterface | null;
  productFormulationLogData: FormulationLogInterface | null;
  replacementDetail: PlantReplacementDetailInterface | null;
  replacementGroupList: [];
  productAdditivePicklist: [];
  productAdditives: [],
  productFormulationList: [];
  secondProductFormulationList: SecondProductFormulationInterface[];
  productFormulationDatas: {
    formulationDataForProduct: any,
    kpis: []
  },
  comparedFormulationList: any,
  searchedPlantPreparationData: SearchedPlantPreparationsPayloadAction;
  searchedAdditiveData: SearchedAdditivePayloadAction;
  productFormulationActivityLogs: ProductFormulationAcitvityLog[]
  dualTriangleTest: AddFormulationLogDualTriangleTest[],
  formulationTestData: IformulationTestData,
  formulationTestInputList: any,
  formulationDuoTrioTestReportData: IFormulationTestReportData | null,
  formulationTriangleTestReportData: IFormulationTriangleTestReportData | null,
  formulationHedonicTestReportData:  IFormulationTestReportData | null
}
export interface formulationWorkflowStatusInterface {
  workflowStatus: string;
  comment: string;
}

export interface getProductFormulationFilter {
  formulation_result?: number;
  tags?: string;
  start_date?: string;
  end_date?: string;
  formulation_name?: string;
  kpiName?: string;
  kpiResult?: number;
  workflow_status?: string;
  sortOrder?: string;
  sortKey?: string
}
// --------------------- Payload and State Interfaces END ---------------------

const initialState: searchReplacementStateInterface = {
  searchReplacements: {
    rows: [],
    count: 0,
  },
  suggestedSearchReplacements: {
    rows: [],
    count: 0,
  },
  replacementLogData: null,
  replacementGroupLogData: null,
  productFormulationLogData: null,
  searchReplacementList: [],
  replacementDetail: null,
  replacementGroupList: [],
  productFormulationList: [],
  secondProductFormulationList: [],
  productAdditivePicklist: [],
  productAdditives: [],
  productFormulationDatas: {
    formulationDataForProduct: null,
    kpis: []
  },
  comparedFormulationList: [],
  searchedPlantPreparationData: {
    rows: [],
    count: 0,
  },
  searchedAdditiveData: {
    page:0,
    rowList: [],
    totalResultCount: 0,
  },  
  productFormulationActivityLogs: [],
  dualTriangleTest: [],
  formulationTestData: null,
  formulationDuoTrioTestReportData: null,
  formulationTriangleTestReportData: null,
  formulationTestInputList: null,
  formulationHedonicTestReportData:null
};

export interface ProductFormulationData {
  productId: number;
  formulations: PlantReplacementInterface[]; // Change the type according to your data structure
}

export const searchReplacementSlice = createSlice({
  name: 'searchReplacement',
  initialState,
  reducers: {
    setReplacementGroupList: (state, action: PayloadAction<any>) => {
      state.replacementGroupList = action.payload || [];
    },
    setProductFormulationList: (state, action: PayloadAction<any>) => {
      state.productFormulationList = action.payload || [];
    },
    setSecondProductFormulationList: (state, action: PayloadAction<ProductFormulationData>) => {
      const { productId, formulations } = action.payload;
      const existingProductIndex = state.secondProductFormulationList.findIndex(
        (data) => data?.productId === productId
      );

      if (existingProductIndex !== -1) {
        // If the product data already exists, update it
        state.secondProductFormulationList[existingProductIndex].formulations = formulations;
      } else {
        // If the product data doesn't exist, add a new entry
        state.secondProductFormulationList.push({
          productId,
          formulations,
        });
      }
    },
    setProductAdditivePicklist: (state, action: PayloadAction<any>) => {
      state.productAdditivePicklist = action.payload || [];
    },
    setProductAdditive: (state, action: PayloadAction<any>) => {
      state.productAdditives = action.payload || [];
    },
    setReplacementData: (
      state,
      action: PayloadAction<Partial<SearchReplacementPayloadAction>>
    ) => {
      state.searchReplacements = {
        count: action.payload.count || 0,
        rows: action.payload.rows || [],
      };
    },
    setSuggestedReplacementData: (
      state,
      action: PayloadAction<Partial<SearchReplacementPayloadAction>>
    ) => {
      state.suggestedSearchReplacements = {
        count: action.payload.count || 0,
        rows: action.payload.rows || [],
      };
    },
    setReplacementLogData: (
      state,
      action: PayloadAction<ReplacementLogInterface>
    ) => {
      state.replacementLogData = action.payload;
    },
    setReplacementGroupLogData: (
      state,
      action: PayloadAction<ReplacementGroupLogInterface>
    ) => {
      state.replacementGroupLogData = action.payload;
    },
    setProductFormulationData: (
      state,
      action: any
    ) => {
      state.productFormulationDatas = action.payload;
    },
    setProductFormulationLogData: (
      state,
      action: PayloadAction<FormulationLogInterface>
    ) => {
      state.productFormulationLogData = action.payload;
    },
    setReplacementDetail: (
      state,
      action: PayloadAction<PlantReplacementDetailInterface>
    ) => {
      state.replacementDetail = action.payload;
    },
    SetProductReplacementListData: (
      state,
      action: PayloadAction<Partial<SearchReplacementListInterface[]>>
    ) => {
      if (action.payload && action.payload.length > 0) {
        state.searchReplacementList = action.payload;
      } else {
        state.searchReplacementList = [];
      }
    },
    addProductReplacementData: (
      state,
      action: PayloadAction<Partial<ProductAdditiveReplacementInterface>>
    ) => {
      state.searchReplacements = updateProductAdditiveData(
        state.searchReplacements,
        action.payload
      );
      state.suggestedSearchReplacements = updateProductAdditiveData(
        state.suggestedSearchReplacements,
        action.payload
      );
    },
    removeProductReplacementData: (
      state,
      action: PayloadAction<Partial<number>>
    ) => {
      state.searchReplacements = removeProductAdditiveData(
        state.searchReplacements,
        action.payload
      );
      state.suggestedSearchReplacements = removeProductAdditiveData(
        state.suggestedSearchReplacements,
        action.payload
      );
      state.searchReplacementList = removeProductAdditiveFromList(
        state.searchReplacementList,
        action.payload
      );
    },
    setComparedFormulationList: (state, action: PayloadAction<any>) => {
      state.comparedFormulationList = action.payload || [];
    },
    setSearchedPlantPreparationData: (
      state,
      action: PayloadAction<Partial<SearchedPlantPreparationsPayloadAction>>
    ) => {
      state.searchedPlantPreparationData = {
        count: action.payload.count || 0,
        rows: action.payload.rows || [],
      };
    },
    setSearchedAdditiveData: (
      state,
      action: PayloadAction<Partial<SearchedAdditivePayloadAction>>
    ) => {
      state.searchedAdditiveData = {
        page: action.payload.page || 0,
        totalResultCount: action.payload.totalResultCount || 0,
        rowList: action.payload.rowList || [],
      };
    },    
    setProductFormulationActivityLogsData: (state, action: PayloadAction<ProductFormulationAcitvityLog[]>) => {
      state.productFormulationActivityLogs = action.payload
    },
    setDualTriangleFromulationTest: (state, action: PayloadAction<any[]>) => {
      state.dualTriangleTest = action.payload
    },
    setFormulationFormTestData: (state, action: PayloadAction<any>) => {
      state.formulationTestData = action.payload
    },
    setFormulationFormDuoTrioTestReportData: (state, action: PayloadAction<IFormulationTestReportData>) => {
      state.formulationDuoTrioTestReportData = action.payload
    },
    setFormulationFormHedonicTestReportData: (state, action: PayloadAction<IFormulationTestReportData>) => {
      state.formulationHedonicTestReportData = action.payload
    },
    setFormulationFormTriangleTestReportData: (state, action: PayloadAction<IFormulationTriangleTestReportData>) => {
      state.formulationTriangleTestReportData = action.payload
    },
    setFormulationDualTestInputList: (state, action: PayloadAction<any>) => {
      state.formulationTestInputList = action.payload
    }
  },
});

const updateProductAdditiveData = (
  searchReplacements: SearchReplacementPayloadAction,
  productAdditiveReplacementData: ProductAdditiveReplacementInterface
) => {
  let { rows, count } = searchReplacements;
  if (
    productAdditiveReplacementData &&
    productAdditiveReplacementData.additives_plant_replacement_id
  ) {
    if (rows && rows.length > 0) {
      rows.map((row, key) => {
        if (
          row.id ===
          productAdditiveReplacementData.additives_plant_replacement_id
        ) {
          row.productAdditiveReplacements = productAdditiveReplacementData;
        }
      });
    }
  }
  return { count: count, rows: rows };
};

const removeProductAdditiveData = (
  searchReplacements: SearchReplacementPayloadAction,
  plantAdditiveReplacementId: number
) => {
  let { rows, count } = searchReplacements;
  if (plantAdditiveReplacementId) {
    if (rows && rows.length > 0) {
      rows.map((row) => {
        if (row.productAdditiveReplacements) {
          if (
            row.productAdditiveReplacements &&
            row.productAdditiveReplacements.id === plantAdditiveReplacementId
          ) {
            row.productAdditiveReplacements = null;
          }
        }
      });
    }
  }
  return { count: count, rows: rows };
};



const removeProductAdditiveFromList = (
  searchReplacementList: SearchReplacementListInterface[],
  replacementId: number
) => {
  let newRecords: SearchReplacementListInterface[] = [];
  if (replacementId) {
    if (searchReplacementList && searchReplacementList.length > 0) {
      searchReplacementList.map((record: SearchReplacementListInterface) => {
        if (
          record &&
          record.user_product_additive_replacement_id !== replacementId
        ) {
          newRecords.push(record);
        }
      });
    }
  }
  return newRecords;
};

export const {
  setReplacementData,
  setSuggestedReplacementData,
  setReplacementDetail,
  setReplacementLogData,
  setReplacementGroupLogData,
  setProductFormulationLogData,
  setProductFormulationData,
  addProductReplacementData,
  removeProductReplacementData,
  SetProductReplacementListData,
  setReplacementGroupList,
  setProductFormulationList,
  setSecondProductFormulationList,
  setProductAdditivePicklist,
  setProductAdditive,
  setSearchedPlantPreparationData,
  setSearchedAdditiveData,
  setProductFormulationActivityLogsData,
  setComparedFormulationList,
  setDualTriangleFromulationTest,
  setFormulationFormTestData,
  setFormulationDualTestInputList,
  setFormulationFormDuoTrioTestReportData,
  setFormulationFormTriangleTestReportData,
  setFormulationFormHedonicTestReportData
} = searchReplacementSlice.actions;

export const getSearchReplacementData =
  (productId: number, params: SearchReplacementPayloadInterface) =>
    async (dispatch: AppDispatch) => {
      const response: any =
        await SearchReplacementService.GetSearchReplacementData(
          productId,
          params
        );
      if (!response.status) {
        dispatch(pushAlertMessage({ type: 'error', message: response.message }));
      } else {
        dispatch(setReplacementData(response.data));
      }
    };

export const getSearchReplacementTagsData =
  (productId: number, params: SearchReplacementPayloadInterface) =>
    async (dispatch: AppDispatch) => {
      const response: any =
        await SearchReplacementService.GetSearchReplacementTagsData(
          productId,
          params
        );
      if (!response.status) {
        dispatch(pushAlertMessage({ type: 'error', message: response.message }));
      } else {
        dispatch(setReplacementData(response.data));
      }
    };

export const getSuggestedSearchReplacementData =
  (productId: number, params: SearchReplacementPayloadInterface) =>
    async (dispatch: AppDispatch) => {
      const response: any =
        await SearchReplacementService.GetSuggestedSearchReplacementData(
          productId,
          params
        );
      if (!response.status) {
        dispatch(pushAlertMessage({ type: 'error', message: response.message }));
      } else {
        dispatch(setSuggestedReplacementData(response.data));
      }
    };

export const getPlantPreparationReplacementData =
  (productId: number, queryParams: PlantPreparationQueryInterface, callback?: Function) =>
    async (dispatch: AppDispatch) => {
      const response: any =
        await SearchReplacementService.GetPlantPreparationReplacementData(
          productId,
          queryParams);
      if (!response.status) {
        dispatch(pushAlertMessage({ type: 'error', message: response.message }));
      } else {
        dispatch(setReplacementData(response.data));
        callback && callback(response);
      }
    };

export const AddReplacementToList =
  (productId: number, extractionId: number, callback?: Function) =>
    async (dispatch: AppDispatch) => {
      const response: any = await SearchReplacementService.AddReplacementToList(
        productId,
        extractionId
      );
      if (!response.status) {
        dispatch(pushAlertMessage({ type: 'error', message: response.message }));
      } else {
        dispatch(addProductReplacementData(response.data));
        dispatch(
          pushAlertMessage({ type: 'success', message: response.message })
        );
        callback && callback();
      }
    };

export const DeleteReplacementToList =
  (
    productId: number,
    plantReplacementAdditiveId: number,
    callback?: Function
  ) =>
    async (dispatch: AppDispatch) => {
      const response: any =
        await SearchReplacementService.DeleteReplacementToList(
          productId,
          plantReplacementAdditiveId
        );
      if (!response.status) {
        dispatch(pushAlertMessage({ type: 'error', message: response.message }));
      } else {
        dispatch(removeProductReplacementData(plantReplacementAdditiveId));
        dispatch(
          pushAlertMessage({ type: 'success', message: response.message })
        );
        callback && callback();
      }
    };

export const AddReplacementLog =
  (
    productId: number,
    replacementId: number,
    formData: FormData,
    callback?: Function
  ) =>
    async (dispatch: AppDispatch) => {
      const response: any = await SearchReplacementService.AddReplacementLog(
        productId,
        replacementId,
        formData
      );
      if (!response.status) {
        dispatch(pushAlertMessage({ type: 'error', message: response.message }));
      } else {
        callback && callback(response.data);
      }
    };

export const UpdateReplacementLog =
  (
    productId: number,
    replacementId: number,
    logId: number,
    formData: FormData,
    callback?: Function
  ) =>
    async (dispatch: AppDispatch) => {
      const response: any = await SearchReplacementService.UpdateReplacementLog(
        productId,
        replacementId,
        logId,
        formData
      );
      if (!response.status) {
        dispatch(pushAlertMessage({ type: 'error', message: response.message }));
      } else {
        callback && callback(response.data);
      }
    };

export const GetReplacementLog =
  (productId: number, replacementId: number, logId: number) =>
    async (dispatch: AppDispatch) => {
      const response: any = await SearchReplacementService.GetReplacementLog(
        productId,
        replacementId,
        logId
      );
      if (!response.status) {
        dispatch(pushAlertMessage({ type: 'error', message: response.message }));
      } else {
        dispatch(setReplacementLogData(response.data));
      }
    };

export const setDefaultSearchReplacementData =
  () => async (dispatch: AppDispatch) => {
    dispatch(setReplacementData({ rows: [], count: 0 }));
    dispatch(setSuggestedReplacementData({ rows: [], count: 0 }));
  };

export const GetPlantReplacementDetail =
  (productId: number, replacementId: number, callback?: Function) =>
    async (dispatch: AppDispatch) => {
      const response: any = await SearchReplacementService.GetReplacementDetail(
        productId,
        replacementId
      );
      if (!response.status) {
        dispatch(pushAlertMessage({ type: 'error', message: response.message }));
        callback && callback();
      } else {
        dispatch(setReplacementDetail(response.data));
      }
    };

export const setDefaultReplacementLog = () => async (dispatch: AppDispatch) => {
  dispatch(setReplacementLogData(null));
};

export const setDefaultReplacementGroupLog =
  () => async (dispatch: AppDispatch) => {
    dispatch(setReplacementGroupLogData(null));
  };

export const setDefaultProductFormulationLog =
  () => async (dispatch: AppDispatch) => {
    dispatch(setProductFormulationLogData(null));
  };

export const GetPlantReplacementGroups =
  (productId: number, callback?: Function) => async (dispatch: AppDispatch) => {
    const response: any =
      await SearchReplacementService.GetReplacementGroupsList(productId);
    if (!response.status) {
      dispatch(pushAlertMessage({ type: 'error', message: response.message }));
      callback && callback();
    } else {
      dispatch(setReplacementGroupList(response.data));
    }
  };

export const DeletePlantReplacementGroup =
  (productId: number, groupId: number, callback?: Function) =>
    async (dispatch: AppDispatch) => {
      const response: any = await SearchReplacementService.DeleteReplacementGroup(
        productId,
        groupId
      );
      if (!response.status) {
        dispatch(pushAlertMessage({ type: 'error', message: response.message }));
        callback && callback();
      } else {
        dispatch(GetPlantReplacementGroups(productId));
        dispatch(
          pushAlertMessage({ type: 'success', message: response.message })
        );
        dispatch(closeDialog());
        callback && callback();
      }
    };

export const AddReplacementGroupLog =
  (
    productId: number,
    replacementGroupId: number,
    formData: FormData,
    callback?: Function
  ) =>
    async (dispatch: AppDispatch) => {
      const response: any = await SearchReplacementService.AddReplacementGroupLog(
        productId,
        replacementGroupId,
        formData
      );
      if (!response.status) {
        dispatch(pushAlertMessage({ type: 'error', message: response.message }));
      } else {
        callback && callback(response.data);
      }
    };


export const AddDuplicateProductFormulation =
  (
    productId: number,
    formulationIds: number[],
    callback?: Function
  ) =>
    async (dispatch: AppDispatch) => {
      const response: any = await SearchReplacementService.AddDuplicateProductFormulation(
        productId,
        formulationIds,
      );
      if (!response.status) {
        dispatch(pushAlertMessage({ type: 'error', message: response.message }));
      } else {
        dispatch(
          pushAlertMessage({ type: 'success', message: response.message })
        );
        callback && callback(response);
      }
    };


export const UpdateReplacementGroupLog =
  (
    productId: number,
    replacementGroupId: number,
    logId: number,
    formData: FormData,
    callback?: Function
  ) =>
    async (dispatch: AppDispatch) => {
      const response: any =
        await SearchReplacementService.UpdateReplacementGroupLog(
          productId,
          replacementGroupId,
          logId,
          formData
        );
      if (!response.status) {
        dispatch(pushAlertMessage({ type: 'error', message: response.message }));
      } else {
        callback && callback(response.data);
      }
    };

export const GetReplacementGroupLog =
  (productId: number, replacementGroupId: number) =>
    async (dispatch: AppDispatch) => {
      const response: any = await SearchReplacementService.GetReplacementGroupLog(
        productId,
        replacementGroupId
      );
      if (!response.status) {
        dispatch(setDefaultReplacementGroupLog());
        // dispatch(pushAlertMessage({ type: 'error', message: response.message }));
      } else {
        dispatch(setReplacementGroupLogData(response.data));
      }
    };
///
export const GetProductFormulations =
  (productId: number, filters?: getProductFormulationFilter, callback?: Function) => async (dispatch: AppDispatch) => {
    const response: any = await SearchReplacementService.GetProductFormulations(
      productId,
      filters
    );
    if (!response.status) {
      dispatch(pushAlertMessage({ type: 'error', message: response.message }));
      callback && callback();
    } else {
      dispatch(setProductFormulationList(response.data));
    }
  };

export const GetSecondProductFormulations =
  (productId: number, filters?: getProductFormulationFilter, callback?: Function) => async (dispatch: AppDispatch) => {
    const response: any = await SearchReplacementService.GetProductFormulations(
      productId,
      filters
    );
    if (!response.status) {
      dispatch(pushAlertMessage({ type: 'error', message: response.message }));
      callback && callback();
    } else {
      dispatch(setSecondProductFormulationList({ productId, formulations: response.data }));
    }
  };

export const DeleteProductFormulation =
  (productId: number, groupId: number, callback?: Function) =>
    async (dispatch: AppDispatch) => {
      const response: any =
        await SearchReplacementService.DeleteProductFormulations(
          productId,
          groupId
        );
      if (!response.status) {
        dispatch(pushAlertMessage({ type: 'error', message: response.message }));
        callback && callback();
      } else {
        dispatch(GetProductFormulations(productId));
        dispatch(
          pushAlertMessage({ type: 'success', message: response.message })
        );
        dispatch(closeDialog());
        callback && callback();
      }
    };

export const AddProductFormulationLog =
  (
    productId: number,
    productFormulationId: number,
    formData: FormData,
    callback?: Function
  ) =>
    async (dispatch: AppDispatch) => {
      const response: any =
        await SearchReplacementService.AddProductFormulationLog(
          productId,
          productFormulationId,
          formData
        );
      if (!response.status) {
        dispatch(pushAlertMessage({ type: 'error', message: response.message }));
      } else {
        callback && callback(response.data);
      }
    };

export const UpdateProductFormulationLog =
  (
    productId: number,
    productFormulationId: number,
    logId: number,
    formData: FormData,
    callback?: Function
  ) =>
    async (dispatch: AppDispatch) => {
      const response: any =
        await SearchReplacementService.UpdateProductFormulationLog(
          productId,
          productFormulationId,
          logId,
          formData
        );
      if (!response.status) {
        dispatch(pushAlertMessage({ type: 'error', message: response.message }));
      } else {
        callback && callback(response.data);
      }
    };

export const GetProductFormulationLog =
  (productId: number, productFormulationId: number) =>
    async (dispatch: AppDispatch) => {
      const response: any =
        await SearchReplacementService.GetProductFormulationLog(
          productId,
          productFormulationId
        );
      if (!response.status) {
        dispatch(setDefaultProductFormulationLog());
        // dispatch(pushAlertMessage({ type: 'error', message: response.message }));
      } else {
        dispatch(setProductFormulationLogData(response.data));
      }
    };
export const GetProductFormulationById =
  (productFormulationId: number) =>
    async (dispatch: AppDispatch) => {
      const response: any =
        await SearchReplacementService.GetProductFormulationById(
          productFormulationId
        );
      if (response.status) {
        dispatch(setProductFormulationData(response.data));
        // dispatch(pushAlertMessage({ type: 'error', message: response.message }));
      }
      // else {
      //   dispatch(setProductFormulationLogData(response.data));
      // }
    };
export const formulationWorkflowStatus =
  (productId: number, productFormulationId: number, data: formulationWorkflowStatusInterface, callback?: Function) =>
    async (dispatch: AppDispatch) => {
      const response: any =
        await SearchReplacementService.productWorkflowstatus(
          productId,
          productFormulationId,
          data
        );
      if (!response.status) {
        dispatch(pushAlertMessage({ type: 'error', message: response.message }));
        callback && callback(response);
      } else {
        callback && callback(response);
      }
    };
export const deleteProductFormulationKPI = (productId: number, productFormulationId: number, productFormulationKpiId: number, callBack: Function) => async (dispatch: AppDispatch) => {
  const response = await SearchReplacementService.deleteProductFormulationKPI(productId,
    productFormulationId, productFormulationKpiId);
  if (!response.status) {
    dispatch(pushAlertMessage({ type: 'error', message: response.message }));
  } else {
    callBack && callBack(response.status);
  }
};

export const getSingleFormulationsData =
  (
    productId: number,
    formulationIds: number[],
    parameters: string[],
    callback?: Function
  ) =>
  async (dispatch: AppDispatch) => {
    const response: any = await SearchReplacementService.SingleFormulation(
      productId,
      formulationIds,
      parameters
    );
    if (!response.status) {
      dispatch(pushAlertMessage({ type: 'error', message: response.message }));
    } else {
      dispatch(setComparedFormulationList(response))
      callback && callback(response);
    }
  };

export const getComparedFormulationsData =
  (
    productId: number,
    formulationIds: number[],
    parameters: string[],
    callback?: Function
  ) =>
    async (dispatch: AppDispatch) => {
      const response: any = await SearchReplacementService.ComparedFormulation(
        productId,
        formulationIds,
        parameters
      );
      if (!response.status) {
        dispatch(pushAlertMessage({ type: 'error', message: response.message }));
      } else {
        dispatch(setComparedFormulationList(response))
        callback && callback(response);
      }
    };


export const SaveComparedformulation =
  (
    productId: number,
    formulationIds: number[],
    comparedFormulations: string[],
    comparisonName: string,
    callback?: Function
  ) =>
    async (dispatch: AppDispatch) => {
      const response: any = await SearchReplacementService.SaveComparedFormulations(
        productId,
        formulationIds,
        comparedFormulations,
        comparisonName
      );
      if (!response.status) {
        dispatch(pushAlertMessage({ type: 'error', message: response.message }));
      } else {
        dispatch(
          pushAlertMessage({ type: 'success', message: response.message })
        );
        callback && callback(response);
      }
    };
export const getSearchedPlantPreparationData =
  (productId: number, queryParams: PlantPreparationQueryInterface, callback?: Function) =>
    async (dispatch: AppDispatch) => {
      const response: any =
        await SearchReplacementService.searchPlantPreparationByKeyword(
          productId,
          queryParams);
      if (!response.status) {
        dispatch(pushAlertMessage({ type: 'error', message: response.message }));
      } else {
        dispatch(setSearchedPlantPreparationData(response.data));
        callback && callback(response);
      }
    };
export const getSearchedAdditiveData =
    (queryParams: PlantPreparationQueryInterface, callback?: Function) =>
      async (dispatch: AppDispatch) => {
        const data ={
          searchColumnList:["additiveName","enumber"],
          searchString:queryParams.keyword
        }
        const response: any =
          await SearchReplacementService.searchAdditveByKeyword( data);
        if (!response.status) {
          dispatch(pushAlertMessage({ type: 'error', message: response.message }));
        } else {
          dispatch(setSearchedAdditiveData(response.data));
          callback && callback(response);
        }
      };    

export const GetProductFormulationActivityLogs =
  (productId: number, productFormulationId: number) =>
    async (dispatch: AppDispatch) => {
      const response: any =
        await SearchReplacementService.GetProductFormulationActivityLogs(
          productId,
          productFormulationId
        );
      if (!response.status) {
        dispatch(pushAlertMessage({ type: 'error', message: response.message }));
      } else {
        dispatch(setProductFormulationActivityLogsData(response.data));
      }

    };
export const AddDualTrailFormulationLogTest =
  (
    productId: number,
    productFormulationId: number,
    data: AddDualTrianglTest,
    callback?: Function
  ) =>
    async (dispatch: AppDispatch) => {
      const response: any = await SearchReplacementService.AddDualTrailLogTest(
        productId,
        productFormulationId,
        data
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
export const GetDualTriangleLogTest =
  (productId: number, productFormulationId: number) =>
    async (dispatch: AppDispatch) => {
      const response: any =
        await SearchReplacementService.GetDualTriangleLogTest(
          productId,
          productFormulationId
        );
      if (!response.status) {
        dispatch(pushAlertMessage({ type: 'error', message: response.message }));
      } else {
        dispatch(setDualTriangleFromulationTest(response.data));
      }

    };
export const getDualFormulationLogTestById =
  (productFormulationId: number, testId: number) =>
    async (dispatch: AppDispatch) => {
      const response: any =
        await SearchReplacementService.getDualTriangleDataByid(
          productFormulationId,
          testId
        );
      if (!response.status) {
        dispatch(pushAlertMessage({ type: 'error', message: response.message }));
      } else {
        dispatch(setFormulationFormTestData(response.data));
      }

    };
export const getFormulationLogFormData =
  (productFormulationId: number, testId: number) =>
    async (dispatch: AppDispatch) => {
      dispatch(setFormulationDualTestInputList({}))
      const response: any =
        await SearchReplacementService.getFormulationLogFormData(
          productFormulationId,
          testId
        );
      if (!response.status) {
        dispatch(pushAlertMessage({ type: 'error', message: response.message }));
      } else {
        dispatch(setFormulationDualTestInputList(response.data));
      }
    };

export const SaveFormulationLogDualTraingleTest =
  (
    testId: number,
    formulationId: number,
    data: any,
    callback?: Function
  ) =>
    async (dispatch: AppDispatch) => {
      const response: any = await SearchReplacementService.SaveFormulationLogsTest(
        testId,
        formulationId,
        data
      );
      if (!response.status) {
        dispatch(pushAlertMessage({ type: 'error', message: response.message }));
      } else {
        dispatch(
          pushAlertMessage({ type: 'success', message: response.message })
        );
        callback && callback(response);
      }
    };
export const getDuoTrioFormulationTestReportById =
  (productFormulationId: number, testId: number) =>
    async (dispatch: AppDispatch) => {
      const response: any =
        await SearchReplacementService.getDuoTrioTestReportDataByTestId(
          productFormulationId,
          testId
        );
      if (!response.status) {
        dispatch(pushAlertMessage({ type: 'error', message: response.message }));
      } else {
        dispatch(setFormulationFormDuoTrioTestReportData(response.data));
      }
    };
    export const getHedonicFormulationTestReportById =
  (productFormulationId: number, testId: number) =>
    async (dispatch: AppDispatch) => {
      const response: any =
        await SearchReplacementService.getHedonicTestReportDataByTestId(
          productFormulationId,
          testId
        );
      if (!response.status) {
        dispatch(pushAlertMessage({ type: 'error', message: response.message }));
      } else {
        dispatch(setFormulationFormHedonicTestReportData(response.data));
      }
    };

export const getTriangleFormulationTestReportById =
  (productFormulationId: number, testId: number) =>
    async (dispatch: AppDispatch) => {
      const response: any =
        await SearchReplacementService.getTriangleTestReportDataByTestId(
          productFormulationId,
          testId
        );
      if (!response.status) {
        dispatch(pushAlertMessage({ type: 'error', message: response.message }));
      } else {
        dispatch(setFormulationFormTriangleTestReportData(response.data));
      }
    };

export default searchReplacementSlice.reducer;
