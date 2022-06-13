import * as Images from "../../../assets/images";
import Slider from "react-slick";
import React, {useState} from "react";
import {ImageWithUrl, LoaderButtonIcon} from "../../../helper";
import {PlantInterface} from "../../../slices";
import _ from "lodash";
import {Link} from "react-router-dom";

const sliderSetting = {
    dots: true,
    infinite: true,
    speed: 500,
    fade: true,
    cssEase: 'linear'
}


interface SearchedReplacementProps {
    toggleFilters: VoidFunction;
    hideFilters: boolean;
    records: any[];
    search: (value: string) => void;
    productId: any;
}
export const SearchedReplacements = (props: SearchedReplacementProps) => {
    const {toggleFilters, hideFilters, records, search, productId} = props;

    const [searchValue, setSearch] = useState<string>("");
    const [timeout, setTimeoutEvent] = useState<any>();

    const searchData = (e: React.ChangeEvent<HTMLInputElement>) => {
        const {value} = e.target;
        if (timeout) {
            clearTimeout(timeout);
            setTimeoutEvent(null);
        }
        if (searchValue.length < value.length) {
            setTimeoutEvent(setTimeout(() => search(value), 3000));
        } else {
            search(value);
        }
        setSearch(value);
    }

    const handleSubmit = (event: React.MouseEvent<HTMLButtonElement>) => {
        event.preventDefault();
        if (timeout) {
            clearTimeout(timeout);
            setTimeoutEvent(null);
        }
        search(searchValue);
    }


    return (
        <>
            <div className="col searchRight">
                <div className="d-flex align-items-center mb-3 flex-wrap">
                    <h4 className=" col">
                        <div className="filterHeading">
                            <span className="cursor-pointer ToggleIcon"
                                  style={{display: hideFilters ? "block" : "none"}} onClick={toggleFilters}>
                                <img className="me-2" src={Images.ToggleIconSvg}/>
                            </span>Search Results ({records.length})
                        </div>
                    </h4>
                    <div className="searchBoxNEw">
                        <form className="search-replacement-form">
                            <input type="text"
                                   name='search'
                                   value={searchValue}
                                   onChange={searchData}
                                   placeholder="Keayword Search"/>
                            <button className="background-transparent" onClick={handleSubmit}>
                                <img src={Images.SearchGreenSvg} className="search"/>
                            </button>
                        </form>
                        <Link to={`/productDetail/${productId}`} className="btn-primary">
                            Continue to Analysis
                        </Link>
                    </div>
                </div>
                {records && _.map(records, (record: PlantInterface, key: number) => (
                    <ReplacementSearchedBox record={record} key={key}/>))}
            </div>
        </>
    )
}

interface ReplacementSearchedBoxProps {
    record: any;
}

const ReplacementSearchedBox = (props: ReplacementSearchedBoxProps) => {
    const {
        record: {
            plant_id,
            viscosity,
            smell,
            plant_name,
            plant_part_names,
            functionalities
        }
    } = props;

    return (
        <div className="SearchBox">
            <div className="searchIMg">
                <Slider {...sliderSetting} className="slider single-item">
                    <div>
                        <ImageWithUrl src="http://teamtalentelgia.com/charaka/html/images/banana.jpg"
                                      className="wh-160"/>
                        <div className="sliderOverlay">Fig</div>
                    </div>
                    <div>
                        <ImageWithUrl src="http://teamtalentelgia.com/charaka/html/images/img1.jpg" className="wh-160"/>
                        <div className="sliderOverlay">Fig1</div>
                    </div>
                    <div>
                        <div className="sliderOverlay">Fig2</div>
                        <ImageWithUrl src="http://teamtalentelgia.com/charaka/html/images/img2.jpg" className="wh-160"/>
                    </div>
                </Slider>
            </div>
            <div className="searchContent">
                <h6 className="d-flex flex-wrap align-items-start">
                    <div className="col">{plant_name}</div>
                    <a href="#" className="addList">
                        <img className="me-2" src={Images.PlusCircleOutlineSvg}/>
                        Add to list
                    </a>
                </h6>

                <div className="catagoryText">
                    <span>Part of Plant:</span> {plant_part_names}
                </div>
                <div className="catagoryText">
                    <span>Food Category:</span> Sweetener, Flavouring
                </div>
                <div className="catagoryText">
                    <span>Functionalities:</span> {functionalities}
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
                    <li><span>Viscosity</span>{viscosity}</li>
                    <li><span>HLB Score</span> 11-25</li>
                    <li><span>Smell</span>{smell}</li>
                    <li><span>Flavour</span> Sweet</li>
                    <li><span>pH</span> 0-14</li>
                    <li><span>Nutritional Score</span> 10 - 50</li>
                    <li><span>Shelf Life Score</span> 20 - 60</li>
                    <li><span>Sustainability Score</span> 30 - 70</li>
                </ul>
            </div>
        </div>
    )
}