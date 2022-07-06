import React, {useEffect, useState} from "react";
import * as Images from "../../assets/images";
import Slider from "react-slick";
import {
    decryptNumber,
    FilterReplacementDetailData,
    NavigateWithToaster,
    S3PlantImage,
    SelectedReplacementDetailInterface
} from "../../helper";
import {
    GetPlantReplacementDetail,
    PlantFunctionalityInterface,
    PlantImageInterface,
    PlantNutrionalPropertyInterface,
    PlantOrganolepticSensoryPropertyInterface,
    PlantPhysicochemicalPropertyInterface,
    startAnimation,
    stopAnimation
} from "../../slices";
import { useNavigate, useParams } from "react-router-dom";
import { useAppDispatch, useAppSelector } from "../../hooks";
import _ from "lodash";

const sliderSetting = {
    dots: true,
    infinite: true,
    speed: 500,
    fade: true,
    cssEase: 'linear'
}

interface ReplacementDetailStateInterface {
    active_function: string;
    active_component: string;
}

export const ReplacementDetail = () => {

    const dispatch = useAppDispatch();
    const params = useParams();
    const navigate = useNavigate();
    const productId = decryptNumber(params.product_id);
    const plantReplacementId = decryptNumber(params.plant_replacement_id);
    const windowHistory = window.history;
    const [replacement, setReplacement] = useState<SelectedReplacementDetailInterface | null>(null);

    if (isNaN(productId)) {
        return (<NavigateWithToaster message={"product.invalidId"} type={'error'} to={'/'} replace={true}/>);
    }
    if (isNaN(plantReplacementId)) {
        return (<NavigateWithToaster message={"plantReplacementId.invalidId"} type={'error'} to={'/'} replace={true}/>);
    }

    const replacementData = useAppSelector((state) => state.searchReplacement.replacementDetail);

    useEffect(() => {
        async function GetData() {
            await dispatch(startAnimation());
            await dispatch(GetPlantReplacementDetail(productId, plantReplacementId, navigateBack));
            await dispatch(stopAnimation());
        }

        GetData();
    }, []);

    useEffect(() => {
        let data = null;
        if(replacementData){
            data = FilterReplacementDetailData(replacementData);
        }
        setReplacement(data);
    }, [replacementData]);

    const navigateBack = () => {
        if (windowHistory.state && windowHistory.state.idx > 0) {
            navigate(-1, {replace: true});
        } else {
            navigate(`/productDetail/${params.product_id}`, {replace: true});
        }
    }

    const [state, setState] = useState<ReplacementDetailStateInterface>({
        active_component: "Properties",
        active_function: "Functional Information"
    });

    const setFunctionComponent = (active_function: string, active_component: string) => {
        setState(prevState => ({...prevState, active_function, active_component}))
    }

    return (
        <>
            <section className="search-banner single-page searchBg">
                <div className="container">
                    <div className="d-flex mb-2 mt-1">
                        <a href="#" className="backBtn" onClick={()=> navigateBack()}><i className="fa-solid fa-angle-left me-2"/>
                            Back
                        </a>
                    </div>
                    <div className="searchHeading d-flex flex-wrap mb-2">
                        <div className="searchText black"><strong>Plant Details:</strong>
                            {` ${replacement?.plant?.plant_name ?? "N/A"}`}
                        </div>
                    </div>
                </div>
            </section>

            <section className="singlePage">
                <div className="container">
                    <div className="SearchBox">
                        <div className="searchIMg">
                            <Slider {...sliderSetting} className="slider single-for">
                                {
                                    replacement?.plant && replacement?.plant?.plantImages.length > 0 ? _.map(replacement.plant.plantImages, (plantImage: PlantImageInterface, key: number) =>(
                                            <div key={key}>
                                                <S3PlantImage image={plantImage} />
                                            </div>
                                        ))
                                        :
                                        <div>
                                            <S3PlantImage src={Images.DefaultProduct} />
                                        </div>
                                }
                            </Slider>
                        </div>
                        <div className="searchDetail">
                            <div>
                                <h4>Basic Information</h4>
                                <ul>
                                    <li>
                                        <strong>Name: </strong>
                                        {replacement?.plant?.plant_name ?? "N/A"}
                                    </li>
                                    <li>
                                        <strong>Scientific Name: </strong>
                                        {replacement?.plant?.plant_scientific_name ?? "N/A"}
                                    </li>
                                    <li>
                                        <strong>Part of the plant: </strong>
                                        {replacement?.plantParts?.plants_part_name ?? "N/A"}
                                    </li>
                                    <li>
                                        <strong>Form: </strong>
                                        {replacement?.plantForms?.name ?? "N/A"}
                                    </li>
                                    <li>
                                        <strong>Family: </strong>
                                        {replacement?.plant?.plant_family_name ?? "N/A"}
                                    </li>
                                </ul>
                            </div>
                        </div>
                    </div>

                    <div className="singlePageDesc">
                        <div className="row">
                            <div className="col-sm-3 singlePageSidebar">
                                <div className="accordion" id="accordionExample">

                                    <AccordionItem title={"Properties"}
                                                   hide={false}
                                                   defaultOpen={true}
                                                   id={"accordion-item-1"}
                                                   active_function={state.active_function}
                                                   child_attributes={["Functional Information", "Physico Chemical and Mechanical Properties", "Organoleptic/Sensory Properties", "Nutrional Information Properties"]}
                                                   setFunctionComponent={setFunctionComponent}/>

                                    <AccordionItem title={"Analysis"}
                                                   hide={true}
                                                   id={"accordion-item-2"}
                                                   active_function={state.active_function}
                                                   child_attributes={["Lab Validation", "Sustainability", "ML / Discovery"]}
                                                   setFunctionComponent={setFunctionComponent}/>

                                    <AccordionItem title={"Ancestral Wisdom"}
                                                   hide={true}
                                                   id={"accordion-item-3"}
                                                   active_function={state.active_function}
                                                   child_attributes={["Overview", "Nutritional Impact", "Interactions", "Ingredient Analysis", "Additional Info"]}
                                                   setFunctionComponent={setFunctionComponent}/>

                                </div>
                            </div>

                            {
                                (state.active_component === "Properties") &&
                                <>
                                    <FunctionalityProperties show={state.active_function === "Functional Information"}
                                                             title={"Functional Information"}
                                                             data={replacement && replacement.functionalities}/>
                                    <PhysicoProperties
                                        show={state.active_function === "Physico Chemical and Mechanical Properties"}
                                        title={"Physico Chemical and Mechanical Properties"}
                                        data={replacement && replacement.plantPhysicochemicalProperties}/>
                                    <OrganolepticProperties
                                        show={state.active_function === "Organoleptic/Sensory Properties"}
                                        title={"Organoleptic/Sensory Properties"}
                                        data={replacement && replacement.plantOrganolepticSensoryProperties}/>
                                    <NutrionalProperties
                                        show={state.active_function === "Nutrional Information Properties"}
                                        title={"Nutrional Information Properties"}
                                        data={replacement && replacement.plantNutrionalProperties}/>
                                </>
                            }
                        </div>
                    </div>
                </div>
            </section>
        </>
    )
}

interface AccordionItemPropsInterface {
    setFunctionComponent: Function;
    title: string;
    child_attributes: string[];
    active_function: string;
    id: string;
    hide?: boolean;
    defaultOpen?: boolean;
}

const AccordionItem = (props: AccordionItemPropsInterface) => {
    const { hide, setFunctionComponent, title, child_attributes, active_function, id, defaultOpen } = props;
    if (hide) return null;
    return (
        <div className="accordion-item">
            <h2 className="accordion-header" id="headingOne">
                <button className={`accordion-button ${!defaultOpen ? "collapsed" : ""}`} type="button"
                        data-bs-toggle="collapse"
                        data-bs-target={`#${id}`}
                        aria-expanded="true"
                        aria-controls={id}>
                    {title}
                </button>
            </h2>
            <div id={id} className={`accordion-collapse collapse ${defaultOpen ? "show" : ""}`}
                 aria-labelledby="headingOne" data-bs-parent="#accordionExample">
                <div className="accordion-body">
                    <ul>
                        {
                            child_attributes && child_attributes.map((name: string, key: number) =>
                                (
                                    <li key={key} className={active_function === name ? "active" : ""}>
                                        <span className="cursor-pointer"
                                              onClick={() => setFunctionComponent(name, title)}>
                                            {name}
                                        </span>
                                    </li>
                                )
                            )
                        }
                    </ul>
                </div>
            </div>
        </div>
    )
}

interface FunctionalityPropertyInterface {
    data: PlantFunctionalityInterface,
    show: boolean;
    title: string
}

const FunctionalityProperties = ({data, show, title}: FunctionalityPropertyInterface) => {
    if (!show) return null;
    return (
        <div className="col PageDesc">
            <strong>Functionalities</strong>
            <p>{(data?.functionality?.functionality_name) ?? "N/A"}</p>

            <strong>Functionality Justification</strong>
            <p>{(data?.functionalityJustification) ?? "N/A"}</p>

            <strong>Bioactive compounds responsible</strong>
            <p>{(data?.bioActiveCompounds) ?? "N/A"}</p>

            <strong>Additional Info</strong>
            <p>{(data?.additionalInfo) ?? "N/A"}</p>
        </div>
    )
}

interface PhysicoPropertyInterface {
    data: PlantPhysicochemicalPropertyInterface,
    show: boolean;
    title: string
}

const PhysicoProperties = ({data, show, title}: PhysicoPropertyInterface) => {
    if (!show) return null;
    return (
        <div className="col PageDesc">
            <div className="row mt-3">
                <h4>{title}</h4>
                <div className="col-sm-6 tableSec mb-3 mt-3">
                    <table className="table">
                        <tbody>
                        <tr>
                            <th>Adhesive Strength:</th>
                            <td>{data?.adhesive_strength}</td>
                        </tr>
                        <tr>
                            <th>Boiling Point (°C):</th>
                            <td>{data?.boiling_point}</td>
                        </tr>
                        <tr>
                            <th>Coefficent of expansion - Moisture:</th>
                            <td>{data?.coefficent_of_expansion}</td>
                        </tr>
                        <tr>
                            <th>Cohesive Strength:</th>
                            <td>{data?.cohesive_strength}</td>
                        </tr>
                        <tr>
                            <th>Compressive Strength:</th>
                            <td>{data?.compressive_strength}</td>
                        </tr>
                        <tr>
                            <th>Crystallization:</th>
                            <td>{data?.crystallization}</td>
                        </tr>
                        <tr>
                            <th>Density (g/L):</th>
                            <td>{data?.density}</td>
                        </tr>
                        <tr>
                            <th>EC:</th>
                            <td>{data?.ec}</td>
                        </tr>
                        <tr>
                            <th>Flammability:</th>
                            <td>{data?.flammability}</td>
                        </tr>
                        <tr>
                            <th>Gelification / Emulsification::</th>
                            <td>{data?.gelification_emulsification}</td>
                        </tr>
                        <tr>
                            <th>Impact:</th>
                            <td>{data?.impact}</td>
                        </tr>
                        <tr>
                            <th>Leavening Power:</th>
                            <td>{data?.leavening_power}</td>
                        </tr>
                        </tbody>
                    </table>
                </div>
                <div className="col-sm-6 tableSec mb-3 mt-3">
                    <table className="table">
                        <tbody>
                        <tr>
                            <th>Melting Freezing Point (°C):</th>
                            <td>{data?.melting_freezing_point}</td>
                        </tr>
                        <tr>
                            <th>MIC MLC Microbial:</th>
                            <td>{data?.mic_mlc_microbial}</td>
                        </tr>
                        <tr>
                            <th>Moisture:</th>
                            <td>{data?.moisture}</td>
                        </tr>
                        <tr>
                            <th>Others:</th>
                            <td>{data?.others}</td>
                        </tr>
                        <tr>
                            <th>Oxidation:</th>
                            <td>{data?.oxidation}</td>
                        </tr>
                        <tr>
                            <th>PH Maximum Concentration:</th>
                            <td>{data?.ph_maximum_concentration}</td>
                        </tr>
                        <tr>
                            <th>pKa:</th>
                            <td>{data?.pka}</td>
                        </tr>
                        <tr>
                            <th>Porosity:</th>
                            <td>{data?.porosity}</td>
                        </tr>
                        <tr>
                            <th>Shear Resistance:</th>
                            <td>{data?.shear_resistance}</td>
                        </tr>
                        <tr>
                            <th>Tensile Strength:</th>
                            <td>{data?.tensile_strength}</td>
                        </tr>
                        <tr>
                            <th>Thermal Stability:</th>
                            <td>{data?.thermal_stability}</td>
                        </tr>
                        <tr>
                            <th>Viscosity:</th>
                            <td>{data?.viscosity}</td>
                        </tr>
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    )
}

interface OrganolepticPropertyInterface {
    data: PlantOrganolepticSensoryPropertyInterface,
    show: boolean;
    title: string
}

const OrganolepticProperties = ({data, show, title}: OrganolepticPropertyInterface) => {
    if (!show) return null;
    return (
        <div className="col PageDesc">
            <div className="row mt-3">
                <h4>{title}</h4>
                <div className="col-sm-6 tableSec mb-3 mt-3">
                    <table className="table">
                        <tbody>
                        <tr>
                            <th>Color Appearance:</th>
                            <td>{data?.color_appearance}</td>
                        </tr>
                        <tr>
                            <th>Elasticity:</th>
                            <td>{data?.elasticity}</td>
                        </tr>
                        <tr>
                            <th>Form Shape Size:</th>
                            <td>{data?.form_shape_size}</td>
                        </tr>
                        <tr>
                            <th>Greasiness:</th>
                            <td>{data?.greasiness}</td>
                        </tr>
                        <tr>
                            <th>Hardness:</th>
                            <td>{data?.hardness}</td>
                        </tr>
                        <tr>
                            <th>Juiciness:</th>
                            <td>{data?.juiciness}</td>
                        </tr>
                        </tbody>
                    </table>
                </div>
                <div className="col-sm-6 tableSec mb-3 mt-3">
                    <table className="table">
                        <tbody>
                        <tr>
                            <th>Plasticity:</th>
                            <td>{data?.plasticity}</td>
                        </tr>
                        <tr>
                            <th>Smell:</th>
                            <td>{data?.smell}</td>
                        </tr>
                        <tr>
                            <th>Sound:</th>
                            <td>{data?.sound}</td>
                        </tr>
                        <tr>
                            <th>Taste Purge Trap:</th>
                            <td>{data?.taste_purge_trap}</td>
                        </tr>
                        <tr>
                            <th>Texture:</th>
                            <td>{data?.texture}</td>
                        </tr>
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    )
}


interface NutrionalPropertyInterface {
    data: PlantNutrionalPropertyInterface,
    show: boolean;
    title: string
}

const NutrionalProperties = ({data, show, title}: NutrionalPropertyInterface) => {
    if (!show) return null;
    return (
        <div className="col PageDesc">
            <div className="row mt-3">
                <h4>{title}</h4>
                <div className="col-sm-6 tableSec mb-3 mt-3">
                    <table className="table">
                        <tbody>
                        <tr>
                            <th>Calories:</th>
                            <td>{data?.calories}</td>
                        </tr>
                        <tr>
                            <th>Cholesterol:</th>
                            <td>{data?.cholesterol}</td>
                        </tr>
                        <tr>
                            <th>Free Sugars:</th>
                            <td>{data?.free_sugars}</td>
                        </tr>
                        <tr>
                            <th>Insoluble Fiber:</th>
                            <td>{data?.insoluble_fiber}</td>
                        </tr>
                        <tr>
                            <th>Minerals:</th>
                            <td>{data?.minerals}</td>
                        </tr>
                        <tr>
                            <th>Mono Insaturated Fats:</th>
                            <td>{data?.mono_insaturated_fats}</td>
                        </tr>
                        <tr>
                            <th>Net Carbohydrates:</th>
                            <td>{data?.net_carbohydrates}</td>
                        </tr>
                        <tr>
                            <th>Poly Insaturated Fats:</th>
                            <td>{data?.poly_insaturated_fats}</td>
                        </tr>
                        </tbody>
                    </table>
                </div>
                <div className="col-sm-6 tableSec mb-3 mt-3">
                    <table className="table">
                        <tbody>
                        <tr>
                            <th>proteins:</th>
                            <td>{data?.proteins}</td>
                        </tr>
                        <tr>
                            <th>Saturated Fats:</th>
                            <td>{data?.saturated_fats}</td>
                        </tr>
                        <tr>
                            <th>Sodium:</th>
                            <td>{data?.sodium}</td>
                        </tr>
                        <tr>
                            <th>Soluble Fiber:</th>
                            <td>{data?.soluble_fiber}</td>
                        </tr>
                        <tr>
                            <th>Total Fats:</th>
                            <td>{data?.total_fats}</td>
                        </tr>
                        <tr>
                            <th>Total Fiber:</th>
                            <td>{data?.total_fiber}</td>
                        </tr>
                        <tr>
                            <th>Trans Fats:</th>
                            <td>{data?.trans_fats}</td>
                        </tr>
                        <tr>
                            <th>Vitamins:</th>
                            <td>{data?.vitamins}</td>
                        </tr>
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    )
}
