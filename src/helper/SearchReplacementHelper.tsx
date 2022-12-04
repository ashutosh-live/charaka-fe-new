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
  shelf_life_score: string;
  sustainability_score: string;
  flavour: string;
  additive_names: string[];
  plant_images: PlantImageInterface[];
  plant_extraction_id: number;
  productAdditiveReplacementData: ProductAdditiveReplacementInterface | null;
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

export const ReplacementOptions = (
  replacementData: PlantReplacementInterface[]
) => {
  let functionalityOptions: string[] = [],
    smellOptions: string[] = [],
    flavourOptions: string[] = [],
    phOptions: string[] = [],
    viscosityOptions: string[] = [];

  if (replacementData) {
    _.map(replacementData, (replacement: PlantReplacementInterface) => {
      const { plantFunctionality, plantExtractions } = replacement;
      if (plantExtractions) {
        const {
          plantOrganolepticSensoryProperties,
          plantPhysicochemicalProperties,
        } = plantExtractions;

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
          const { viscosity, ph_maximum_concentration } =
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
        }
      }
      if (
        plantFunctionality &&
        plantFunctionality.functionality &&
        plantFunctionality.functionality.functionality_name
      ) {
        let name = plantFunctionality.functionality.functionality_name;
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
  };
};

export const SuggestedReplacementOptions = (replacementData: any) => {

  let functionalityOptions: string[] = [],
    smellOptions: string[] = [],
    flavourOptions: string[] = [],
    phOptions: string[] = [],
    viscosityOptions: string[] = [];

  if (replacementData) {
    _.map(replacementData, (replacement: PlantReplacementInterface) => {
      const { plantFunctionality, plantExtractions } = replacement;
      if (plantExtractions) {
        const {
          plantOrganolepticSensoryProperties,
          plantPhysicochemicalProperties,
        } = plantExtractions;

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
          const { viscosity, ph_maximum_concentration } =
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
        }
      }
      if (
        plantFunctionality &&
        plantFunctionality.functionality &&
        plantFunctionality.functionality.functionality_name
      ) {
        let name = plantFunctionality.functionality.functionality_name;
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
  };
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
  } = filters;
  let data: ReplacementRecordInterface[] = [];

  records &&
    _.map(records, (record: PlantReplacementInterface) => {
      let additives_plant_replacement_id: number = record.id,
        smellValue: string = '',
        viscosityValue: string = '',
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
        plant_images: PlantImageInterface[] = [],
        flavour: string = '';

      const { plantFunctionality, plantExtractions, productAdditive } = record;

      if (
        plantFunctionality &&
        plantFunctionality.functionality &&
        plantFunctionality.functionality.functionality_name
      ) {
        functionalityName = plantFunctionality.functionality.functionality_name;
      }

      if (productAdditive && productAdditive.additive_name) {
        additive_names = [productAdditive.additive_name];
      }

      if (plantExtractions) {
        const {
          id,
          plant_id: plantId,
          plant,
          plantParts,
          plantForms,
          plantOrganolepticSensoryProperties,
          plantPhysicochemicalProperties,
        } = plantExtractions;
        plant_extraction_id = id;
        if (plantOrganolepticSensoryProperties) {
          const { smell } = plantOrganolepticSensoryProperties;
          if (smell) {
            smellValue = smell;
          }
        }

        if (plantPhysicochemicalProperties) {
          const { viscosity } = plantPhysicochemicalProperties;
          if (viscosity) {
            viscosityValue = viscosity;
          }
        }

        plant_id = plantId;
        plant_name = (plant && plant.plant_name) ?? '';
        plant_part_names = (plantParts && plantParts.plants_part_name) ?? '';
        plant_images = (plant && plant.plantImages) ?? [];
        plant_form = (plantForms && plantForms.name) ?? '';
        ph_value =
          (plantPhysicochemicalProperties &&
            plantPhysicochemicalProperties.ph_maximum_concentration) ??
          '';
        flavour =
          (plantOrganolepticSensoryProperties &&
            plantOrganolepticSensoryProperties.taste_purge_trap) ??
          '';
      }

      if (search.length > 0) {
        if (plant_name.length > 0) {
          push = plant_name.toLowerCase().indexOf(search.toLowerCase()) >= 0;
        } else {
          push = false;
        }
        if (!push) return;
      }

      if (functionalityOptions && functionalityOptions.length > 0) {
        if (!functionalityOptions.includes(functionalityName)) {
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
        shelf_life_score,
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

export function GetSuggestedFilteredReplacementsData(records: PlantReplacementInterface[], filters: any){
  const {
    search,
    functionalityOptions,
    viscosityOptions,
    flavourOptions,
    smellOptions,
    phOptions,
  } = filters;
  let data: ReplacementRecordInterface[] = [];

  records &&
    _.map(records, (record: PlantReplacementInterface) => {
      let additives_plant_replacement_id: number = record.id,
        smellValue: string = '',
        viscosityValue: string = '',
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
        plant_images: PlantImageInterface[] = [],
        flavour: string = '';

      const { plantFunctionality, plantExtractions, productAdditive } = record;

      if (
        plantFunctionality &&
        plantFunctionality.functionality &&
        plantFunctionality.functionality.functionality_name
      ) {
        functionalityName = plantFunctionality.functionality.functionality_name;
      }

      if (productAdditive && productAdditive.additive_name) {
        additive_names = [productAdditive.additive_name];
      }

      if (plantExtractions) {
        const {
          id,
          plant_id: plantId,
          plant,
          plantParts,
          plantForms,
          plantOrganolepticSensoryProperties,
          plantPhysicochemicalProperties,
        } = plantExtractions;
        plant_extraction_id = id;
        if (plantOrganolepticSensoryProperties) {
          const { smell } = plantOrganolepticSensoryProperties;
          if (smell) {
            smellValue = smell;
          }
        }

        if (plantPhysicochemicalProperties) {
          const { viscosity } = plantPhysicochemicalProperties;
          if (viscosity) {
            viscosityValue = viscosity;
          }
        }

        plant_id = plantId;
        plant_name = (plant && plant.plant_name) ?? '';
        plant_part_names = (plantParts && plantParts.plants_part_name) ?? '';
        plant_images = (plant && plant.plantImages) ?? [];
        plant_form = (plantForms && plantForms.name) ?? '';
        ph_value =
          (plantPhysicochemicalProperties &&
            plantPhysicochemicalProperties.ph_maximum_concentration) ??
          '';
        flavour =
          (plantOrganolepticSensoryProperties &&
            plantOrganolepticSensoryProperties.taste_purge_trap) ??
          '';
      }

      if (search.length > 0) {
        if (plant_name.length > 0) {
          push = plant_name.toLowerCase().indexOf(search.toLowerCase()) >= 0;
        } else {
          push = false;
        }
        if (!push) return;
      }

      if (functionalityOptions && functionalityOptions.length > 0) {
        if (!functionalityOptions.includes(functionalityName)) {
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
        shelf_life_score,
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
