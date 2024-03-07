import _ from 'lodash';
import * as Images from '../../../assets/images';
import { Camelize, CommonView, Loader, ReplacementRecordInterface, S3PlantImage, checkAvailable } from "../../../helper"
import { Link } from 'react-router-dom';
import { useEffect, useState } from 'react';
import Slider from 'react-slick';
import { Tooltip } from '@mui/material';
import { PlantImageInterface } from '../../../slices';
import { urlStateInterface } from '../../../Pages/Plant';
import { useAppSelector } from '../../../hooks';

const sliderSetting = {
    dots: true,
    infinite: true,
    speed: 500,
    fade: true,
    cssEase: 'linear',
};

interface SearchedPlantPreparationProps {
    records: any[];
    search: (value: string) => void;
    encryptedProductId: any;
    loading?: boolean,
    handleLinkToIngredient?: (plantName: string, plant_extraction_id: number, functionalities: any[]) => void;
    searched_additive_name: string;
    searched_data: urlStateInterface;
}

export const SearchedPlantPreparation = (props: SearchedPlantPreparationProps) => {
    const {
        loading,
        search,
        records,
        encryptedProductId,
        searched_additive_name,
        searched_data,
        handleLinkToIngredient
    } = props;
    const [searchValue, setSearch] = useState<string>(searched_additive_name);
    const [timeout, setTimeoutEvent] = useState<any>();
    const [isTyping, setIsTyping] = useState(0);
    const additiveList = useAppSelector((state) => state.searchReplacement.productAdditives
    )
    const searchData = (e: any) => {
        const { value } = e.target;
        if (isTyping) {
            clearTimeout(isTyping);
        }
        setSearch(value);
        setIsTyping(():any =>
            setTimeout(():any => {
                search(value);
            }, 1000)
        );

    };

    const handleSubmit = (event: React.MouseEvent<HTMLButtonElement>) => {
        event.preventDefault();
        // if (timeout) {
        //     clearTimeout(timeout);
        //     setTimeoutEvent(null);
        // }
        search(searchValue);
    };

    return (
        <>
            {loading ? (<Loader loading={loading} />) : (
                <>
                    <div className="d-flex align-items-center mb-3 flex-wrap">
                        <h4 className=" col">
                            <div className="filterHeading">
                                Search Results ({records.length})
                            </div>
                        </h4>
                        <div className="searchBoxNEw">
                            <form className="search-replacement-form">
                                <input
                                    type="text"
                                    name="search"
                                    value={searchValue}
                                    onChange={searchData}
                                    placeholder="Keyword Search"
                                />
                                <button className="search-btn background-transparent" disabled={!searchValue} onClick={handleSubmit}>
                                    <img src={Images.SearchGreenSvg} className="" alt="" />
                                </button>
                            </form>
                        </div>
                    </div>
                    {records && records.length > 0 ? (
                        _.map(records, (record: ReplacementRecordInterface, key: number) => {
                            return (
                                <>
                                    <PlantPreparationSearchedCard
                                        encryptedProductId={encryptedProductId}
                                        handleLinkToIngredient={handleLinkToIngredient}
                                        searched_data={searched_data}
                                        {...record}
                                        key={key}
                                    />
                                </>

                            )
                        })
                    ) : (
                        <>
                            <div className="d-flex mt-5 d-flex justify-content-center align-items-center flex-wrap">
                                <h2 className="">No results found</h2>
                            </div>
                        </>
                    )}
                </>
            )}
        </>
    )
}

interface PlantPreparationSearchedCardProps extends ReplacementRecordInterface {
    handleLinkToIngredient?: (plantName: string, plant_extraction_id: number, functionalities: any[]) => void;
    encryptedProductId: string;
    searched_data: urlStateInterface;
}

const PlantPreparationSearchedCard = (props: PlantPreparationSearchedCardProps) => {
    const {
        plant_id,
        geo_area,
        viscosity,
        smell,
        plant_name,
        plant_form,
        ph_value,
        plant_part_names,
        functionalities,
        plant_functionalities,
        nutritional_score,
        match_score,
        hlb_score,
        emulsionCapacityValue,
        emulsionStabilityValue,
        freezingPointValue,
        zetaPotentialValue,
        whcValue,
        ohcValue,
        antioxidantActivityValue,
        titrableAcidityValue,
        relativeSweetnessValue,
        glycemixIndexValue,
        shelf_life_score,
        sustainability_score,
        additive_names,
        plant_images,
        flavour,
        plant_extraction_id,
        productAdditiveReplacementData,
        encryptedProductId,
        additives_plant_replacement_id,
        product_category_names,
        food_category_names,
        ingredientsList,
        searched_data,
        titrable_acidity,
        chelating_activity,
        handleLinkToIngredient
    } = props;

    return (
        <div className="SearchBox">
            <div className="searchIMg">
                <Slider {...sliderSetting} className="slider single-item">
                    {plant_images && plant_images.length > 0 ? (
                        _.map(
                            plant_images,
                            (plantImage: PlantImageInterface, key: number) => (
                                <div key={key}>
                                    <div>
                                        <S3PlantImage image={plantImage} className="wh-160" />
                                    </div>
                                </div>
                            )
                        )
                    ) : (
                        <div>
                            <div>
                                <S3PlantImage src={Images.DefaultProduct} className="wh-160" />
                            </div>
                        </div>
                    )}
                </Slider>
            </div>

            <div className="searchContent">
                <h6 className="d-flex flex-wrap align-items-start">
                    <div className="col">
                        <div className="set-default-color">
                            {checkAvailable(plant_name)}
                        </div>
                    </div>

                    <span
                        className="addList cursor-pointer"
                        onClick={() => handleLinkToIngredient && handleLinkToIngredient(Camelize(plant_name), plant_extraction_id, plant_functionalities)}
                        aria-hidden="true"
                    >
                        <img
                            className="me-2"
                            src={Images.PlusCircleOutlineSvg}
                            alt=""
                        />
                        Link to ingredients
                    </span>
                </h6>

                <div className="catagoryText">
                    <span>Part of Plant:</span> {checkAvailable(plant_part_names)}
                </div>
                <div className="catagoryText">
                    <span>Form:</span> {checkAvailable(plant_form)}
                </div>
                <div className="catagoryText">
                    <span>Functionalities:</span> {checkAvailable(
                        plant_functionalities
                            .map((plant_functionality) => plant_functionality?.functionality?.functionality_name).join(', ')
                    )}
                </div>
            </div>
            <div className="contentRight">
                <ul>

                    <CommonView value={viscosity}
                        title={'Viscosity'}
                        params={'viscosity'}
                        functionalities={["Thickener", "Bulking agent"]}
                        functionality={functionalities} />

                    <CommonView value={ph_value}
                        title={'pH'}
                        params={'pH'}
                        functionalities={["Emulsifier", "Stabilizer", "Stabiliser", "Antioxidant", "Acidity regulator", "Sweetener"]}
                        functionality={functionalities} />

                    <CommonView value={freezingPointValue}
                        title={'Freezing Point'}
                        params={'freezingPoint'}
                        functionalities={["Emulsifier", "Stabilizer", "Stabiliser", "Antioxidant", "Acidity regulator", "Thickener", "Bulking agent", "Sweetener"]}
                        functionality={functionalities} />

                    <CommonView value={hlb_score}
                        title={'HLB'}
                        params={'hlb'}
                        functionalities={["Emulsifier"]}
                        functionality={functionalities} />

                    <CommonView value={zetaPotentialValue}
                        title={'Zeta Potential'}
                        params={'zetaPotential'}
                        functionalities={["Emulsifier"]}
                        functionality={functionalities} />

                    <CommonView value={whcValue}
                        title={'WHC'}
                        params={'whc'}
                        functionalities={["Thickener", "Bulking agent", "Stabilizer", "Stabiliser"]}
                        functionality={functionalities} />

                    <CommonView value={ohcValue}
                        title={'OHC'}
                        params={'ohc'}
                        functionalities={["Thickener", "Bulking agent"]}
                        functionality={functionalities} />

                    <CommonView value={emulsionCapacityValue}
                        title={'Emulsion Capacity'}
                        params={'emulsionCapacity'}
                        functionalities={["Emulsifier"]}
                        functionality={functionalities} />

                    <CommonView value={emulsionStabilityValue}
                        title={'Emulsion Stability'}
                        params={'emulsionStability'}
                        functionalities={["Emulsifier", "Stabilizer", "Stabiliser"]}
                        functionality={functionalities} />

                    <CommonView value={antioxidantActivityValue}
                        title={'Antioxidant Activity'}
                        params={'emulsionStability'}
                        functionalities={["Antioxidant"]}
                        functionality={functionalities} />

                    <CommonView value={relativeSweetnessValue}
                        title={'Relative Sweetness'}
                        params={'relativeSweetness'}
                        functionalities={["Sweetener"]}
                        functionality={functionalities} />

                    <CommonView value={glycemixIndexValue}
                        title={'Glycemic Index'}
                        params={'glycemixIndex'}
                        functionalities={["Sweetener"]}
                        functionality={functionalities} />

                    <CommonView value={titrable_acidity}
                        title={'Titrable Acidity'}
                        params={'titrable_acidity'}
                        functionalities={["Emulsifier", "Stabilizer", "Stabiliser", "Antioxidant", "Acidity regulator", "Sweetener"]}
                        functionality={functionalities} />    

                    <CommonView value={chelating_activity}
                        title={'Chelating Acidity'}
                        params={'chelating_activity'}
                        functionalities={["Emulsifier", "Stabilizer", "Stabiliser", "Antioxidant", "Acidity regulator", "Sweetener"]}
                        functionality={functionalities} />      

                </ul>
            </div>
        </div>
    );
}

