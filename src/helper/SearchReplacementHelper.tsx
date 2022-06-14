import _ from "lodash";

type SelectOption = {
    label: string;
    value: string | number;
}


export const ReplacementOptions = (replacementData: any) => {

    let functionalityOptions: string[] = [],
        smellOptions: string[] = [],
        flavourOptions: string[] = [],
        viscosityOptions: SelectOption[] = [],
        viscosities: string[] = [];
    if (replacementData) {
        _.map(replacementData, (replacement, key) => {
            const {plant: {plant_name, plantsFunctionalities}} = replacement;
            plantsFunctionalities && plantsFunctionalities.map((data: any) => {
                const {
                    Functionalities,
                    plantsOrganolepticSensoryProperties: {smell},
                    plantsPhysicochemicalProperties: {viscosity}
                } = data;

                _.map(Functionalities, ({plant_functionality}, key) => {
                    if (!functionalityOptions.includes(plant_functionality)) {
                        functionalityOptions.push(plant_functionality);
                    }
                });

                if (!smellOptions.includes(smell)) {
                    smellOptions.push(smell);
                }
                if (!viscosities.includes(viscosity)) {
                    viscosities.push(viscosity);
                }
            })
        })
    }

    if(viscosities){
        viscosityOptions = _.map(viscosities, (viscosity, key) => ({label: viscosity, value: viscosity}))
    }

    return({
        smellOptions: smellOptions, viscosityOptions: viscosityOptions,
        functionalityOptions: functionalityOptions, flavourOptions: flavourOptions
    });
}


export function GetFilteredReplacements(records: any, filters: any){
    const { search, functionalityOptions, viscosity, flavourOption, smellOptions } = filters;
    let data: any[] = [];
    records && _.map(records, (record) =>{
        let plantPartNames: string[] = [],
            smellValue: string = "",
            viscosityValue: string= "",
            functionalityNames: string[] = [], push = true;
        const { plant: { plant_id, plant_name, plantsFunctionalities }}  = record;
        plantsFunctionalities && plantsFunctionalities.map((data: any) => {
            const {
                Functionalities,
                plantsParts,
                plantsOrganolepticSensoryProperties: {smell},
                plantsPhysicochemicalProperties: {viscosity}
            } = data;

            _.map(Functionalities, ({plant_functionality}, key) => {
                if (!functionalityNames.includes(plant_functionality)) {
                    functionalityNames.push(plant_functionality);
                }
            });

            _.map(plantsParts, ({plants_part_name}, key) => {
                if (!plantPartNames.includes(plants_part_name)) {
                    plantPartNames.push(plants_part_name);
                }
            });
            if(smell){
                smellValue = smell;
            }
            if(viscosity){
                viscosityValue = viscosity;
            }
        })


        const recordData = {
            plant_id: plant_id,
            viscosity: viscosityValue,
            smell: smellValue,
            plant_name: plant_name,
            plant_part_names: plantPartNames.join(","),
            functionalities: functionalityNames.join(",")
        };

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
        // if(flavour && flavour.length > 0){
        //     let newArray = IntersectTwoArray(flavour, flavour);
        //     if(newArray.length < functionalities.length){
        //         return;
        //     }
        // }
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
