import _ from 'lodash';
import * as Images from '../assets/images';
import { Tooltip } from '@mui/material';
import { functionalityRangeParams } from './Common';
import { PlantFunctionalityInterface, PlantImage, SearchedPlantPreparationInterface,SearchedAdditiveInterface,SearchedSingleAdditiveInterface } from '../slices';

export interface PlantPreparationRecordInterface {
    plant_extraction_id: number;
    plant_id: number;
    viscosity: string;
    plant_name: string;
    ph_value: string;
    plant_part_names: string;
    plant_form: string;
    hlb_score: string;
    emulsionCapacityValue: string;
    emulsionStabilityValue: string;
    freezingPointValue: string;
    zetaPotentialValue: string;
    whcValue: string;
    ohcValue: string;
    antioxidantActivityValue: string;
    relativeSweetnessValue: string;
    glycemixIndexValue: string;
    plant_images: PlantImage[];
    titrable_acidity: string;
    chelating_activity: string;
    plant_functionalities: PlantFunctionalityInterface[];
}

export interface AdditiveRecordInterface {
    additive_id: number;
    additive_name: string;
    enumber: string;
    additive_functionality: string;
}

interface CommonViewInterface {
    title: string;
    params: string;
    value: number | string;
    functionality: string;
    functionalities: string[];
}

export const CommonView = (props: CommonViewInterface) => {
    const { title, params, value, functionality, functionalities } = props;
    const checkUpOrDownValue = checkIncOrDecValue(params, value, functionality);
    if (checkAvailable(value) !== "N/A" && functionalities.includes(functionality)) {
        return (
            <li>
                <span className='addTables1'>
                    {title}
                </span>
                <span className='addTables1'>
                    {checkAvailable(value)}
                    <TooltipData functionality={functionality} params={params} value={value} />
                    {
                        checkUpOrDownValue && checkUpOrDownValue
                    }
                </span>
            </li>
        )
    }
    return null;
}

interface TooltipDataInterface {
    params: string;
    value: number | string;
    functionality: string;
}

const TooltipData = (props: TooltipDataInterface) => {
    const { params, value, functionality } = props;
    const range = checkRange(params, value, functionality);
    if (range) {
        return (
            <Tooltip title={range}>
                <i className="ms-2 fa-solid fa-circle-info align-items-center" />
            </Tooltip>
        )
    }
    return null;
}

export function checkAvailable(value: any) {
    if (typeof (value) === "number") {
        return value && value.toString().length > 0 ? value : 'N/A';
    } else {
        return value && value.length > 0 ? value : 'N/A';
    }
}

function checkRange(param: string, value: any, functionality: string) {
    let data = null;
    const { viscosity, ph, freezingPoint, hlb, zetaPotential, whc, ohc, emulsionCapacity, emulsionStability, antioxidantActivity, relativeSweetness, glycemixIndex } = functionalityRangeParams;
    switch (param) {
        case "viscosity": {
            data ||= (functionality === "Thickener" && check_in_range(param, value, viscosity.thickener));
            data ||= (functionality === "Bulking agent" && check_in_range(param, value, viscosity.bulkingAgent));
            break;
        }
        case "pH": {
            data ||= ["Emulsifier", "Stabilizer", "Stabiliser", "Antioxidant", "Sweetener"].includes(functionality) && check_in_range(param, value, ph.Emulsi_Stab_Anti_Sweet)
            data ||= functionality === "Acidity regulator" && check_in_range(param, value, ph.Acidity_Regulator)
            break;
        }
        case "freezingPoint": {
            data ||= ["Emulsifier", "Stabilizer", "Stabiliser", "Antioxidant", "Acidity regulator", "Thickener", "Bulking agent", "Sweetener"].includes(functionality) && check_in_range(param, value, freezingPoint.Emulsi_Stab_Anti__Acid_Thickener_Bulk)
            break;
        }
        case "hlb": {
            data ||= functionality === "Emulsifier" && check_in_range(param, value, hlb.Emul)
            break;
        }
        case "zetaPotential": {
            data ||= functionality === "Emulsifier" && check_in_range(param, value, zetaPotential.Emul)
            break;
        }
        case "whc": {
            data ||= ["Stabilizer", "Stabiliser", "Thickener"].includes(functionality) && check_in_range(param, value, whc.Stab_Thic)
            data ||= functionality === "Bulking agent" && check_in_range(param, value, whc.Bulk_agent)
            break;
        }
        case "ohc": {
            data ||= functionality === "Thickener" && check_in_range(param, value, ohc.Thickener)
            break;
        }
        case "emulsionCapacity": {
            data ||= functionality === "Emulsifier" && check_in_range(param, value, emulsionCapacity.Emulsifier)
            break;
        }
        case "emulsionStability": {
            data ||= ["Emulsifier", "Stabilizer", "Stabiliser"].includes(functionality) && check_in_range(param, value, emulsionStability.Emul_Stab)
            break;
        }
        case "antioxidantActivity": {
            data ||= ["Antioxidant"].includes(functionality) && check_in_range(param, value, antioxidantActivity.Antioxidant)
            break;
        }
        case "relativeSweetness": {
            data ||= ["Sweetener"].includes(functionality) && check_in_range(param, value, relativeSweetness.Sweetener)
            break;
        }
        case "glycemixIndex": {
            data ||= ["Sweetener"].includes(functionality) && check_in_range(param, value, glycemixIndex.Sweetener)
            break;
        }
        default: {
            data = "";
        }
    }
    return (data);
}

function checkIncOrDecValue(param: string, value: any, functionality: string) {
    let data = null;
    const { viscosity, ph, freezingPoint, hlb, zetaPotential, whc, ohc, emulsionCapacity, emulsionStability, antioxidantActivity, relativeSweetness, glycemixIndex } = functionalityRangeParams;
    switch (param) {
        case "viscosity": {
            data ||= (functionality === "Thickener" && checkUpOrDownValue(value, viscosity.thickener));
            data ||= (functionality === "Bulking agent" && checkUpOrDownValue(value, viscosity.bulkingAgent));
            break;
        }
        case "pH": {
            data ||= ["Emulsifier", "Stabilizer", "Stabiliser", "Antioxidant", "Sweetener"].includes(functionality) && checkUpOrDownValue(value, ph.Emulsi_Stab_Anti_Sweet)
            data ||= functionality === "Acidity regulator" && checkUpOrDownValue(value, ph.Acidity_Regulator)
            break;
        }
        case "freezingPoint": {
            data ||= ["Emulsifier", "Stabilizer", "Stabiliser", "Antioxidant", "Acidity regulator", "Thickener", "Bulking agent", "Sweetener"].includes(functionality) && checkUpOrDownValue(value, freezingPoint.Emulsi_Stab_Anti__Acid_Thickener_Bulk)
            break;
        }
        case "hlb": {
            data ||= functionality === "Emulsifier" && checkUpOrDownValue(value, hlb.Emul)
            break;
        }
        case "zetaPotential": {
            data ||= functionality === "Emulsifier" && checkUpOrDownValue(value, zetaPotential.Emul)
            break;
        }
        case "whc": {
            data ||= ["Stabilizer", "Stabiliser", "Thickener"].includes(functionality) && checkUpOrDownValue(value, whc.Stab_Thic)
            data ||= functionality === "Bulking agent" && checkUpOrDownValue(value, whc.Bulk_agent)
            break;
        }
        case "ohc": {
            data ||= functionality === "Thickener" && checkUpOrDownValue(value, ohc.Thickener)
            break;
        }
        case "emulsionCapacity": {
            data ||= functionality === "Emulsifier" && checkUpOrDownValue(value, emulsionCapacity.Emulsifier)
            break;
        }
        case "emulsionStability": {
            data ||= ["Emulsifier", "Stabilizer", "Stabiliser"].includes(functionality) && checkUpOrDownValue(value, emulsionStability.Emul_Stab)
            break;
        }
        case "antioxidantActivity": {
            data ||= ["Antioxidant"].includes(functionality) && checkUpOrDownValue(value, antioxidantActivity.Antioxidant)
            break;
        }
        case "relativeSweetness": {
            data ||= ["Sweetener"].includes(functionality) && checkUpOrDownValue(value, relativeSweetness.Sweetener)
            break;
        }
        case "glycemixIndex": {
            data ||= ["Sweetener"].includes(functionality) && checkUpOrDownValue(value, glycemixIndex.Sweetener)
            break;
        }
        default: {
            data = "";
        }
    }
    return (data);
}

function parseFloatNumber(value: any) {
    if (["string", "number"].includes(typeof (value))) {
        const numberValue = parseFloat(value);
        if (!(isNaN(numberValue) || numberValue.toString() != value.toString())) {
            return (numberValue);
        }
    }
    return NaN;
}

function check_in_range(key: string, value: number, range: number[]) {
    const startRange = range[0] < 0 ? range[0] + 1 : range[0];
    const endRange = range[1] < 0 ? range[1] : range[1] + 0.01;
    if (!(_.inRange(parseFloatNumber(value), startRange, endRange))) {
        return `${key} should be between (${range[0]}) - (${range[1]})`
    }
    return null;
}

function checkUpOrDownValue(value: number, range: number[]) {
    const startRange = range[0] < 0 ? range[0] + 1 : range[0];
    const endRange = range[1] < 0 ? range[1] : range[1] + 0.01;

    if (_.lt(value, startRange)) {
        return (<span>
            <img className="ms-2 mb-1" height={15} src={Images.ChevronDown} alt="" />
        </span>)
    } else if (_.gt(value, endRange)) {
        return (<span>
            <img className="ms-2 mb-1" height={15} src={Images.ChevronUp} alt="" />
        </span>)
    }
    return null;
}

export function GetFilteredPlantPreparations(
    records: SearchedPlantPreparationInterface[],
    filters: any
) {
    const {
        search,
    } = filters;
    let data: PlantPreparationRecordInterface[] = [];
    records &&
        _.map(records, (record: SearchedPlantPreparationInterface) => {
            let
                push = true,
                plant_extraction_id: number = record.id,
                plant_id: number = 0,
                plant_name: string = '',
                plant_part_names: string = '',
                plant_form: string = '',
                plant_images: PlantImage[] = [],
                plant_functionalities: PlantFunctionalityInterface[] = [],
                hlb_score: string = '',
                emulsionCapacityValue: string = '',
                emulsionStabilityValue: string = '',
                whcValue: string = '',
                ohcValue: string = '',
                antioxidantActivityValue: string = '',
                relativeSweetnessValue: string = '',
                glycemixIndexValue: string = '',
                freezingPointValue: string = '',
                zetaPotentialValue: string = '',
                ph_value: string = '',
                titrable_acidity: string = '',
                chelating_activity: string = '',
                viscosityValue: string = '';

            const { plant, plantPhysicochemicalProperties, plantParts, plantForms, } = record;
            if ((plant)) {
                plant_id = plant.id;
                plant_name = (plant && plant.name) ?? '';
                plant_images = (plant && plant.plantImages) ?? [];
                plant_functionalities = (plant && plant.plantsFunctionalities1) ?? [];
            }
            if ((plantForms)) {
                plant_form = plantForms.name;
            }
            if ((plantParts)) {
                plant_part_names = plantParts.name;
            }
            if ((plantPhysicochemicalProperties)) {
                viscosityValue = (plantPhysicochemicalProperties &&
                    plantPhysicochemicalProperties.viscosity) ??
                    '';
                ph_value =
                    (plantPhysicochemicalProperties &&
                        plantPhysicochemicalProperties.ph_maximum_concentration) ??
                    '';
                emulsionCapacityValue = (plantPhysicochemicalProperties && plantPhysicochemicalProperties.emulsion_ability) ?? "";
                emulsionStabilityValue = (plantPhysicochemicalProperties && plantPhysicochemicalProperties.emulsion_stability) ?? "";
                freezingPointValue = (plantPhysicochemicalProperties && plantPhysicochemicalProperties.melting_freezing_point) ?? "";
                zetaPotentialValue = (plantPhysicochemicalProperties && plantPhysicochemicalProperties.zeta_potential) ?? "";
                whcValue = (plantPhysicochemicalProperties && plantPhysicochemicalProperties.water_holding_capacity) ?? "";
                ohcValue = (plantPhysicochemicalProperties && plantPhysicochemicalProperties.oil_holding_capacity) ?? "";
                antioxidantActivityValue = (plantPhysicochemicalProperties && plantPhysicochemicalProperties.antioxidant_acitivity) ?? "";
                relativeSweetnessValue = (plantPhysicochemicalProperties && plantPhysicochemicalProperties.relative_sweetness) ?? "";
                glycemixIndexValue = (plantPhysicochemicalProperties && plantPhysicochemicalProperties.glycemic_index) ?? "";
                hlb_score = (plantPhysicochemicalProperties && plantPhysicochemicalProperties.hlb) ?? "";
                titrable_acidity = (plantPhysicochemicalProperties && plantPhysicochemicalProperties.titrable_acidity) ?? "";
                chelating_activity = (plantPhysicochemicalProperties && plantPhysicochemicalProperties.chelating_activity) ?? "";
            };

            if (search.length > 0  ) {
                if (plant_name.length > 0) {
                  push =  plant_name.toLowerCase().indexOf(search.toLowerCase()) >= 0;
                }else {
                  push = false;
                }
                if (!push) return;
              }

            const recordData: PlantPreparationRecordInterface = {
                plant_extraction_id,
                plant_id,
                plant_name,
                plant_part_names,
                plant_form,
                plant_images,
                plant_functionalities,
                hlb_score,
                emulsionCapacityValue,
                emulsionStabilityValue,
                whcValue,
                ohcValue,
                antioxidantActivityValue,
                relativeSweetnessValue,
                glycemixIndexValue,
                freezingPointValue,
                zetaPotentialValue,
                ph_value,
                titrable_acidity,
                chelating_activity,
                viscosity: viscosityValue,
            };
            data.push(recordData);
        })
    return data;
}

export function GetFilteredAdditives(
    records: SearchedAdditiveInterface[],
    filters: any
) {
    const {
        search,
    } = filters;
    let tempData: AdditiveRecordInterface[] = [];
    records &&
        _.map(records, (record: SearchedAdditiveInterface) => {
            let
                push = true,
                additive_id: number = record.id,
                additive_name: string = '',
                enumber: string = '',
                additive_functionality: string = '';

            const { id, data } = record;
            if ((id)) {
                additive_id = id;
                additive_name = (data && data.additiveName.label) ?? '';
                enumber = (data && data.enumber.label) ?? '';
                additive_functionality = (data && data.function.label) ?? '';
            }

            const recordData: AdditiveRecordInterface = {
                additive_id,
                additive_name,
                enumber,
                additive_functionality,
            };
            tempData.push(recordData);
        })

        return tempData;
}