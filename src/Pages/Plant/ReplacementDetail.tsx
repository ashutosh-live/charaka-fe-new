import React, {useEffect, useState} from "react";
import * as Images from "../../assets/images";
import Slider from "react-slick";
import {S3PlantImage} from "../../helper";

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

//className="active"
export const ReplacementDetail = () => {

    const [state, setState] = useState<ReplacementDetailStateInterface>({
        active_component: "Properties",
        active_function: "Functional Information"
    })


    const setFunctionComponent = (active_function: string) => {
        setState(prevState => ({...prevState, active_function}))
    }

    return (
        <>
            <section className="search-banner single-page searchBg">
                <div className="container">
                    <div className="d-flex mb-2 mt-1">
                        <a href="#" className="backBtn"><i className="fa-solid fa-angle-left me-2"/>
                            Back
                        </a>
                    </div>
                    <div className="searchHeading d-flex flex-wrap mb-2">
                        <div className="searchText black"><strong>Plants Details:</strong> Banana</div>
                    </div>
                </div>
            </section>

            <section className="singlePage">
                <div className="container">
                    <div className="SearchBox">
                        <div className="searchIMg m30">
                            <Slider {...sliderSetting} className="slider single-for">
                                <div>
                                    <S3PlantImage src={Images.DefaultProduct}/>
                                </div>
                            </Slider>
                        </div>
                        <div className="searchDetail">
                            <div className="slider slider-nav sliderNav">
                                <div>Fig</div>
                            </div>
                            <div>
                                <h4>Basic Information</h4>
                                <ul>
                                    <li><strong>Ingredient Name:</strong> Banana</li>
                                    <li><strong>Scientific Name:</strong> Musa acuminata</li>
                                    <li><strong>Food Category:</strong> Fruit</li>
                                    <li><strong>Part of the plant:</strong> Fruit, pulp, peel</li>
                                    <li><strong>Species:</strong> Musa acuminata</li>
                                    <li><strong>Genus:</strong> Musa</li>
                                    <li><strong>Family:</strong> Musaceae</li>
                                </ul>
                            </div>
                        </div>
                    </div>

                    <div className="singlePageDesc">
                        <div className="row">
                            <div className="col-sm-3 singlePageSidebar">
                                <div className="accordion" id="accordionExample">

                                    <AccordionItem title={"Properties"}
                                                   id={"accordion-item-1"}
                                                   active_function={state.active_function}
                                                   child_attributes={["Functional Information", "Physico Chemical and Mechanical Properties", "Organoleptic/Sensory Properties", "Nutrional Information Properties"]}
                                                   setFunctionComponent={setFunctionComponent}/>

                                    <AccordionItem title={"Analysis"}
                                                   id={"accordion-item-2"}
                                                   active_function={state.active_function}
                                                   child_attributes={["Lab Validation", "Sustainability", "ML / Discovery"]}
                                                   setFunctionComponent={setFunctionComponent}/>

                                    <AccordionItem title={"Ancestral Wisdom"}
                                                   id={"accordion-item-3"}
                                                   active_function={state.active_function}
                                                   child_attributes={["Overview","Nutritional Impact", "Interactions", "Ingredient Analysis", "Additional Info"]}
                                                   setFunctionComponent={setFunctionComponent}/>

                                </div>
                            </div>
                            <div className="col PageDesc">
                                <h3>{state.active_function}</h3>

                                <div className="row mt-3">
                                    <div className="col-sm-6 tableSec mb-3">
                                        <table className="table">
                                            <tbody>
                                            <tr><th>Melting/Freezing Point (°C):</th> <td>-0.8</td></tr>
                                            <tr><th>pKa:</th> <td>NA</td></tr>
                                            <tr><th>EC:</th> <td>--</td></tr>
                                            <tr><th>Coefficent of expansion - Moisture:</th> <td>NA</td></tr>
                                            <tr><th>Density (g/L):</th> <td>950.0</td></tr>
                                            <tr><th>Thermal Stability:</th><td>NA</td></tr>
                                            <tr><th>Gelification / Emulsification:</th> <td>NA</td></tr>
                                            <tr><th>Adhesive Strength:</th> <td>NA</td></tr>
                                            <tr><th>Leavening Power:</th> <td>NA</td></tr>
                                            <tr><th>Oxidation / Oxygen Damage:</th> <td>Contains Polyphenol oxidase
                                                and other iron containing
                                                chemicals which react with
                                                the oxygen in the air when the
                                                cells are cut open.</td></tr>
                                            <tr><th>Tensile Strength:</th> <td>32.3 MPa</td></tr>
                                            <tr><th>Impact:</th> <td>--</td></tr>
                                            </tbody>
                                        </table>
                                    </div>

                                    <div className="col-sm-6 tableSec mb-3">
                                        <table className="table">
                                            <tbody>
                                            <tr><th>Melting/Freezing Point (°C):</th> <td>-0.8</td></tr>
                                            <tr><th>pKa:</th> <td>NA</td></tr>
                                            <tr><th>EC:</th> <td>--</td></tr>
                                            <tr><th>Coefficent of expansion - Moisture:</th> <td>NA</td></tr>
                                            <tr><th>Density (g/L):</th> <td>950.0</td></tr>
                                            <tr><th>Thermal Stability:</th><td>NA</td></tr>
                                            <tr><th>Gelification / Emulsification:</th> <td>NA</td></tr>
                                            <tr><th>Adhesive Strength:</th> <td>NA</td></tr>
                                            <tr><th>Leavening Power:</th> <td>NA</td></tr>
                                            <tr><th>Oxidation / Oxygen Damage:</th> <td>Contains Polyphenol oxidase
                                                and other iron containing
                                                chemicals which react with
                                                the oxygen in the air when the
                                                cells are cut open.</td></tr>
                                            <tr><th>Tensile Strength:</th> <td>32.3 MPa</td></tr>
                                            <tr><th>Impact:</th> <td>--</td></tr>
                                            </tbody>
                                        </table>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </section>
        </>
    )
}

interface AccordionItemPropsInterface {
    setFunctionComponent: Function;
    title: string,
    child_attributes: string[],
    active_function: string;
    id: string;
}

const AccordionItem = (props: AccordionItemPropsInterface) => {
    const { setFunctionComponent, title, child_attributes, active_function, id } = props;

    return (
        <div className="accordion-item">
            <h2 className="accordion-header" id="headingOne">
                <button className="accordion-button collapsed" type="button"
                        data-bs-toggle="collapse"
                        data-bs-target={`#${id}`}
                        aria-expanded="true"
                        aria-controls={id}>
                    {title}
                </button>
            </h2>
            <div id={id} className="accordion-collapse collapse"
                 aria-labelledby="headingOne" data-bs-parent="#accordionExample">
                <div className="accordion-body">
                    <ul>
                        {
                            child_attributes && child_attributes.map((name: string,key: number) =>
                                (
                                    <li key={key} className={active_function === name ? "active" : ""}>
                                        <span className="cursor-pointer" onClick={() => setFunctionComponent(name)}>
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