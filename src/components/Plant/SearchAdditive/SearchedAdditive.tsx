import _ from 'lodash';
import * as Images from '../../../assets/images';
import { useEffect, useState } from 'react';
import { Camelize, CommonView, Loader, AdditiveRecordInterface, S3PlantImage, checkAvailable } from "../../../helper"
import Slider from 'react-slick';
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

interface SearchedAdditiveProps {
    records: any[];
    search: (value: string) => void;
    encryptedProductId: any;
    loading?: boolean,
    handleLinkToIngredient?: (plantName: string, plant_extraction_id: number, functionalities: any[]) => void;
    searched_additive_name: string;
    searched_data: urlStateInterface;
}

export const SearchedAdditive = (props: SearchedAdditiveProps) => {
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
                        _.map(records, (record: AdditiveRecordInterface, key: number) => {
                            return (
                                <>
                                    <AdditiveSearchedCard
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

interface AdditiveSearchedCardProps extends AdditiveRecordInterface {
    handleLinkToIngredient?: (additive_name: string, additive_id: number,user_product_additive_id:number) => void;
    encryptedProductId: string;
    searched_data: urlStateInterface;
}

const AdditiveSearchedCard = (props: AdditiveSearchedCardProps) => {
    const {
        additive_id,
        additive_name,
        enumber,
        additive_functionality,
        handleLinkToIngredient
    } = props;

    return (
        <div className="SearchBox">
            <div className="searchIMg">
                <Slider {...sliderSetting} className="slider single-item">
                    <div>
                        <div>
                          <S3PlantImage src={Images.DefaultProduct} className="wh-160" />
                        </div>
                    </div>
                </Slider>
            </div>

            <div className="searchContent">
                <h6 className="d-flex flex-wrap align-items-start">
                    <div className="col">
                        <div className="set-default-color">
                            {checkAvailable(additive_name)}
                        </div>
                    </div>

                    <span
                        className="addList cursor-pointer"
                        onClick={() => handleLinkToIngredient && handleLinkToIngredient(Camelize(additive_name), additive_id,props.searched_data.user_product_additive_id)}
                        aria-hidden="true"
                    >
                        <img
                            className="me-2"
                            src={Images.PlusCircleOutlineSvg}
                            alt=""
                        />
                        Link Additive to ingredients
                    </span>
                </h6>

                <div className="catagoryText">
                    <span>E-Number :</span>{checkAvailable(enumber)}
                </div>
                <div className="catagoryText">
                    <span>Functionality:</span> {checkAvailable(additive_functionality)}
                </div>
            </div>
        </div>
    );
}

