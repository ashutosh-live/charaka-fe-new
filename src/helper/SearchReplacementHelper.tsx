import _ from "lodash";
import React from "react";
import {PlantImageInterface, ProductAdditiveReplacementInterface} from "../slices";

type SelectOption = {
    label: string;
    value: string | number;
}

export interface ReplacementRecordInterface {
    plant_id: number;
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
    tag_values: string[];
    plant_images: PlantImageInterface[];
    plant_extraction_id: number;
    productAdditiveReplacementData: ProductAdditiveReplacementInterface | null;
}

export const ReplacementOptions = (replacementData: any) => {

    let functionalityOptions: string[] = [],
        smellOptions: string[] = [],
        flavourOptions: string[] = [],
        phOptions: string[] = [],
        viscosityOptions: string[] = [];


    if (replacementData) {
        _.map(replacementData, (replacement) => {
            const { plantsFunctionalities, plantExtractions } = replacement;
            if(plantExtractions){
                const {
                    plantOrganolepticSensoryProperties,
                    plantPhysicochemicalProperties
                } = plantExtractions;

                if(plantOrganolepticSensoryProperties){
                    const { smell, taste_purge_trap } = plantOrganolepticSensoryProperties;
                    if (smell && !smellOptions.includes(smell)) {
                        smellOptions.push(smell);
                    }

                    if(taste_purge_trap && !flavourOptions.includes(taste_purge_trap)){
                        flavourOptions.push(taste_purge_trap);
                    }
                }

                if(plantPhysicochemicalProperties){
                    const { viscosity, ph_maximum_concentration } = plantPhysicochemicalProperties;
                    if (viscosity && !viscosityOptions.includes(viscosity)) {
                        viscosityOptions.push(viscosity);
                    }
                    if(ph_maximum_concentration && !phOptions.includes(ph_maximum_concentration)){
                        phOptions.push(ph_maximum_concentration);
                    }
                }
            }
            plantsFunctionalities && plantsFunctionalities.map(({Functionalities}: any) => {
                Functionalities && _.map(Functionalities, ({plant_functionality}, key) => {
                    if (plant_functionality && !functionalityOptions.includes(plant_functionality)) {
                        functionalityOptions.push(plant_functionality);
                    }
                });
            })
        })
    }

    return({
        smellOptions: smellOptions, viscosityOptions: viscosityOptions,
        functionalityOptions: functionalityOptions, flavourOptions: flavourOptions,
        phOptions: phOptions
    });
}


export function GetFilteredReplacements(records: any, filters: any){
    const { search, functionalityOptions, viscosityOptions, flavourOption, smellOptions, phOptions } = filters;
    let data: ReplacementRecordInterface[] = [];

    records && _.map(records, (record) =>{
        let plantForm: string = "",
            smellValue: string = "",
            viscosityValue: string= "",
            functionalityNames: string[] = [],
            push = true,
            plant_extraction_id: number = 0,
            productAdditiveReplacementData: ProductAdditiveReplacementInterface | null = null,
            plant_id: number = 0, plant_name: string = "", plant_part_names: string = "",
            plant_form: string = "", ph_value: string = "",
            nutritional_score: string = "", match_score: string = "", hlb_score: string = "",
            shelf_life_score: string = "", sustainability_score: string = "",
            tag_values: string[] = ["Benzaldehyde Propylene Glycol", "AcetalAcetic And Fatty Acid Esters Of Glycerol", "Acetylated Oxidized Starch"],
            plant_images: PlantImageInterface[] = [], flavour: string = "";

        const { plantsFunctionalities, plantExtractions } = record;

        plantsFunctionalities && plantsFunctionalities.map((data: any) => {
            const { Functionalities } = data;
            _.map(Functionalities, ({plant_functionality}, key) => {
                if (!functionalityNames.includes(plant_functionality)) {
                    functionalityNames.push(plant_functionality);
                }
            });
        })

        if(plantExtractions){
            const {
                id, plant_id: plantId, plant, plantParts, plantForms, plantOrganolepticSensoryProperties,
                plantPhysicochemicalProperties, productAdditiveReplacements
            } = plantExtractions;
            plant_extraction_id = id;
            if(plantOrganolepticSensoryProperties){
                const { smell } = plantOrganolepticSensoryProperties;
                if(smell){
                    smellValue = smell;
                }
            }

            if(plantPhysicochemicalProperties){
                const { viscosity } = plantPhysicochemicalProperties;
                if(viscosity){
                    viscosityValue = viscosity;
                }
            }

            if(productAdditiveReplacements && productAdditiveReplacements.length){
                 productAdditiveReplacements.map((p)=>{
                     productAdditiveReplacementData = p;
                 });
            }
            plant_id = plantId;
            plant_name = (plant && plant.plant_name) ?? "";
            plant_part_names = (plantParts && plantParts.plants_part_name) ?? "";
            plant_images = (plant && plant.plantsImages) ?? [];
            plant_form = (plantForms && plantForms.name) ?? "";
            ph_value = (plantPhysicochemicalProperties && plantPhysicochemicalProperties.ph_maximum_concentration) ?? "";
            flavour = (plantOrganolepticSensoryProperties && plantOrganolepticSensoryProperties.taste_purge_trap) ?? "";
        }

        if(search.length > 0){
            if(plant_name.length > 0){
                push = (plant_name.toLowerCase()).indexOf((search.toLowerCase())) >= 0;
            } else {
                push = false;
            }
            if(!push) return;
        }

        if(functionalityOptions && functionalityOptions.length > 0){
            let newArray = IntersectTwoArray(functionalityNames, functionalityOptions);
            if(newArray.length < functionalityOptions.length){
                return;
            }
        }

        if(smellOptions && smellOptions.length > 0){
            if(!smellOptions.includes(smellValue)){
                return;
            }
        }
        if(viscosityOptions && viscosityOptions.length > 0){
            if(!viscosityOptions.includes(viscosityValue)){
                return;
            }
        }

        if(flavourOption && flavourOption.length > 0){
            if(!flavourOption.includes(flavour)){
                return;
            }
        }

        if(phOptions && phOptions.length > 0){
            if(!phOptions.includes(ph_value)){
                return;
            }
        }

        const recordData: ReplacementRecordInterface = {
            plant_extraction_id: plant_extraction_id,
            plant_id, viscosity: viscosityValue, smell: smellValue, plant_name, ph_value, plant_part_names,
            plant_form, nutritional_score, match_score, hlb_score, shelf_life_score, sustainability_score,
            functionalities: functionalityNames.join(","), tag_values, plant_images, flavour,
            productAdditiveReplacementData: productAdditiveReplacementData,
        };

        data.push(recordData);
    });

    return(data);
}

function IntersectTwoArray(array1: any[], array2: any[]){
    return(array1.filter(value => array2.includes(value)));
}
