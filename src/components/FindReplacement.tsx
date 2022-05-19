import React, {useState} from "react";
import "../css/slick-theme.css";
import "../css/slick.css";
import Slider from "react-slick";
import Select from "./Select";

type SelectOption = {
    label: string;
    value: string | number;
}

const sliderSetting = {
    dots: true,
    infinite: true,
    speed: 500,
    fade: true,
    cssEase: 'linear'
}

interface IObjectKeys {
    [key: string]: any;
}
  
interface FindReplacementState extends IObjectKeys {
    search1: boolean;
    search2: boolean;
    search3: boolean;
    productCategory: string;
    productCategoryOptions: SelectOption[];
    foodCategory: string;
    foodCategoryOptions: SelectOption[];
    functionalities: string;
    functionalityOptions: SelectOption[];
    smell: string;
    smellOptions: SelectOption[];
    flavour: string;
    flavourOptions: SelectOption[];
    moderateViscosity: string;
    moderateViscosityOptions: SelectOption[];
}

const FindReplacement = () => {

    const [state, setState] = useState<FindReplacementState>({
        search1: true,
        search2: true,
        search3: true,
        productCategory: "",
        productCategoryOptions: [{label: "Select Product Category", value: ""}, {label: "One", value: 1}, {label: "Two", value: 2}, {label: "Three", value: 3}],
        foodCategory: "",
        foodCategoryOptions: [{label: "Select Food Category", value: ""}, {label: "One", value: 1}, {label: "Two", value: 2}, {label: "Three", value: 3}],
        functionalities: "",
        functionalityOptions: [{label: "Select Functionalities", value: ""}, {label: "One", value: 1}, {label: "Two", value: 2}, {label: "Three", value: 3}],
        smell: "",
        smellOptions: [{label: "Select Smell", value: ""}, {label: "One", value: 1}, {label: "Two", value: 2}, {label: "Three", value: 3}],
        flavour: "",
        flavourOptions: [{label: "Select Flavour", value: ""}, {label: "One", value: 1}, {label: "Two", value: 2}, {label: "Three", value: 3}],
        moderateViscosity: "",
        moderateViscosityOptions: [{label: "Moderate Viscosity", value: ""}, {label: "High Viscosity", value: 1},
            {label: "Moderate Viscosity", value: 2}, {label: "Low Viscosity", value: 3}],
    });

    const handleSelect = (e: React.ChangeEvent<HTMLSelectElement>) => {
        const {name, value} = e.target;
        setState(prevState => ({...prevState, [name]: value}))
    }

    const toggleValue = (name: any) => {
        setState(prevState => ({...prevState, [name]: !state[name]}));
    }


    return (
        <>
            <section className="search-banner">
                <img className="leaf" src="images/leaf.svg"/>
                <img className="shape11" src="images/shape1.svg"/>
                <img className="shape21" src="images/shape2.svg"/>
                <img className="shape31" src="images/shape3.svg"/>
                <div className="container">
                    <div className="d-flex mb-4">
                        <a href="#" className="backBtn">
                            <i className="fa-solid fa-angle-left me-2"/> Back
                        </a>
                    </div>
                    <div className="searchHeading d-flex flex-wrap mb-3">
                        <div className="searchText">Ice Cream</div>
                    </div>

                    <div className="searchTags">
                        <div className="searchTagBtn">
                            <a href="#"> Benzaldehyde Propylene Glycol Acetal
                                <img src="images/share1.svg" alt=""/>
                            </a>
                            <input type="checkbox"
                                   className="btn-check"
                                   name={'search1'}
                                   onChange={() => toggleValue('search1')}
                                   checked={state.search1}/>
                            <label className="btn btn-outline-secondary checkIcon" htmlFor="search1">
                                <img src="images/check.svg" alt=""/>
                            </label>
                        </div>

                        <div className="searchTagBtn">
                            <a href="#"> Acetic And Fatty Acid Esters Of Glycerol
                                <img src="images/share1.svg" alt=""/>
                            </a>
                            <input type="checkbox"
                                   className="btn-check"
                                   name="search2"
                                   checked={state.search2}
                                   onChange={() => toggleValue('search2')}
                                   autoComplete="off"/>

                            <label className="btn btn-outline-secondary checkIcon" htmlFor="search2">
                                <img src="images/check.svg" alt=""/>
                            </label>
                        </div>

                        <div className="searchTagBtn">

                            <a href="#"> Acetylated Oxidized Starch
                                <img src="images/share1.svg" alt=""/>
                            </a>
                            <input type="checkbox"
                                   className="btn-check"
                                   name="search3"
                                   checked={state.search3}
                                   onChange={() => toggleValue('search3')}
                                   autoComplete="off"/>

                            <label className="btn btn-outline-secondary checkIcon" htmlFor="search3"><img
                                src="images/check.svg"/></label>
                        </div>
                    </div>
                </div>
            </section>

            <section className="searchResults">
                <div className="container">
                    <div className="row">
                        <div className="col-sm-3 searchLeft">
                            <div className="filterHeading">
                                <a href="#" className="filterToggle">
                                    <img src="images/longleft.svg" className="me-2"/> Filters
                                </a>
                                <a href="#" className="ToggleIcon">
                                    <img className="ms-2" src="images/toggles.svg"/>
                                </a>
                            </div>

                            <div className="searchCardBox">
                                <div className="form-outline mb-4 formInput">
                                    <label className="form-label" htmlFor="form2Example1">Product Category</label>
                                    <Select selected={state.productCategory}
                                            name="productCategory"
                                            onChange={handleSelect}
                                            options={state.productCategoryOptions}
                                            className="form-select"/>
                                </div>

                                <div className="form-outline mb-4 formInput">
                                    <label className="form-label" htmlFor="form2Example1">Food Category</label>
                                    <Select selected={state.foodCategory}
                                            name="foodCategory"
                                            onChange={handleSelect}
                                            options={state.foodCategoryOptions}
                                            className="form-select"/>
                                </div>


                                <div className="form-outline mb-4 formInput">
                                    <label className="form-label" htmlFor="form2Example1">Functionalities</label>
                                    <Select selected={state.functionalities}
                                            name="foodCategory"
                                            onChange={handleSelect}
                                            options={state.functionalityOptions}
                                            className="form-select"/>
                                </div>


                                <div className="form-outline mb-4 formInput">
                                    <label className="form-label" htmlFor="form2Example1">Smell</label>
                                    <Select selected={state.smell}
                                            name="smell"
                                            onChange={handleSelect}
                                            options={state.smellOptions}
                                            className="form-select"/>
                                </div>


                                <div className="form-outline mb-4 formInput">
                                    <label className="form-label" htmlFor="form2Example1">Flavour</label>
                                    <Select selected={state.flavour}
                                            name="flavour"
                                            onChange={handleSelect}
                                            options={state.flavourOptions}
                                            className="form-select"/>
                                </div>

                                <div className="form-outline mb-4 formInput">
                                    <label className="form-label" htmlFor="form2Example1">Viscosity</label>
                                    <Select selected={state.moderateViscosity}
                                            name="moderateViscosity"
                                            onChange={handleSelect}
                                            options={state.moderateViscosityOptions}
                                            className="form-select"/>
                                </div>


                                <div className="form-check mb-4 mt-2 CustomCHeckbox">
                                    <input className="form-check-input" type="checkbox" value=""
                                           id="flexCheckChecked71"/>
                                    <label className="form-check-label" htmlFor="flexCheckChecked71">
                                        O/W emulsion
                                    </label>
                                </div>

                                <div className="form-check mb-4 CustomCHeckbox">
                                    <input className="form-check-input" type="checkbox" value=""
                                           id="flexCheckChecked72"/>
                                    <label className="form-check-label" htmlFor="flexCheckChecked72">
                                        O/W emulsion
                                    </label>
                                </div>

                                <div className="form-check mb-4 CustomCHeckbox">
                                    <input className="form-check-input" type="checkbox" value=""
                                           id="flexCheckChecked73"/>
                                    <label className="form-check-label" htmlFor="flexCheckChecked73">
                                        Neutral
                                    </label>
                                </div>


                                <div className="rangeSLider">
                                    <label htmlFor="customRange3" className="form-label">Nutritional Score</label>
                                    <input type="range" className="form-range" min="0" max="5" step="0.5"
                                           id="customRange3"/>
                                </div>
                                <div className="rangeSLider">
                                    <label htmlFor="customRange3" className="form-label">Shelf-Life Score</label>
                                    <input type="range" className="form-range" min="0" max="5" step="0.5"
                                           id="customRange3"/>
                                </div>
                                <div className="rangeSLider">
                                    <label htmlFor="customRange3" className="form-label">Sustainability Score</label>
                                    <input type="range" className="form-range" min="0" max="5" step="0.5"
                                           id="customRange3"/>
                                </div>

                                <div className="rangeSLider">
                                    <label htmlFor="customRange3" className="form-label">Match Score</label>
                                    <input type="range" className="form-range" min="0" max="5" step="0.5"
                                           id="customRange3"/>
                                </div>

                                <div className="rangeSLider">
                                    <label htmlFor="customRange3" className="form-label">HLB Score</label>
                                    <input type="range" className="form-range" min="0" max="5" step="0.5"
                                           id="customRange3"/>
                                </div>
                            </div>
                        </div>
                        <div className="col searchRight">
                            <div className="d-flex align-items-center mb-3 flex-wrap">
                                <h4 className=" col">
                                    <a href="#" className="ToggleIcon">
                                        <img className="me-2" src="images/toggles1.svg"/>
                                    </a> Search Results (5)
                                </h4>
                                <div className="searchBoxNEw">
                                    <form>
                                        <input type="text" placeholder="Keayword Search"/>
                                        <img src="images/searchIcon.svg"/>
                                    </form>
                                    <button className="btn-primary">Continue to Analysis</button>
                                </div>
                            </div>
                            <div className="SearchBox">
                                <div className="searchIMg">
                                    <img src="images/banana.jpg"/>
                                </div>
                                <div className="searchContent">
                                    <h6 className="d-flex flex-wrap align-items-start">
                                        <div className="col">Banana</div>
                                        <a href="#" className="addList">
                                            <img className="me-2" src="images/plus-circle.svg"/>
                                            Add to list
                                        </a>
                                    </h6>
                                    <div className="catagoryText">
                                        <span>Food Category:</span>
                                        Sweetener, Flavouring
                                    </div>
                                    <div className="catagoryText">
                                        <span>Functionalities:</span>
                                        Texturizer, Emulsifier, Anticaking agent, Bulking agent
                                    </div>


                                    <div className="tagBOx">
                                        <span>Benzaldehyde Propylene Glycol Acetal</span>
                                        <span>Acetic And Fatty Acid Esters Of Glycerol</span>
                                        <span>Acetylated Oxidized Starch</span>
                                    </div>
                                </div>
                                <div className="contentRight">
                                    <ul>
                                        <li><span>Match Score</span> 20 - 80</li>
                                        <li><span>Viscosity</span> Low Viscosity</li>
                                        <li><span>HLB Score</span> 11-25</li>
                                        <li><span>Smell</span> Neutral</li>
                                        <li><span>Flavour</span> Sweet</li>
                                        <li><span>pH</span> 0-14</li>
                                        <li><span>Nutritional Score</span> 10 - 50</li>
                                        <li><span>Shelf Life Score</span> 20 - 60</li>
                                        <li><span>Sustainability Score</span> 30 - 70</li>
                                    </ul>
                                </div>
                            </div>


                            <div className="SearchBox">
                                <div className="searchIMg">
                                    <Slider {...sliderSetting} className="slider single-item">
                                        <div>
                                            <img src="images/banana.jpg"/>
                                            <div className="sliderOverlay">Fig</div>
                                        </div>
                                        <div>
                                            <img src="images/img1.jpg"/>
                                            <div className="sliderOverlay">Fig1</div>
                                        </div>
                                        <div>
                                            <div className="sliderOverlay">Fig2</div>
                                            <img src="images/banana.jpg"/>
                                        </div>
                                    </Slider>
                                </div>

                                <div className="searchContent">
                                    <h6 className="d-flex flex-wrap align-items-start">
                                        <div className="col">Banana</div>
                                        <a href="#" className="addList"><img className="me-2"
                                                                             src="images/plus-circle.svg"/> Add to list</a>
                                    </h6>

                                    <div className="catagoryText"><span>Food Category:</span> Sweetener, Flavouring
                                    </div>
                                    <div className="catagoryText"><span>Functionalities:</span> Texturizer, Emulsifier,
                                        Anticaking agent, Bulking agent
                                    </div>


                                    <div className="tagBOx">
                                        <span>Benzaldehyde Propylene Glycol Acetal</span>
                                        <span>Acetic And Fatty Acid Esters Of Glycerol</span>
                                        <span>Acetylated Oxidized Starch</span>
                                    </div>
                                </div>
                                <div className="contentRight">
                                    <ul>
                                        <li><span>Match Score</span> 20 - 80</li>
                                        <li><span>Viscosity</span> Low Viscosity</li>
                                        <li><span>HLB Score</span> 11-25</li>
                                        <li><span>Smell</span> Neutral</li>
                                        <li><span>Flavour</span> Sweet</li>
                                        <li><span>pH</span> 0-14</li>
                                        <li><span>Nutritional Score</span> 10 - 50</li>
                                        <li><span>Shelf Life Score</span> 20 - 60</li>
                                        <li><span>Sustainability Score</span> 30 - 70</li>
                                    </ul>
                                </div>
                            </div>

                            <div className="SearchBox">
                                <div className="searchIMg">
                                    <Slider {...sliderSetting} className="slider single-item">
                                        <div>
                                            <img src="images/banana.jpg"/>
                                            <div className="sliderOverlay">Fig</div>
                                        </div>
                                        <div>
                                            <img src="images/img1.jpg"/>
                                            <div className="sliderOverlay">Fig1</div>
                                        </div>
                                        <div>
                                            <div className="sliderOverlay">Fig2</div>
                                            <img src="images/banana.jpg"/>
                                        </div>
                                    </Slider>
                                </div>
                                <div className="searchContent">
                                    <h6 className="d-flex flex-wrap align-items-start">
                                        <div className="col"><span>Lady's Bedstraw,</span> Yellow Spring bedstraw,
                                            Wirtgen's bedstraw , Yellow Spring bedstraw
                                        </div>
                                        <a href="#" className="addList"><img className="me-2"
                                                                             src="images/plus-circle.svg"/> Add to list</a>
                                    </h6>
                                    <div className="catagoryText"><span>Food Category:</span> Sweetener, Flavouring
                                    </div>
                                    <div className="catagoryText"><span>Functionalities:</span> Texturizer, Emulsifier,
                                        Anticaking agent, Bulking agent
                                    </div>


                                    <div className="tagBOx">
                                        <span>Benzaldehyde Propylene Glycol Acetal</span>
                                        <span>Acetic And Fatty Acid Esters Of Glycerol</span>
                                        <span>Acetylated Oxidized Starch</span>
                                    </div>
                                </div>
                                <div className="contentRight">
                                    <ul>
                                        <li><span>Match Score</span> 20 - 80</li>
                                        <li><span>Viscosity</span> Low Viscosity</li>
                                        <li><span>HLB Score</span> 11-25</li>
                                        <li><span>Smell</span> Neutral</li>
                                        <li><span>Flavour</span> Sweet</li>
                                        <li><span>pH</span> 0-14</li>
                                        <li><span>Nutritional Score</span> 10 - 50</li>
                                        <li><span>Shelf Life Score</span> 20 - 60</li>
                                        <li><span>Sustainability Score</span> 30 - 70</li>
                                    </ul>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </section>
        </>
    )
}

export default FindReplacement;
