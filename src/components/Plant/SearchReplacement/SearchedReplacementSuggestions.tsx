import * as Images from "../../../assets/images";
import Slider from "react-slick";
import React, { useState } from "react";
import {encrypt, ReplacementRecordInterface, S3PlantImage} from "../../../helper";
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

interface SearchedReplacementsSuggestionsProps {
    toggleFilters: VoidFunction;
    hideFilters: boolean;
    records: any[];
    encryptedProductId: any;
    addReplacementToList: Function;
    deleteReplacementToList: Function;
}

export const SearchedReplacementsSuggestions = (props: SearchedReplacementsSuggestionsProps) => {
    const { toggleFilters, hideFilters, records, encryptedProductId, addReplacementToList, deleteReplacementToList } = props;
    return (
        <>
            <div className="col searchRight" style={hideFilters ? {} : { marginLeft: "330px", transition: "all 0.3s ease-in-out 0s"}}>
                <div className="d-flex align-items-center mb-3 flex-wrap">
                    <h4 className=" col">
                        <div className="filterHeading">
                            <span className="cursor-pointer ToggleIcon"
                                  style={{display: hideFilters ? "block" : "none"}} onClick={toggleFilters}>
                                <img className="me-2" src={Images.ToggleIconSvg}/>
                            </span>Replacement Suggestions ({records.length})
                        </div>
                    </h4>
                </div>
                {records && records.length > 0 ?
                    _.map(records, (record: any, key: number) => (
                        <ReplacementSuggestionSearchedBox {...record} key={key} 
                        encryptedProductId={encryptedProductId}
                        addReplacementToList={addReplacementToList}
                        deleteReplacementToList={deleteReplacementToList}
                        />
                        ))
                    :
                    <>
                        <div className="d-flex mt-5 d-flex justify-content-center align-items-center flex-wrap">
                            <h2 className="">
                                No results found
                            </h2>
                        </div>
                    </>
                }
            </div>
        </>
    )
}

interface ReplacementSuggestionSearchedBoxProps extends ReplacementRecordInterface {
    addReplacementToList: Function;
    deleteReplacementToList: Function;
    encryptedProductId: string;
}
const ReplacementSuggestionSearchedBox = (props: ReplacementSuggestionSearchedBoxProps) => {
    const {
        plantOrganoSmell,
            plantPhysicoViscosity,
            functionalityName,
            plantName, plantPartName,
            plantForm, plantPhysicoPh,
            additiveName,
            plantImagePath,
            plantImageName,
            plantOrganoFlavor, productAdditiveReplacementData,
        addReplacementToList, deleteReplacementToList, encryptedProductId,
        additives_plant_replacement_id
    } = props;
    return (
            <div className="SearchBox">
                <div className="searchIMg">
                    <Slider {...sliderSetting} className="slider single-item">
                        {
                            plantImagePath.length > 0 ?
                                    <div>
                                        <Link target="_blank" to={`/searchReplacement/${encryptedProductId}/detail/${encrypt(additives_plant_replacement_id)}`} >
                                         <S3PlantImage image={plantImagePath} className="wh-160"/>
                                        </Link>
                                        {
                                            plantImageName &&
                                            <div className="sliderOverlay">{plantImageName}</div>
                                        }
                                    </div>
                                :
                                <div>
                                    <Link target="_blank" to={`/searchReplacement/${encryptedProductId}/detail/${encrypt(additives_plant_replacement_id)}`} >
                                        <S3PlantImage src={Images.DefaultProduct} className="wh-160"/>
                                    </Link>
                                </div>
                        }
                    </Slider>
                </div>
                <div className="searchContent">
                    <h6 className="d-flex flex-wrap align-items-start">
                            <div className="col">
                                <span
                                      className="text-dark" >
                                  {checkAvailable(plantName)}
                                </span>
                            </div>
                            {/* {
                            productAdditiveReplacementData && productAdditiveReplacementData.additives_plant_replacement_id === additives_plant_replacement_id ?
                                <>
                                    <Tooltip title="Remove from List">
                                    <span className="addedInList cursor-pointer" onClick={()=> deleteReplacementToList(productAdditiveReplacementData.id)}>
                                        <img className="me-2 added-in-list" src={Images.AddedOutline}/>
                                        Added to list
                                    </span>
                                    </Tooltip>
                                </>
                                :
                                <>
                                <span className="addList cursor-pointer" onClick={()=> addReplacementToList(additives_plant_replacement_id)}>
                                    <img className="me-2" src={Images.PlusCircleOutlineSvg}/>
                                    Add to list
                                </span>
                                </>

                        } */}
                    </h6>
                    <div className="catagoryText">
                        <span>Part of Plant:</span> {checkAvailable(plantPartName)}
                    </div>
                    <div className="catagoryText">
                        <span>Form:</span> {checkAvailable("")}
                    </div>
                    <div className="catagoryText">
                        <span>Functionalities:</span> {checkAvailable(functionalityName)}
                    </div>
                    
                    <div className="tagBOx">
                        <span className="text-capitalize mx-200Ellipsis">{additiveName}</span>
                    </div>
                </div>
                <div className="contentRight">
                    <ul>
                        {/*<li><span>Match Score</span>{checkAvailable(match_score)}</li>*/}
                        <li><span>Viscosity</span>{checkAvailable(plantPhysicoViscosity)}</li>
                        {/*<li><span>HLB Score</span>{checkAvailable(hlb_score)}</li>*/}
                        <li><span>Smell</span>{checkAvailable(plantOrganoSmell)}</li>
                        <li><span>Flavour</span>{checkAvailable(plantOrganoFlavor)}</li>
                        <li><span>pH</span>{checkAvailable(plantPhysicoPh)}</li>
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