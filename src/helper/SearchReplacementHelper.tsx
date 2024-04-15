import _ from 'lodash';

import {
  PlantDetailInterface,
  PlantFormsInterface,
  PlantFunctionalityInterface,
  PlantImageInterface,
  PlantNutrionalPropertyInterface,
  PlantOrganolepticSensoryPropertyInterface,
  PlantPartInterface,
  PlantPhysicochemicalPropertyInterface,
  PlantReplacementDetailInterface,
  PlantReplacementInterface,
  ProductAdditiveReplacementInterface,
} from '../slices';

export interface ReplacementRecordInterface {
  additives_plant_replacement_id: number;
  plant_id: number;
  geo_area: string;
  viscosity: string;
  smell: string;
  plant_name: string;
  ph_value: string;
  plant_part_names: string;
  plant_form: string;
  functionalities: string;
  nutritional_score: string;
  match_score: string;
  hlb_score: string;
  emulsionCapacityValue: string;
  emulsionStabilityValue: string;
  freezingPointValue: string;
  zetaPotentialValue: string;
  whcValue: string;
  ohcValue: string;
  moisture: string;
  density: string;
  boiling_point: string;
  least_gelation_concentration: string;
  mic_mlc_microbial: string;
  foam_ability: string;
  foam_capacity: string;
  antioxidantActivityValue: string;
  titrableAcidityValue: string;
  relativeSweetnessValue: string;
  glycemixIndexValue: string;
  shelf_life_score: string;
  sustainability_score: string;
  titrable_acidity: string;
  chelating_activity: string;
  flavour: string;
  additive_names: string[];
  plant_images: PlantImageInterface[];
  plant_functionalities: PlantFunctionalityInterface[];
  plant_extraction_id: number;
  productAdditiveReplacementData: ProductAdditiveReplacementInterface | null;
  productCategoryValue: string;
  foodCategoryValue: string;
  product_category_names: string[];
  food_category_names: string[];
  ingredientsList?:boolean
}
export interface AdditiveRecordInterface {
  additiveName: string
}
export interface SelectedReplacementDetailInterface {
  functionalities: PlantFunctionalityInterface | null;
  plant: PlantDetailInterface | null;
  plantParts: PlantPartInterface | null;
  plantForms: PlantFormsInterface | null;
  plantNutrionalProperties: PlantNutrionalPropertyInterface | null;
  plantPhysicochemicalProperties: PlantPhysicochemicalPropertyInterface | null;
  plantOrganolepticSensoryProperties: PlantOrganolepticSensoryPropertyInterface | null;
}
export interface filterReplacementInterface{
  label: string;
  value: string;
}
export const filterReplacementData =(functionalityOptions:filterReplacementInterface[], productCategoryOptions:filterReplacementInterface[], foodCategoryOptions:filterReplacementInterface[], search:string, recordSortedData:PlantReplacementInterface[],plantPartNameOptions:filterReplacementInterface[],
  plantFormNameOptions:filterReplacementInterface[] ,plantScientificNameOptions:filterReplacementInterface[])=>
{
  const desiredFunctionalities = functionalityOptions.map(item => item.value);
  const desiredProductCategory = productCategoryOptions.map(item => item.value);
  const desiredFoodCategory = foodCategoryOptions.map(item => item.value);
  const desiredPlantPartName = plantPartNameOptions.map(item=> item.value);
  const desiredPlantPartFormname = plantFormNameOptions.map(item => item.value);
  const desiredScientificName  = plantScientificNameOptions.map(item=> item.value)
  const  filteredData = recordSortedData.filter((obj) => {
      const matchesSearch = obj?.functionality_name?.toLowerCase().includes(search.toLowerCase())|| obj?.plant?.plant_name.toLowerCase().indexOf(search.toLowerCase()) >= 0 ||
      obj?.plant_part_name?.toLowerCase().includes(search.toLowerCase()) ||
      obj?.plants_form_name?.toLowerCase().includes(search.toLowerCase()) ||
      obj?.plant?.plant_scientific_name?.toLowerCase().includes(search.toLowerCase()) 
        || (obj?.additiveReplacementTags && obj.additiveReplacementTags.some((tag) =>
            tag.productCategory?.name.toLowerCase().includes(search.toLowerCase())
          )) ||  (obj.additiveReplacementTags && obj.additiveReplacementTags.some((tag) =>
            tag.foodCategory?.name.toLowerCase().includes(search.toLowerCase())
          ));
      const matchesFunctionality = desiredFunctionalities.includes(obj.functionality_name);
      const matchePlantPartName = desiredPlantPartName.includes(obj?.plant_part_name);
      const matchePlantFormname = desiredPlantPartFormname.includes(obj?.plants_form_name)
      const matchePlantScientificName = desiredScientificName.includes(obj?.plant.plant_scientific_name)
      const matchesProductCategory = obj.additiveReplacementTags && obj.additiveReplacementTags.some((tag) =>
      tag.productCategory?.name && desiredProductCategory.includes(tag.productCategory.name)
      );

      const matchesFoodCategory = obj.additiveReplacementTags && obj.additiveReplacementTags.some((tag) =>
       tag.foodCategory?.name && desiredFoodCategory.includes(tag.foodCategory.name)
     );
      return matchesSearch && (matchesFunctionality || matchesProductCategory
         || matchesFoodCategory || matchePlantPartName || matchePlantFormname || matchePlantScientificName);
    });
  
  return filteredData;
}
export const ReplacementOptions = (
  replacementData: PlantReplacementInterface[]
) => {
  let functionalityOptions: string[] = [],
    smellOptions: string[] = [],
    flavourOptions: string[] = [],
    phOptions: string[] = [],
    viscosityOptions: string[] = [],
    emulsionCapacityOptions: string[] = [],
    emulsionStabilityOptions: string[] = [],
    hlbOptions: string[] = [],
    freezingPointOptions: string[] = [],
    zetaPotentialOptions: string[] = [],
    whcOptions: string[] = [],
    ohcOptions: string[] = [],
    waterHoldingCapacityOptions: string[] = [],
    antioxidantActivityOptions: string[] = [],
    titrableAcidityOptions: string[] = [],
    relativeSweetnessOptions: string[] = [],
    glycemixIndexOptions: string[] = [],
    productCategoryOptions: string[] = [],
    foodCategoryOptions: string[] = [],
    plantPartOptions:string[]=[],
    plantFormNameOptions:string[]=[],
    titrableAcidityArr: string[] = [],
    chelatingActivityArr: string[] = [],
    plantScientificNameOptions:string[]=[];

  if (replacementData) {
    _.map(replacementData, (replacement: PlantReplacementInterface) => {
      const { functionality_name, plantExtractions,plant, plantPhysicochemicalProperties, plantOrganolepticSensoryProperties, additiveReplacementTags,plant_part_name,plants_form_name } = replacement;
      // if (plantExtractions) {
      //   const {
      //     plantOrganolepticSensoryProperties,
      //     plantPhysicochemicalProperties,
      //   } = plantExtractions;
      if (plants_form_name && !plantFormNameOptions.includes(plants_form_name)) {
        plantFormNameOptions.push(plants_form_name);
      }
      if (
        plant_part_name &&
        !plantPartOptions.includes(plant_part_name)
      ) {
        plantPartOptions.push(plant_part_name);
      }
      if(plant.plant_scientific_name && !plantScientificNameOptions.includes(plant.plant_scientific_name))
      {
        plantScientificNameOptions.push(plant.plant_scientific_name)
      }
        if(additiveReplacementTags && additiveReplacementTags.length > 0){
          additiveReplacementTags.map((obj) => {
            if(obj && obj.productCategory){
              const { name } = obj.productCategory;
              if(name && !productCategoryOptions.includes(name)){
                productCategoryOptions.push(name)
              }
            }
            if(obj && obj.foodCategory){
              const { name } = obj.foodCategory;
              if(name && !foodCategoryOptions.includes(name)){
                foodCategoryOptions.push(name)
              }
            }
          })
        }

        if (plantOrganolepticSensoryProperties) {
          const { smell, taste_purge_trap } =
            plantOrganolepticSensoryProperties;
          if (smell && !smellOptions.includes(smell)) {
            smellOptions.push(smell);
          }

          if (taste_purge_trap && !flavourOptions.includes(taste_purge_trap)) {
            flavourOptions.push(taste_purge_trap);
          }
        }

        if (plantPhysicochemicalProperties) {
          const { viscosity, ph_maximum_concentration, oil_holding_capacity, water_holding_capacity, emulsion_ability, emulsion_stability, hlb, relative_sweetness, glycemic_index, zeta_potential, melting_freezing_point, antioxidant_acitivity, titrable_acidity, chelating_activity } =
            plantPhysicochemicalProperties;
          if (viscosity && !viscosityOptions.includes(viscosity)) {
            viscosityOptions.push(viscosity);
          }
          if (
            ph_maximum_concentration &&
            !phOptions.includes(ph_maximum_concentration)
          ) {
            phOptions.push(ph_maximum_concentration);
          }
        
          
          if (
            oil_holding_capacity &&
            !ohcOptions.includes(oil_holding_capacity)
          ) {
            ohcOptions.push(oil_holding_capacity);
          }
          if (
            water_holding_capacity &&
            !whcOptions.includes(water_holding_capacity)
          ) {
            whcOptions.push(water_holding_capacity);
          }
          if (
            zeta_potential &&
            !zetaPotentialOptions.includes(zeta_potential)
          ) {
            zetaPotentialOptions.push(zeta_potential);
          }
          if (
            relative_sweetness &&
            !relativeSweetnessOptions.includes(relative_sweetness)
          ) {
            relativeSweetnessOptions.push(relative_sweetness);
          }
          if (
            emulsion_ability &&
            !emulsionCapacityOptions.includes(emulsion_ability)
          ) {
            emulsionCapacityOptions.push(emulsion_ability);
          }
          if (
            emulsion_stability &&
            !emulsionStabilityOptions.includes(emulsion_stability)
          ) {
            emulsionStabilityOptions.push(emulsion_stability);
          }
          if (
            hlb &&
            !hlbOptions.includes(hlb)
          ) {
            hlbOptions.push(hlb);
          }
          if (
            glycemic_index &&
            !glycemixIndexOptions.includes(glycemic_index)
          ) {
            glycemixIndexOptions.push(glycemic_index);
          }
          if (melting_freezing_point && !freezingPointOptions.includes(melting_freezing_point)) {
            freezingPointOptions.push(melting_freezing_point);
          }
          if (titrable_acidity && !titrableAcidityArr.includes(titrable_acidity)) {
            titrableAcidityArr.push(titrable_acidity);
          }  
          if (chelating_activity && !chelatingActivityArr.includes(chelating_activity)) {
            chelatingActivityArr.push(chelating_activity);
          }                   
          if (
            antioxidant_acitivity &&
            !antioxidantActivityOptions.includes(antioxidant_acitivity)
          ) {
            antioxidantActivityOptions.push(antioxidant_acitivity);
          }
        }
      // }

      if (
        functionality_name
      ) {
        let name = functionality_name;
        if (name && !functionalityOptions.includes(name)) {
          functionalityOptions.push(name);
        }
      }
    });
  }
 
  return {
    smellOptions: smellOptions,
    viscosityOptions: viscosityOptions,
    functionalityOptions: functionalityOptions,
    flavourOptions: flavourOptions,
    phOptions: phOptions,
    ohcOptions: ohcOptions,
    emulsionCapacityOptions: emulsionCapacityOptions,
    emulsionStabilityOptions: emulsionStabilityOptions,
    hlbOptions,
    freezingPointOptions,
    zetaPotentialOptions,
    whcOptions,
    waterHoldingCapacityOptions,
    antioxidantActivityOptions,
    relativeSweetnessOptions,
    glycemixIndexOptions,
    productCategoryOptions,
    foodCategoryOptions,
    titrableAcidityArr,
    chelatingActivityArr,
    plantFormNameOptions,
    plantPartOptions,
    plantScientificNameOptions
  };
};

export const SuggestedReplacementOptions = (replacementData: any) => {
  let functionalityOptions: string[] = [],
    smellOptions: string[] = [],
    flavourOptions: string[] = [],
    phOptions: string[] = [],
    viscosityOptions: string[] = [],
    emulsionCapacityOptions: string[] = [],
    emulsionStabilityOptions: string[] = [],
    hlbOptions: string[] = [],
    freezingPointOptions: string[] = [],
    zetaPotentialOptions: string[] = [],
    whcOptions: string[] = [],
    ohcOptions: string[] = [],
    waterHoldingCapacityOptions: string[] = [],
    antioxidantActivityOptions: string[] = [],
    titrableAcidityOptions: string[] = [],
    relativeSweetnessOptions: string[] = [],
    glycemixIndexOptions: string[] = [];

  if (replacementData) {
    _.map(replacementData, (replacement: PlantReplacementInterface) => {
      const { functionality_name, plantExtractions, plantPhysicochemicalProperties, plantOrganolepticSensoryProperties } = replacement;
      // if (plantExtractions) {
      //   const {
      //     plantOrganolepticSensoryProperties,
      //     plantPhysicochemicalProperties,
      //   } = plantExtractions;

        if (plantOrganolepticSensoryProperties) {
          const { smell, taste_purge_trap } =
            plantOrganolepticSensoryProperties;
          if (smell && !smellOptions.includes(smell)) {
            smellOptions.push(smell);
          }

          if (taste_purge_trap && !flavourOptions.includes(taste_purge_trap)) {
            flavourOptions.push(taste_purge_trap);
          }
        }

        if (plantPhysicochemicalProperties) {
          const { viscosity, ph_maximum_concentration, oil_holding_capacity, water_holding_capacity, emulsion_ability, emulsion_stability, hlb, relative_sweetness, glycemic_index, zeta_potential, melting_freezing_point, antioxidant_acitivity } =
            plantPhysicochemicalProperties;
          if (viscosity && !viscosityOptions.includes(viscosity)) {
            viscosityOptions.push(viscosity);
          }
          if (
            ph_maximum_concentration &&
            !phOptions.includes(ph_maximum_concentration)
          ) {
            phOptions.push(ph_maximum_concentration);
          }
          if (
            oil_holding_capacity &&
            !ohcOptions.includes(oil_holding_capacity)
          ) {
            ohcOptions.push(oil_holding_capacity);
          }
          if (
            water_holding_capacity &&
            !whcOptions.includes(water_holding_capacity)
          ) {
            whcOptions.push(water_holding_capacity);
          }
          if (
            zeta_potential &&
            !zetaPotentialOptions.includes(zeta_potential)
          ) {
            zetaPotentialOptions.push(zeta_potential);
          }
          if (
            relative_sweetness &&
            !relativeSweetnessOptions.includes(relative_sweetness)
          ) {
            relativeSweetnessOptions.push(relative_sweetness);
          }
          if (
            emulsion_ability &&
            !emulsionCapacityOptions.includes(emulsion_ability)
          ) {
            emulsionCapacityOptions.push(emulsion_ability);
          }
          if (
            emulsion_stability &&
            !emulsionStabilityOptions.includes(emulsion_stability)
          ) {
            emulsionStabilityOptions.push(emulsion_stability);
          }
          if (
            hlb &&
            !hlbOptions.includes(hlb)
          ) {
            hlbOptions.push(hlb);
          }
          if (
            glycemic_index &&
            !glycemixIndexOptions.includes(glycemic_index)
          ) {
            glycemixIndexOptions.push(glycemic_index);
          }
          if (
            melting_freezing_point &&
            !freezingPointOptions.includes(melting_freezing_point)
          ) {
            freezingPointOptions.push(melting_freezing_point);
          }
          if (
            antioxidant_acitivity &&
            !antioxidantActivityOptions.includes(antioxidant_acitivity)
          ) {
            antioxidantActivityOptions.push(antioxidant_acitivity);
          }
        }
      // }

      if (
        functionality_name
      ) {
        let name = functionality_name;
        if (name && !functionalityOptions.includes(name)) {
          functionalityOptions.push(name);
        }
      }
    });
  }

  return {
    smellOptions: smellOptions,
    viscosityOptions: viscosityOptions,
    functionalityOptions: functionalityOptions,
    flavourOptions: flavourOptions,
    phOptions: phOptions,
    ohcOptions: ohcOptions,
    emulsionCapacityOptions: emulsionCapacityOptions,
    emulsionStabilityOptions: emulsionStabilityOptions,
    hlbOptions,
    freezingPointOptions,
    zetaPotentialOptions,
    whcOptions,
    waterHoldingCapacityOptions,
    antioxidantActivityOptions,
    relativeSweetnessOptions,
    glycemixIndexOptions,
  };
}
let productCategoryId = 0,
    foodCategoryId = 0;

export function getProductCategoryId(id: number){
  productCategoryId = id;
  return productCategoryId;
}

export function getFoodCategoryId(id: number){
  foodCategoryId = id;
  return foodCategoryId;
}

export function sortByProductOrFoodCategory(a: PlantReplacementInterface, b: PlantReplacementInterface) {
  let check = 0;
  if(a?.additiveReplacementTags && a?.additiveReplacementTags.length){
    for(let i = 0; i < a?.additiveReplacementTags?.length; i++){
      if((a?.additiveReplacementTags[i]?.product_category === productCategoryId) || ( b?.additiveReplacementTags[i]?.product_category === productCategoryId)){
        check = -1;
      }else if((a?.additiveReplacementTags[i]?.food_category === foodCategoryId) || ( b?.additiveReplacementTags[i]?.food_category === foodCategoryId)){
        check = -1;
      }else {
        check = 1;
      }
    }
    return check;
  }
}

export function GetFilteredReplacements(
  records: PlantReplacementInterface[],
  filters: any
) {
  const {
    search,
    functionalityOptions,
    viscosityOptions,
    flavourOptions,
    smellOptions,
    phOptions,
    emulsionCapacityOptions,
    emulsionStabilityOptions,
    hlbOptions,
    freezingPointOptions,
    zetaPotentialOptions,
    whcOptions,
    ohcOptions,
    antioxidantActivityOptions,
    titrableAcidityOptions,
    relativeSweetnessOptions,
    glycemixIndexOptions,
    productCategoryOptions,
    foodCategoryOptions,
    plantPartNameOptions,
    plantFormNameOptions,
    plantScientificNameOptions
  } = filters;

  
  let data: ReplacementRecordInterface[] = [];
  const recordSortedData = records && records.slice().sort(sortByProductOrFoodCategory);
  recordSortedData &&
    _.map(recordSortedData, (record: PlantReplacementInterface) => {
      let additives_plant_replacement_id: number = record.id,
        smellValue: string = '',
        viscosityValue: string = '',
        emulsionCapacityValue: string = '',
        emulsionStabilityValue: string = '',
        freezingPointValue: string = '',
        zetaPotentialValue: string = '',
        whcValue: string = '',
        ohcValue: string = '',
        antioxidantActivityValue: string = '',
        titrableAcidityValue: string = '',
        relativeSweetnessValue: string = '',
        glycemixIndexValue: string = '',
        productCategoryValue: string = '',
        foodCategoryValue: string = '',
        functionalityName: string = 'N/A',
        push = true,
        plant_extraction_id: number = 0,
        productAdditiveReplacementData: ProductAdditiveReplacementInterface | null =
          record.productAdditiveReplacements,
        plant_id: number = 0,
        plant_name: string = '',
        plant_part_names: string = '',
        plant_form: string = '',
        ph_value: string = '',
        nutritional_score: string = '',
        match_score: string = '',
        hlb_score: string = '',
        shelf_life_score: string = '',
        sustainability_score: string = '',
        additive_names: string[] = [],
        product_category_names: string[] = [],
        food_category_names: string[] = [],
        plant_images: PlantImageInterface[] = [],
        flavour: string = '',
        moisture: string = '',
        density: string = '',
        boiling_point: string = '',
        least_gelation_concentration: string = '',
        mic_mlc_microbial: string= '',
        foam_ability: string= '',
        titrable_acidity: string='',
        chelating_activity: string='',
        foam_capacity: string= '';
        
        const { functionality_name,plantOrganolepticSensoryProperties, plantExtractions, plant, plantPhysicochemicalProperties, plants_form_name, plant_part_name, productAdditive, additiveReplacementTags } = record;
          
      if (functionality_name) {
        functionalityName = functionality_name;
      }
      if((plant)){
        plant_id = plant.plant_id;
        plant_name = (plant && plant.plant_name) ?? '';
        plant_images = (plant && plant.plantImages) ?? [];
      }
    
      if (productAdditive && productAdditive.additive_name) {
        additive_names = [productAdditive.additive_name];
      }

      if(plants_form_name){
        plant_form = plants_form_name;
      }

      if(plant_part_name){
        plant_part_names = plant_part_name;
      }

      if(additiveReplacementTags && additiveReplacementTags.length > 0){
        additiveReplacementTags.map((obj) => {
          if(obj.productCategory){
            product_category_names.push(obj.productCategory.name);
          }
          if(obj.foodCategory){
            food_category_names.push(obj.foodCategory.name);
          }
        })
        // productCategoryValue = (additiveReplacementTags && additiveReplacementTags.productCategory && additiveReplacementTags.productCategory.name) ?? "";
        // foodCategoryValue = (additiveReplacementTags && additiveReplacementTags.foodCategory && additiveReplacementTags.foodCategory.name) ?? "";
      }

      if(plantExtractions)
      {
        plant_extraction_id = plantExtractions.id
      }

      if((plantPhysicochemicalProperties)){
        viscosityValue = (plantPhysicochemicalProperties &&
          plantPhysicochemicalProperties.viscosity) ??
        '';
        ph_value =
          (plantPhysicochemicalProperties &&
            plantPhysicochemicalProperties.ph_maximum_concentration) ??
          '';
          smellValue = (plantOrganolepticSensoryProperties &&
            plantOrganolepticSensoryProperties.smell) ??
          '';
        flavour =
          (plantOrganolepticSensoryProperties &&
            plantOrganolepticSensoryProperties.taste_purge_trap) ??
          '';
          emulsionCapacityValue = (plantPhysicochemicalProperties && plantPhysicochemicalProperties.emulsion_ability) ?? "";
          emulsionStabilityValue = (plantPhysicochemicalProperties && plantPhysicochemicalProperties.emulsion_stability) ?? "";
          freezingPointValue = (plantPhysicochemicalProperties && plantPhysicochemicalProperties.melting_freezing_point) ?? "";
          zetaPotentialValue = (plantPhysicochemicalProperties && plantPhysicochemicalProperties.zeta_potential) ?? "";
          whcValue = (plantPhysicochemicalProperties && plantPhysicochemicalProperties.water_holding_capacity) ?? "";
          ohcValue = (plantPhysicochemicalProperties && plantPhysicochemicalProperties.oil_holding_capacity) ?? "";
          antioxidantActivityValue = (plantPhysicochemicalProperties && plantPhysicochemicalProperties.antioxidant_acitivity) ?? "";
          // titrableAcidityValue = (plantPhysicochemicalProperties && plantPhysicochemicalProperties.oil_holding_capacity) ?? "";
          relativeSweetnessValue = (plantPhysicochemicalProperties && plantPhysicochemicalProperties.relative_sweetness) ?? "";
          glycemixIndexValue = (plantPhysicochemicalProperties && plantPhysicochemicalProperties.glycemic_index) ?? "";
          hlb_score = (plantPhysicochemicalProperties && plantPhysicochemicalProperties.hlb) ?? "";
          moisture = (plantPhysicochemicalProperties && plantPhysicochemicalProperties.moisture) ?? "";
          density = (plantPhysicochemicalProperties && plantPhysicochemicalProperties.density) ?? "";
          boiling_point = (plantPhysicochemicalProperties && plantPhysicochemicalProperties.boiling_point) ?? "";
          least_gelation_concentration = (plantPhysicochemicalProperties && plantPhysicochemicalProperties.least_gelation_concentration) ?? "";
          mic_mlc_microbial = (plantPhysicochemicalProperties && plantPhysicochemicalProperties.mic_mlc_microbial) ?? "";
          foam_ability = (plantPhysicochemicalProperties && plantPhysicochemicalProperties.foam_ability) ?? "";
          foam_capacity = (plantPhysicochemicalProperties && plantPhysicochemicalProperties.foam_capacity) ?? "";
          titrable_acidity = (plantPhysicochemicalProperties && plantPhysicochemicalProperties.titrable_acidity) ?? "";
          chelating_activity = (plantPhysicochemicalProperties && plantPhysicochemicalProperties.chelating_activity) ?? "";
      }


      // if (plantExtractions) {
      //   const {
      //     id,
      //     plant_id: plantId,
      //     plant,
      //     plantParts,
      //     plantForms,
      //     plantOrganolepticSensoryProperties,
      //     plantPhysicochemicalProperties,
      //   } = plantExtractions;
      //   plant_extraction_id = id;
      //   if (plantOrganolepticSensoryProperties) {
      //     const { smell } = plantOrganolepticSensoryProperties;
      //     if (smell) {
      //       smellValue = smell;
      //     }
      //   }

      //   if (plantPhysicochemicalProperties) {
      //     const { viscosity } = plantPhysicochemicalProperties;
      //     if (viscosity) {
      //       viscosityValue = viscosity;
      //     }
      //   }

      //   plant_id = plantId;
      //   plant_name = (plant && plant.plant_name) ?? '';
      //   plant_part_names = (plantParts && plantParts.plants_part_name) ?? '';
      //   plant_images = (plant && plant.plantImages) ?? [];
      //   plant_form = (plantForms && plantForms.name) ?? '';
      //   ph_value =
      //     (plantPhysicochemicalProperties &&
      //       plantPhysicochemicalProperties.ph_maximum_concentration) ??
      //     '';
      //   flavour =
      //     (plantOrganolepticSensoryProperties &&
      //       plantOrganolepticSensoryProperties.taste_purge_trap) ??
      //     '';
      //     emulsionCapacityValue = (plantPhysicochemicalProperties && plantPhysicochemicalProperties.emulsion_ability) ?? "";
      //     emulsionStabilityValue = (plantPhysicochemicalProperties && plantPhysicochemicalProperties.emulsion_stability) ?? "";
      //     freezingPointValue = (plantPhysicochemicalProperties && plantPhysicochemicalProperties.melting_freezing_point) ?? "";
      //     zetaPotentialValue = (plantPhysicochemicalProperties && plantPhysicochemicalProperties.zeta_potential) ?? "";
      //     whcValue = (plantPhysicochemicalProperties && plantPhysicochemicalProperties.water_holding_capacity) ?? "";
      //     ohcValue = (plantPhysicochemicalProperties && plantPhysicochemicalProperties.oil_holding_capacity) ?? "";
      //     antioxidantActivityValue = (plantPhysicochemicalProperties && plantPhysicochemicalProperties.antioxidant_acitivity) ?? "";
      //     // titrableAcidityValue = (plantPhysicochemicalProperties && plantPhysicochemicalProperties.oil_holding_capacity) ?? "";
      //     relativeSweetnessValue = (plantPhysicochemicalProperties && plantPhysicochemicalProperties.relative_sweetness) ?? "";
      //     glycemixIndexValue = (plantPhysicochemicalProperties && plantPhysicochemicalProperties.glycemic_index) ?? "";
      //     hlb_score = (plantPhysicochemicalProperties && plantPhysicochemicalProperties.hlb) ?? "";
      // }

      if (search.length > 0  ) {
        if (plant_name.length > 0 || functionalityName.length >0) {
          push =  plant_name.toLowerCase().indexOf(search.toLowerCase()) >= 0 || functionalityName.toLowerCase().indexOf(search.toLowerCase()) >= 0;
        }else {
          push = false;
        }
        if (!push) return;
      }

      if (functionalityOptions && functionalityOptions.length > 0) {
        if (!functionalityOptions.includes(functionalityName)) {
          return;
        }
      }
      // if (plantPartNameOptions && plantPartNameOptions.length > 0) {
      //   if (!plantPartNameOptions.includes(plant_part_name)) {
      //     return;
      //   }
      // }
      if (plantPartNameOptions && plantPartNameOptions.length > 0) {
        if (plantPartNameOptions?.filter((ele:any)=>ele?.value.toLowerCase() == plant_part_name.toLowerCase()).length == 0) {
          return;
        }
      }

      // if (plantFormNameOptions && plantFormNameOptions.length > 0) {
      //   if (!plantFormNameOptions.includes(plants_form_name)) {
      //     return;
      //   }
      // }
      if (plantFormNameOptions && plantFormNameOptions.length > 0) {
        if (plantFormNameOptions?.filter((ele:any)=>ele?.value.toLowerCase() == plants_form_name.toLowerCase()).length == 0) {
          return;
        }
      }
      if (plantScientificNameOptions && plantScientificNameOptions.length > 0) {
        if (!plantScientificNameOptions.includes(plant?.plant_scientific_name)) {
          return;
        }
      }
     
     

      if (smellOptions && smellOptions.length > 0) {
        if (!smellOptions.includes(smellValue)) {
          return;
        }
      }
      if (viscosityOptions && viscosityOptions.length > 0) {
        if (!viscosityOptions.includes(viscosityValue)) {
          return;
        }
      }

      if (flavourOptions && flavourOptions.length > 0) {
        if (!flavourOptions.includes(flavour)) {
          return;
        }
      }

      if (phOptions && phOptions.length > 0) {
        if (!phOptions.includes(ph_value)) {
          return;
        }
      }

      if (hlbOptions && hlbOptions.length > 0) {
        if (!hlbOptions.includes(hlb_score)) {
          return;
        }
      }

      if (emulsionCapacityOptions && emulsionCapacityOptions.length > 0) {
        if (!emulsionCapacityOptions.includes(emulsionCapacityValue)) {
          return;
        }
      }

      if (emulsionStabilityOptions && emulsionStabilityOptions.length > 0) {
        if (!emulsionStabilityOptions.includes(emulsionStabilityValue)) {
          return;
        }
      }

      if (freezingPointOptions && freezingPointOptions.length > 0) {
        if (!freezingPointOptions.includes(freezingPointValue)) {
          return;
        }
      }

      if (zetaPotentialOptions && zetaPotentialOptions.length > 0) {
        if (!zetaPotentialOptions.includes(zetaPotentialValue)) {
          return;
        }
      }

      if (whcOptions && whcOptions.length > 0) {
        if (!whcOptions.includes(whcValue)) {
          return;
        }
      }

      if (ohcOptions && ohcOptions.length > 0) {
        if (!ohcOptions.includes(ohcValue)) {
          return;
        }
      }

      if (antioxidantActivityOptions && antioxidantActivityOptions.length > 0) {
        if (!antioxidantActivityOptions.includes(antioxidantActivityValue)) {
          return;
        }
      }

      if (relativeSweetnessOptions && relativeSweetnessOptions.length > 0) {
        if (!relativeSweetnessOptions.includes(relativeSweetnessValue)) {
          return;
        }
      }

      if (glycemixIndexOptions && glycemixIndexOptions.length > 0) {
        if (!glycemixIndexOptions.includes(glycemixIndexValue)) {
          return;
        }
      }

      if (productCategoryOptions && productCategoryOptions.length > 0) {
        if (!(productCategoryOptions.filter((obj) => product_category_names.indexOf(obj.value) !== -1)).length) {
          return;
        }
      }

      if (foodCategoryOptions && foodCategoryOptions.length > 0) {
        if (!(foodCategoryOptions.filter((obj) => food_category_names.indexOf(obj.value) !== -1)).length) {
          return;
        }
      }
    

      const recordData: ReplacementRecordInterface = {
        additives_plant_replacement_id,
        plant_extraction_id: plant_extraction_id,
        plant_id,
        viscosity: viscosityValue,
        smell: smellValue,
        plant_name,
        ph_value,
        plant_part_names,
        plant_form,
        nutritional_score,
        match_score,
        hlb_score,
        emulsionCapacityValue,
        emulsionStabilityValue,
        freezingPointValue,
        zetaPotentialValue,
        whcValue,
        ohcValue,
        antioxidantActivityValue,
        titrableAcidityValue,
        relativeSweetnessValue,
        glycemixIndexValue,
        shelf_life_score,
        sustainability_score,
        functionalities: functionalityName,
        additive_names,
        plant_images,
        flavour,
        productAdditiveReplacementData: productAdditiveReplacementData,
        productCategoryValue,
        foodCategoryValue,
        product_category_names,
        food_category_names,
        moisture,
        density,
        boiling_point,
        least_gelation_concentration,
        mic_mlc_microbial,
        foam_ability,
        titrable_acidity,
        chelating_activity,
        foam_capacity
      };
 
       data.push(recordData);
    }); 
    if(functionalityOptions && functionalityOptions.length || search ||
       productCategoryOptions && productCategoryOptions.length || foodCategoryOptions && foodCategoryOptions.length || plantPartNameOptions && plantPartNameOptions.length>0 || 
       plantFormNameOptions && plantFormNameOptions.length>0 || plantScientificNameOptions && plantScientificNameOptions.length>0)
    {
   
      const filteredData = filterReplacementData(functionalityOptions, productCategoryOptions, foodCategoryOptions, search, recordSortedData,plantPartNameOptions,plantFormNameOptions,
        plantScientificNameOptions)
      const  secondFitler = filteredData && filteredData.slice().sort(sortByProductOrFoodCategory);

        const All_additives_plant_replacement_ids = data?.map((ele)=>ele?.additives_plant_replacement_id);
        

      const mappData = secondFitler && secondFitler.map((record)=>{

      let additives_plant_replacement_id: number = record.id,
        smellValue: string = '',
        viscosityValue: string = '',
        emulsionCapacityValue: string = '',
        emulsionStabilityValue: string = '',
        freezingPointValue: string = '',
        zetaPotentialValue: string = '',
        whcValue: string = '',
        ohcValue: string = '',
        antioxidantActivityValue: string = '',
        titrableAcidityValue: string = '',
        relativeSweetnessValue: string = '',
        glycemixIndexValue: string = '',
        productCategoryValue: string = '',
        foodCategoryValue: string = '',
        functionalityName: string = 'N/A',
        push = true,
        plant_extraction_id: number = 0,
        productAdditiveReplacementData: ProductAdditiveReplacementInterface | null =
          record.productAdditiveReplacements,
        plant_id: number = 0,
        plant_name: string = '',
        plant_part_names: string = '',
        plant_form: string = '',
        ph_value: string = '',
        nutritional_score: string = '',
        match_score: string = '',
        hlb_score: string = '',
        shelf_life_score: string = '',
        sustainability_score: string = '',
        additive_names: string[] = [],
        product_category_names: string[] = [],
        food_category_names: string[] = [],
        plant_images: PlantImageInterface[] = [],
        flavour: string = '',
        moisture: string = '',
        density: string = '',
        boiling_point: string = '',
        least_gelation_concentration: string = '',
        mic_mlc_microbial: string= '',
        foam_ability: string= '',
        titrable_acidity: string='',
        chelating_activity: string='',
        foam_capacity: string= '';


        const { functionality_name,plantOrganolepticSensoryProperties, plantExtractions, plant, plantPhysicochemicalProperties, plants_form_name, plant_part_name, productAdditive, additiveReplacementTags } = record;
        const filterAdditiveValue = additiveReplacementTags.filter((el)=>  el?.foodCategory !==null)
        const productCategoryfilter = additiveReplacementTags.filter((el)=>  el?.productCategory !==null)
        

        if (functionality_name) {
          functionalityName = functionality_name;
        }
        if((plant)){
          plant_id = plant.plant_id;
          plant_name = (plant && plant.plant_name) ?? '';
          plant_images = (plant && plant.plantImages) ?? [];
        }
      
        if (productAdditive && productAdditive.additive_name) {
          additive_names = [productAdditive.additive_name];
        }
  
        if(plants_form_name){
          plant_form = plants_form_name;
        }
  
        if(plant_part_name){
          plant_part_names = plant_part_name;
        }
  
        if(additiveReplacementTags && additiveReplacementTags.length > 0){
          additiveReplacementTags.map((obj) => {
            if(obj.productCategory){
              product_category_names.push(obj.productCategory.name);
            }
            if(obj.foodCategory){
              food_category_names.push(obj.foodCategory.name);
            }
          })
        }
  
        if(plantExtractions)
        {
          plant_extraction_id = plantExtractions.id
        }
  
        if((plantPhysicochemicalProperties)){
          viscosityValue = (plantPhysicochemicalProperties &&
            plantPhysicochemicalProperties.viscosity) ??
          '';
          ph_value =
            (plantPhysicochemicalProperties &&
              plantPhysicochemicalProperties.ph_maximum_concentration) ??
            '';
            smellValue = (plantOrganolepticSensoryProperties &&
              plantOrganolepticSensoryProperties.smell) ??
            '';
          flavour =
            (plantOrganolepticSensoryProperties &&
              plantOrganolepticSensoryProperties.taste_purge_trap) ??
            '';
            emulsionCapacityValue = (plantPhysicochemicalProperties && plantPhysicochemicalProperties.emulsion_ability) ?? "";
            emulsionStabilityValue = (plantPhysicochemicalProperties && plantPhysicochemicalProperties.emulsion_stability) ?? "";
            freezingPointValue = (plantPhysicochemicalProperties && plantPhysicochemicalProperties.melting_freezing_point) ?? "";
            zetaPotentialValue = (plantPhysicochemicalProperties && plantPhysicochemicalProperties.zeta_potential) ?? "";
            whcValue = (plantPhysicochemicalProperties && plantPhysicochemicalProperties.water_holding_capacity) ?? "";
            ohcValue = (plantPhysicochemicalProperties && plantPhysicochemicalProperties.oil_holding_capacity) ?? "";
            antioxidantActivityValue = (plantPhysicochemicalProperties && plantPhysicochemicalProperties.antioxidant_acitivity) ?? "";
            // titrableAcidityValue = (plantPhysicochemicalProperties && plantPhysicochemicalProperties.oil_holding_capacity) ?? "";
            relativeSweetnessValue = (plantPhysicochemicalProperties && plantPhysicochemicalProperties.relative_sweetness) ?? "";
            glycemixIndexValue = (plantPhysicochemicalProperties && plantPhysicochemicalProperties.glycemic_index) ?? "";
            hlb_score = (plantPhysicochemicalProperties && plantPhysicochemicalProperties.hlb) ?? "";
            moisture = (plantPhysicochemicalProperties && plantPhysicochemicalProperties.moisture) ?? "";
            density = (plantPhysicochemicalProperties && plantPhysicochemicalProperties.density) ?? "";
            boiling_point = (plantPhysicochemicalProperties && plantPhysicochemicalProperties.boiling_point) ?? "";
            least_gelation_concentration = (plantPhysicochemicalProperties && plantPhysicochemicalProperties.least_gelation_concentration) ?? "";
            mic_mlc_microbial = (plantPhysicochemicalProperties && plantPhysicochemicalProperties.mic_mlc_microbial) ?? "";
            foam_ability = (plantPhysicochemicalProperties && plantPhysicochemicalProperties.foam_ability) ?? "";
            foam_capacity = (plantPhysicochemicalProperties && plantPhysicochemicalProperties.foam_capacity) ?? "";
            titrable_acidity = (plantPhysicochemicalProperties && plantPhysicochemicalProperties.titrable_acidity) ?? "";
            chelating_activity = (plantPhysicochemicalProperties && plantPhysicochemicalProperties.chelating_activity) ?? "";
        }

        if (search.length > 0  ) {
          if (plant_name.length > 0 || functionalityName.length >0) {
            push =  plant_name.toLowerCase().indexOf(search.toLowerCase()) >= 0 || functionalityName.toLowerCase().indexOf(search.toLowerCase()) >= 0;
          }else {
            push = false;
          }
          if (!push) return;
        }
  
        if (functionalityOptions && functionalityOptions.length > 0) {
          if (functionalityOptions?.filter((ele:any)=>ele?.value.toLowerCase() == functionalityName.toLowerCase()).length == 0) {
            return;
          }
        }

        if (plantPartNameOptions && plantPartNameOptions.length > 0) {
          if (plantPartNameOptions?.filter((ele:any)=>ele?.value.toLowerCase() == plant_part_name.toLowerCase()).length == 0) {
            return;
          }
        }
  
        if (plantFormNameOptions && plantFormNameOptions.length > 0) {
          if (plantFormNameOptions?.filter((ele:any)=>ele?.value.toLowerCase() == plants_form_name.toLowerCase()).length == 0) {
            return;
          }
        }
        if (plantScientificNameOptions && plantScientificNameOptions.length > 0) {
            if (plantScientificNameOptions?.filter((ele:any)=>ele?.value.toLowerCase() == plant?.plant_scientific_name.toLowerCase()).length == 0) {
            return;
          }
        }
       
       
  
        if (smellOptions && smellOptions.length > 0) {
          if (!smellOptions.includes(smellValue)) {
            return;
          }
        }
        if (viscosityOptions && viscosityOptions.length > 0) {
          if (!viscosityOptions.includes(viscosityValue)) {
            return;
          }
        }
  
        if (flavourOptions && flavourOptions.length > 0) {
          if (!flavourOptions.includes(flavour)) {
            return;
          }
        }
  
        if (phOptions && phOptions.length > 0) { 
          if (!phOptions.includes(ph_value)) {
            return;
          }
        }
  
        if (hlbOptions && hlbOptions.length > 0) {
          if (!hlbOptions.includes(hlb_score)) {
            return;
          }
        }
  
        if (emulsionCapacityOptions && emulsionCapacityOptions.length > 0) {  
          if (!emulsionCapacityOptions.includes(emulsionCapacityValue)) {
            return;
          }
        }
  
        if (emulsionStabilityOptions && emulsionStabilityOptions.length > 0) {  
          if (!emulsionStabilityOptions.includes(emulsionStabilityValue)) {
            return;
          }
        }
  
        if (freezingPointOptions && freezingPointOptions.length > 0) {
          if (!freezingPointOptions.includes(freezingPointValue)) {
            return;
          }
        }
  
        if (zetaPotentialOptions && zetaPotentialOptions.length > 0) {
          if (!zetaPotentialOptions.includes(zetaPotentialValue)) {
            return;
          }
        }
  
        if (whcOptions && whcOptions.length > 0) {
          if (!whcOptions.includes(whcValue)) {
            return;
          }
        }
  
        if (ohcOptions && ohcOptions.length > 0) {
          if (!ohcOptions.includes(ohcValue)) {
            return;
          }
        }
  
        if (antioxidantActivityOptions && antioxidantActivityOptions.length > 0) {
          if (!antioxidantActivityOptions.includes(antioxidantActivityValue)) {
            return;
          }
        }
  
        if (relativeSweetnessOptions && relativeSweetnessOptions.length > 0) {
          if (!relativeSweetnessOptions.includes(relativeSweetnessValue)) {
            return;
          }
        }
  
        if (glycemixIndexOptions && glycemixIndexOptions.length > 0) {
          if (!glycemixIndexOptions.includes(glycemixIndexValue)) {
            return;
          }
        }
  
        if (productCategoryOptions && productCategoryOptions.length > 0) {
          if (!(productCategoryOptions.filter((obj) => product_category_names.indexOf(obj.value) !== -1)).length) {
            return;
          }
        }
  
        if (foodCategoryOptions && foodCategoryOptions.length > 0) {
          if (!(foodCategoryOptions.filter((obj) => food_category_names.indexOf(obj.value) !== -1)).length) {
            return;
          }
        }
        
        return {
          additives_plant_replacement_id: record.id,
          plant_extraction_id: plantExtractions.id,
       plant_id: plantExtractions.plant_id,
       viscosity: (plantPhysicochemicalProperties &&
        plantPhysicochemicalProperties?.viscosity) ??
        '',
        smell: plantPhysicochemicalProperties ? plantPhysicochemicalProperties.viscosity :'',
        plant_name: plant?.plant_name,
        ph_value: plantPhysicochemicalProperties ?
        plantPhysicochemicalProperties.ph_maximum_concentration : '',
        plant_part_names: plant_part_name,
        plant_form: plants_form_name,
       nutritional_score: "",
        match_score: "",
       hlb_score: (plantPhysicochemicalProperties && plantPhysicochemicalProperties?.hlb) ?? "",
      emulsionCapacityValue: (plantPhysicochemicalProperties && plantPhysicochemicalProperties?.emulsion_ability) ?? "",
      emulsionStabilityValue: (plantPhysicochemicalProperties && plantPhysicochemicalProperties?.emulsion_stability) ?? "",
      freezingPointValue: (plantPhysicochemicalProperties && plantPhysicochemicalProperties?.melting_freezing_point) ?? "",
      zetaPotentialValue: (plantPhysicochemicalProperties && plantPhysicochemicalProperties?.zeta_potential) ?? "",
      whcValue:(plantPhysicochemicalProperties && plantPhysicochemicalProperties?.water_holding_capacity) ?? "",
      ohcValue:(plantPhysicochemicalProperties && plantPhysicochemicalProperties?.oil_holding_capacity) ?? "",
      antioxidantActivityValue:  (plantPhysicochemicalProperties && plantPhysicochemicalProperties?.antioxidant_acitivity) ?? "",
      titrableAcidityValue:"",
      relativeSweetnessValue: (plantPhysicochemicalProperties && plantPhysicochemicalProperties?.relative_sweetness) ?? "",
      glycemixIndexValue: (plantPhysicochemicalProperties && plantPhysicochemicalProperties?.glycemic_index) ?? "",
      shelf_life_score: "",
      sustainability_score: "",
      functionalities: record.functionality_name,
      additive_names: productAdditive?.additive_name ? [productAdditive?.additive_name] : [],
      plant_images: plant?.plantImages,
      flavour: (plantOrganolepticSensoryProperties &&
        plantOrganolepticSensoryProperties?.taste_purge_trap) ??
        '',
        productCategoryValue: "",
        foodCategoryValue: "",
        product_category_names: productCategoryfilter.map((el)=> el?.productCategory?.name),
        food_category_names: filterAdditiveValue.map((el)=> el?.foodCategory?.name),
        productAdditiveReplacementData: record?.productAdditiveReplacements,
        moisture: (plantPhysicochemicalProperties && plantPhysicochemicalProperties?.moisture) ?? "",
        density: (plantPhysicochemicalProperties && plantPhysicochemicalProperties?.density) ?? "",
        boiling_point : (plantPhysicochemicalProperties && plantPhysicochemicalProperties.boiling_point) ?? "",
        least_gelation_concentration: (plantPhysicochemicalProperties && plantPhysicochemicalProperties.least_gelation_concentration) ?? "",
        mic_mlc_microbial: (plantPhysicochemicalProperties && plantPhysicochemicalProperties.mic_mlc_microbial) ?? "",
        foam_ability: (plantPhysicochemicalProperties && plantPhysicochemicalProperties.foam_ability) ?? "",
        foam_capacity: (plantPhysicochemicalProperties && plantPhysicochemicalProperties.foam_capacity) ?? "",
      }
    })


    const cloneData = data;
    if (cloneData?.length){
      const {additives_plant_replacement_id} = mappData[0] || {additives_plant_replacement_id : null};
      const filteredDetails = cloneData?.filter((ele:any)=>ele?.additives_plant_replacement_id == additives_plant_replacement_id)
      if(filteredDetails?.length == 0 && mappData?.length){
        mappData?.forEach((ele)=>{
          if (ele!== undefined && !All_additives_plant_replacement_ids?.includes(ele?.additives_plant_replacement_id)){
            data.push(ele)
          }
        })
        }
      }else {
        if (mappData?.length ){
          mappData?.forEach((ele)=>{
            if (ele!== undefined && !All_additives_plant_replacement_ids?.includes(ele?.additives_plant_replacement_id)){
              data.push(ele)
            }
          })
        }
      }

    }

 


  return data;
}

export function GetSuggestedFilteredReplacementsData(records: PlantReplacementInterface[], filters: any){
  const {
    search,
    functionalityOptions,
    viscosityOptions,
    flavourOptions,
    smellOptions,
    phOptions,
    emulsionCapacityOptions,
    emulsionStabilityOptions,
    hlbOptions,
    freezingPointOptions,
    zetaPotentialOptions,
    whcOptions,
    ohcOptions,
    antioxidantActivityOptions,
    titrableAcidityOptions,
    chelatingAcidityOptions,
    relativeSweetnessOptions,
    glycemixIndexOptions
  } = filters;
  let data: ReplacementRecordInterface[] = [];

  records &&
    _.map(records, (record: PlantReplacementInterface) => {
      let additives_plant_replacement_id: number = record.id,
        smellValue: string = '',
        viscosityValue: string = '',
        emulsionCapacityValue: string = '',
        emulsionStabilityValue: string = '',
        freezingPointValue: string = '',
        zetaPotentialValue: string = '',
        whcValue: string = '',
        ohcValue: string = '',
        antioxidantActivityValue: string = '',
        titrableAcidityValue: string = '',
        relativeSweetnessValue: string = '',
        glycemixIndexValue: string = '',
        functionalityName: string = 'N/A',
        push = true,
        plant_extraction_id: number = 0,
        productAdditiveReplacementData: ProductAdditiveReplacementInterface | null =
          record.productAdditiveReplacements,
        plant_id: number = 0,
        plant_name: string = '',
        plant_part_names: string = '',
        plant_form: string = '',
        ph_value: string = '',
        nutritional_score: string = '',
        match_score: string = '',
        hlb_score: string = '',
        titrable_acidity: string = '',
        chelating_activity: string = '',
        shelf_life_score: string = '',
        sustainability_score: string = '',
        additive_names: string[] = [],
        plant_images: PlantImageInterface[] = [],
        flavour: string = '';

      const { functionality_name, plantExtractions, plant, plantPhysicochemicalProperties,plantOrganolepticSensoryProperties, plants_form_name, plant_part_name, productAdditive } = record;

      if (functionality_name) {
        functionalityName = functionality_name;
      }

      if((plant)){
        plant_id = plant.plant_id;
        plant_name = (plant && plant.plant_name) ?? '';
        plant_images = (plant && plant.plantImages) ?? [];
      }

      if (productAdditive && productAdditive.additive_name) {
        additive_names = [productAdditive.additive_name];
      }
      
      if(plants_form_name){
        plant_form = plants_form_name;
      }

      if(plant_part_name){
        plant_part_names = plant_part_name;
      }

      if((plantPhysicochemicalProperties)){
        viscosityValue = (plantPhysicochemicalProperties &&
          plantPhysicochemicalProperties.viscosity) ??
        '';
        ph_value =
          (plantPhysicochemicalProperties &&
            plantPhysicochemicalProperties.ph_maximum_concentration) ??
          '';
          smellValue = (plantOrganolepticSensoryProperties &&
            plantOrganolepticSensoryProperties.smell) ??
          '';
        flavour =
          (plantOrganolepticSensoryProperties &&
            plantOrganolepticSensoryProperties.taste_purge_trap) ??
          '';
          emulsionCapacityValue = (plantPhysicochemicalProperties && plantPhysicochemicalProperties.emulsion_ability) ?? "";
          emulsionStabilityValue = (plantPhysicochemicalProperties && plantPhysicochemicalProperties.emulsion_stability) ?? "";
          freezingPointValue = (plantPhysicochemicalProperties && plantPhysicochemicalProperties.melting_freezing_point) ?? "";
          zetaPotentialValue = (plantPhysicochemicalProperties && plantPhysicochemicalProperties.zeta_potential) ?? "";
          whcValue = (plantPhysicochemicalProperties && plantPhysicochemicalProperties.water_holding_capacity) ?? "";
          ohcValue = (plantPhysicochemicalProperties && plantPhysicochemicalProperties.oil_holding_capacity) ?? "";
          antioxidantActivityValue = (plantPhysicochemicalProperties && plantPhysicochemicalProperties.antioxidant_acitivity) ?? "";
          // titrableAcidityValue = (plantPhysicochemicalProperties && plantPhysicochemicalProperties.oil_holding_capacity) ?? "";
          relativeSweetnessValue = (plantPhysicochemicalProperties && plantPhysicochemicalProperties.relative_sweetness) ?? "";
          glycemixIndexValue = (plantPhysicochemicalProperties && plantPhysicochemicalProperties.glycemic_index) ?? "";
          hlb_score = (plantPhysicochemicalProperties && plantPhysicochemicalProperties.hlb) ?? "";
      }


      // if (plantExtractions) {
      //   const {
      //     id,
      //     plant_id: plantId,
      //     plant,
      //     plantParts,
      //     plantForms,
      //     plantOrganolepticSensoryProperties,
      //     plantPhysicochemicalProperties,
      //   } = plantExtractions;
      //   plant_extraction_id = id;
      //   if (plantOrganolepticSensoryProperties) {
      //     const { smell } = plantOrganolepticSensoryProperties;
      //     if (smell) {
      //       smellValue = smell;
      //     }
      //   }

      //   if (plantPhysicochemicalProperties) {
      //     const { viscosity } = plantPhysicochemicalProperties;
      //     if (viscosity) {
      //       viscosityValue = viscosity;
      //     }
      //   }

      //   plant_id = plantId;
      //   plant_name = (plant && plant.plant_name) ?? '';
      //   plant_part_names = (plantParts && plantParts.plants_part_name) ?? '';
      //   plant_images = (plant && plant.plantImages) ?? [];
      //   plant_form = (plantForms && plantForms.name) ?? '';
      //   ph_value =
      //     (plantPhysicochemicalProperties &&
      //       plantPhysicochemicalProperties.ph_maximum_concentration) ??
      //     '';
      //   flavour =
      //     (plantOrganolepticSensoryProperties &&
      //       plantOrganolepticSensoryProperties.taste_purge_trap) ??
      //     '';
      //     emulsionCapacityValue = (plantPhysicochemicalProperties && plantPhysicochemicalProperties.emulsion_ability) ?? "";
      //     emulsionStabilityValue = (plantPhysicochemicalProperties && plantPhysicochemicalProperties.emulsion_stability) ?? "";
      //     freezingPointValue = (plantPhysicochemicalProperties && plantPhysicochemicalProperties.melting_freezing_point) ?? "";
      //     zetaPotentialValue = (plantPhysicochemicalProperties && plantPhysicochemicalProperties.zeta_potential) ?? "";
      //     whcValue = (plantPhysicochemicalProperties && plantPhysicochemicalProperties.water_holding_capacity) ?? "";
      //     ohcValue = (plantPhysicochemicalProperties && plantPhysicochemicalProperties.oil_holding_capacity) ?? "";
      //     antioxidantActivityValue = (plantPhysicochemicalProperties && plantPhysicochemicalProperties.antioxidant_acitivity) ?? "";
      //     // titrableAcidityValue = (plantPhysicochemicalProperties && plantPhysicochemicalProperties.oil_holding_capacity) ?? "";
      //     relativeSweetnessValue = (plantPhysicochemicalProperties && plantPhysicochemicalProperties.relative_sweetness) ?? "";
      //     glycemixIndexValue = (plantPhysicochemicalProperties && plantPhysicochemicalProperties.glycemic_index) ?? "";
      //     hlb_score = (plantPhysicochemicalProperties && plantPhysicochemicalProperties.hlb) ?? "";
      // }
      if (search.length > 0) {
        if (plant_name.length > 0) {
          push = plant_name.toLowerCase().indexOf(search.toLowerCase()) >= 0;
        } else {
          push = false;
        }
        if (!push) return;
      }

      if (functionalityOptions && functionalityOptions.length > 0) {
        if (functionalityOptions?.filter((ele:any)=>ele?.value.toLowerCase() == functionalityName.toLowerCase()).length == 0) {
          return;
        }
      }

      if (smellOptions && smellOptions.length > 0) {
        if (!smellOptions.includes(smellValue)) {
          return;
        }
      }
      if (viscosityOptions && viscosityOptions.length > 0) {
        if (!viscosityOptions.includes(viscosityValue)) {
          return;
        }
      }

      if (flavourOptions && flavourOptions.length > 0) {
        if (!flavourOptions.includes(flavour)) {
          return;
        }
      }

      if (phOptions && phOptions.length > 0) {
        if (!phOptions.includes(ph_value)) {
          return;
        }
      }

      if (hlbOptions && hlbOptions.length > 0) {
        if (!hlbOptions.includes(hlb_score)) {
          return;
        }
      }

      if (emulsionCapacityOptions && emulsionCapacityOptions.length > 0) {
        if (!emulsionCapacityOptions.includes(emulsionCapacityValue)) {
          return;
        }
      }

      if (emulsionStabilityOptions && emulsionStabilityOptions.length > 0) {
        if (!emulsionStabilityOptions.includes(emulsionStabilityValue)) {
          return;
        }
      }

      if (freezingPointOptions && freezingPointOptions.length > 0) {
        if (!freezingPointOptions.includes(freezingPointValue)) {
          return;
        }
      }

      if (zetaPotentialOptions && zetaPotentialOptions.length > 0) {
        if (!zetaPotentialOptions.includes(zetaPotentialValue)) {
          return;
        }
      }

      if (whcOptions && whcOptions.length > 0) {
        if (!whcOptions.includes(whcValue)) {
          return;
        }
      }

      if (ohcOptions && ohcOptions.length > 0) {
        if (!ohcOptions.includes(ohcValue)) {
          return;
        }
      }

      if (antioxidantActivityOptions && antioxidantActivityOptions.length > 0) {
        if (!antioxidantActivityOptions.includes(antioxidantActivityValue)) {
          return;
        }
      }

      if (relativeSweetnessOptions && relativeSweetnessOptions.length > 0) {
        if (!relativeSweetnessOptions.includes(relativeSweetnessValue)) {
          return;
        }
      }

      if (glycemixIndexOptions && glycemixIndexOptions.length > 0) {
        if (!glycemixIndexOptions.includes(glycemixIndexValue)) {
          return;
        }
      }

      if (titrableAcidityOptions && titrableAcidityOptions.length > 0) {
        if (!titrableAcidityOptions.includes(titrable_acidity)) {
          return;
        }
      }

      if (chelatingAcidityOptions && chelatingAcidityOptions.length > 0) {
        if (!chelatingAcidityOptions.includes(chelating_activity)) {
          return;
        }
      }
      const recordData: ReplacementRecordInterface = {
        additives_plant_replacement_id,
        plant_extraction_id: plant_extraction_id,
        plant_id,
        viscosity: viscosityValue,
        smell: smellValue,
        plant_name,
        ph_value,
        plant_part_names,
        plant_form,
        nutritional_score,
        match_score,
        hlb_score,
        emulsionCapacityValue,
        emulsionStabilityValue,
        freezingPointValue,
        zetaPotentialValue,
        whcValue,
        ohcValue,
        antioxidantActivityValue,
        titrableAcidityValue,
        relativeSweetnessValue,
        glycemixIndexValue,
        shelf_life_score,
        titrable_acidity,
        chelating_activity,
        sustainability_score,
        functionalities: functionalityName,
        additive_names,
        plant_images,
        flavour,
        productAdditiveReplacementData: productAdditiveReplacementData,
      };

      data.push(recordData);
    });

  return data;
}

export function FilterReplacementDetailData(
  records: PlantReplacementDetailInterface
): SelectedReplacementDetailInterface {
  let data: SelectedReplacementDetailInterface = {
    functionalities: null,
    plant: null,
    plantParts: null,
    plantForms: null,
    plantNutrionalProperties: null,
    plantPhysicochemicalProperties: null,
    plantOrganolepticSensoryProperties: null,
  };

  if (records) {
    const { plantExtractions, plantFunctionality } = records;
    if (plantFunctionality) {
      data = { ...data, functionalities: plantFunctionality };
    }
    if (plantExtractions) {
      data = {
        ...data,
        plant: plantExtractions.plant,
        plantParts: plantExtractions.plantParts,
        plantForms: plantExtractions.plantForms,
        plantNutrionalProperties: plantExtractions.plantNutrionalProperties,
        plantPhysicochemicalProperties:
          plantExtractions.plantPhysicochemicalProperties,
        plantOrganolepticSensoryProperties:
          plantExtractions.plantOrganolepticSensoryProperties,
      };
    }
  }
  return data;
}
