import _ from "lodash";
import React from "react";
import {PlantImageInterface} from "../slices";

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
}

export const ReplacementOptions = (replacementData: any) => {

    let functionalityOptions: string[] = [],
        smellOptions: string[] = [],
        flavourOptions: string[] = [],
        viscosityOptions: SelectOption[] = [{label: "Select Viscosity", value : ""}],
        viscosities: string[] = [];

    if (replacementData) {
        _.map(replacementData, (replacement) => {
            const { plantsFunctionalities, plantExtractions } = replacement;
            if(plantExtractions){
                const {
                    plantOrganolepticSensoryProperties,
                    plantPhysicochemicalProperties
                } = plantExtractions;

                if(plantOrganolepticSensoryProperties){
                    const { smell } = plantOrganolepticSensoryProperties;
                    if (!smellOptions.includes(smell)) {
                        smellOptions.push(smell);
                    }
                }

                if(plantPhysicochemicalProperties){
                    const { viscosity } = plantPhysicochemicalProperties;
                    if (!viscosities.includes(viscosity)) {
                        viscosities.push(viscosity);
                    }
                }
            }
            plantsFunctionalities && plantsFunctionalities.map(({Functionalities}: any) => {
                Functionalities && _.map(Functionalities, ({plant_functionality}, key) => {
                    if (!functionalityOptions.includes(plant_functionality)) {
                        functionalityOptions.push(plant_functionality);
                    }
                });
            })
        })
    }

    if(viscosities){
        viscosityOptions = [...viscosityOptions,...(_.map(viscosities, (viscosity, key) => ({label: viscosity, value: viscosity})))];
    }

    return({
        smellOptions: smellOptions, viscosityOptions: viscosityOptions,
        functionalityOptions: functionalityOptions, flavourOptions: flavourOptions
    });
}


export function GetFilteredReplacements(records: any, filters: any){
    const { search, functionalityOptions, viscosity, flavourOption, smellOptions } = filters;
    let data: ReplacementRecordInterface[] = [];

    records && _.map(records, (record) =>{
        let plantForm: string = "",
            smellValue: string = "",
            viscosityValue: string= "",
            functionalityNames: string[] = [],
            push = true;
        const { plantsFunctionalities, plantExtractions } = record;
        if(plantExtractions){
            const { plantOrganolepticSensoryProperties, plantPhysicochemicalProperties } = plantExtractions;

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
        }

        plantsFunctionalities && plantsFunctionalities.map((data: any) => {
            const { Functionalities } = data;
            _.map(Functionalities, ({plant_functionality}, key) => {
                if (!functionalityNames.includes(plant_functionality)) {
                    functionalityNames.push(plant_functionality);
                }
            });
        })


        let plant_id: number = 0, plant_name: string = "", plant_part_names: string = "",
            plant_form: string = "", ph_value: string = "",
            nutritional_score: string = "", match_score: string = "", hlb_score: string = "",
            shelf_life_score: string = "", sustainability_score: string = "",
            tag_values: string[] = ["Benzaldehyde Propylene Glycol", "AcetalAcetic And Fatty Acid Esters Of Glycerol", "Acetylated Oxidized Starch"],
            plant_images: PlantImageInterface[] = [], flavour: string = "";
        if(plantExtractions) {
            const { plant_id: plantId, plant, plantParts, plantForms, plantPhysicochemicalProperties } = plantExtractions;
            plant_id = plantId;
            plant_name = (plant && plant.plant_name) ?? "";
            plant_part_names = (plantParts && plantParts.plants_part_name) ?? "";
            plant_images = (plant && plant.plantsImages) ?? [];
            plant_form = (plantForms && plantForms.name) ?? "";
            ph_value = (plantPhysicochemicalProperties && plantPhysicochemicalProperties.ph_maximum_concentration) ?? "";
        }

        if(plant_name.length > 0 && search.length > 0){
            push = (plant_name.toLowerCase()).indexOf((search.toLowerCase())) >= 0;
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
        if(viscosity && viscosity.length > 0){
            if(viscosity != viscosityValue){
                return;
            }
        }

        const recordData: ReplacementRecordInterface = {
            plant_id, viscosity: viscosityValue, smell: smellValue, plant_name, ph_value, plant_part_names,
            plant_form, nutritional_score, match_score, hlb_score, shelf_life_score, sustainability_score,
            functionalities: functionalityNames.join(","), tag_values, plant_images, flavour
        };

        data.push(recordData);
    });

    return(data);
}

function IntersectTwoArray(array1: any[], array2: any[]){
    return(array1.filter(value => array2.includes(value)));
}

function areEqual(array1: any[], array2: any[]) {
    if (array1.length === array2.length) {
        return array1.every(element => {
            if (array2.includes(element)) {
                return true;
            }

            return false;
        });
    }

    return false;
}
