import * as Images from "../../../assets/images";
import Slider from "react-slick";
import React, { useState } from "react";
import { ReplacementRecordInterface, S3PlantImage } from "../../../helper";
import _ from "lodash";
import { Link } from "react-router-dom";
import { PlantImageInterface } from "../../../slices";
import {Tooltip} from "@mui/material";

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
    addReplacementToList: Function;
    deleteReplacementToList: Function;
}
export const SearchedReplacements = (props: SearchedReplacementProps) => {
    const { toggleFilters, hideFilters, records, search, productId, addReplacementToList,deleteReplacementToList } = props;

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
                {records && _.map(records, (record: ReplacementRecordInterface, key: number) => (
                    <ReplacementSearchedBox addReplacementToList={addReplacementToList}
                                            deleteReplacementToList={deleteReplacementToList}
                                            {...record} key={key}/>))}
            </div>
        </>
    )
}

const ReplacementSearchedBox = (props: ReplacementRecordInterface) => {
    const {
        plant_id, viscosity, smell, plant_name, plant_form, ph_value, plant_part_names, functionalities,
        nutritional_score, match_score, hlb_score, shelf_life_score, sustainability_score, tag_values,
        plant_images, flavour, plant_extraction_id, productAdditiveReplacementData,
        addReplacementToList, deleteReplacementToList
    } = props;

    return (

        <div className="SearchBox">
            <div className="searchIMg">
                <Slider {...sliderSetting} className="slider single-item">
                    {
                        plant_images && plant_images.length > 0 ? _.map(plant_images, (plantImage: PlantImageInterface, key: number) =>(
                            <div key={key}>
                                <S3PlantImage image={plant_images} className="wh-160"/>
                                {
                                    plantImage?.file_name &&
                                    <div className="sliderOverlay">{plantImage?.file_name}</div>
                                }
                            </div>
                        ))
                            :
                            <div>
                                <S3PlantImage src={Images.DefaultProduct} className="wh-160"/>
                            </div>
                    }
                </Slider>
            </div>
            <div className="searchContent">
                <h6 className="d-flex flex-wrap align-items-start">
                    <div className="col">{checkAvailable(plant_name)}</div>
                    {
                        productAdditiveReplacementData && productAdditiveReplacementData.plant_extraction_id === plant_extraction_id ?
                            <>
                            <Tooltip title="Remove from List">
                                <span className="addedInList" onClick={()=> deleteReplacementToList(productAdditiveReplacementData.id)}>
                                    <img className="me-2 added-in-list" src={Images.AddedOutline}/>
                                    Added to list
                                </span>
                            </Tooltip>
                            </>
                            :
                            <>
                                <span className="addList cursor-pointer" onClick={()=> addReplacementToList(plant_extraction_id)}>
                                    <img className="me-2" src={Images.PlusCircleOutlineSvg}/>
                                    Add to list
                                </span>
                            </>

                    }
                </h6>

                <div className="catagoryText">
                    <span>Part of Plant:</span> {checkAvailable(plant_part_names)}
                </div>
                <div className="catagoryText">
                    <span>Form:</span> {checkAvailable(plant_form)}
                </div>
                <div className="catagoryText">
                    <span>Functionalities:</span> {checkAvailable(functionalities)}
                </div>

                {/*<div className="tagBOx">*/}
                {/*    {_.map(tag_values, (tag, key) =>(<span key={key}>{tag}</span>))}*/}
                {/*</div>*/}
            </div>
            <div className="contentRight">
                <ul>
                    {/*<li><span>Match Score</span>{checkAvailable(match_score)}</li>*/}
                    <li><span>Viscosity</span>{checkAvailable(viscosity)}</li>
                    {/*<li><span>HLB Score</span>{checkAvailable(hlb_score)}</li>*/}
                    <li><span>Smell</span>{checkAvailable(smell)}</li>
                    <li><span>Flavour</span>{checkAvailable(flavour)}</li>
                    <li><span>pH</span>{checkAvailable(ph_value)}</li>
                    {/*<li><span>Nutritional Score</span>{checkAvailable(nutritional_score)}</li>*/}
                    {/*<li><span>Shelf Life Score</span>{checkAvailable(shelf_life_score)}</li>*/}
                    {/*<li><span>Sustainability Score</span>{checkAvailable(sustainability_score)}</li>*/}
                </ul>
            </div>
        </div>
    )
}

function checkAvailable(value: any){
    return (value && value.length > 0 ? value : "N/A")
}
