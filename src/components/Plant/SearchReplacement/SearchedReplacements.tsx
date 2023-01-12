import * as Images from '../../../assets/images';
import Slider from 'react-slick';
import React, { useState } from 'react';
import {
  encrypt,
  ReplacementRecordInterface,
  S3PlantImage,
} from '../../../helper';
import _ from 'lodash';
import { Link } from 'react-router-dom';
import { PlantImageInterface } from '../../../slices';
import { Tooltip } from '@mui/material';

const sliderSetting = {
  dots: true,
  infinite: true,
  speed: 500,
  fade: true,
  cssEase: 'linear',
};

interface SearchedReplacementProps {
  toggleFilters: VoidFunction;
  hideFilters: boolean;
  records: any[];
  search: (value: string) => void;
  encryptedProductId: any;
  addReplacementToList: Function;
  deleteReplacementToList: Function;
}
export const SearchedReplacements = (props: SearchedReplacementProps) => {
  const {
    toggleFilters,
    hideFilters,
    records,
    search,
    encryptedProductId,
    addReplacementToList,
    deleteReplacementToList,
  } = props;

  const [searchValue, setSearch] = useState<string>('');
  const [timeout, setTimeoutEvent] = useState<any>();

  const searchData = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { value } = e.target;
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
  };

  const handleSubmit = (event: React.MouseEvent<HTMLButtonElement>) => {
    event.preventDefault();
    if (timeout) {
      clearTimeout(timeout);
      setTimeoutEvent(null);
    }
    search(searchValue);
  };
  return(
    <>
      <div className="d-flex align-items-center justify-content-end  flex-wrap sticky_replacement_header">
          
          <div className="searchBoxNEw">
           
            <Link
              to={`/productDetail/${encryptedProductId}`}
              className="btn-primary"
            >
              Continue to Analysis
            </Link>
          </div>
        </div>
        <div className="d-flex align-items-center mb-3 flex-wrap">
          <h4 className=" col">
            <div className="filterHeading">
              <span
                className="cursor-pointer ToggleIcon"
                style={{ display: hideFilters ? 'block' : 'none' }}
                onClick={toggleFilters}
                aria-hidden="true"
              >
                <img className="me-2" src={Images.ToggleIconSvg} alt="" />
              </span>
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
              <button className="background-transparent" onClick={handleSubmit}>
                <img src={Images.SearchGreenSvg} className="search" alt="" />
              </button>
            </form>
            <Link
              to={`/productDetail/${encryptedProductId}`}
              className="btn-primary opacity-0"
            >
              Continue to Analysis
            </Link>
          </div>
        </div>
        {records && records.length > 0 ? (
          _.map(records, (record: ReplacementRecordInterface, key: number) => (
            <ReplacementSearchedBox
              addReplacementToList={addReplacementToList}
              encryptedProductId={encryptedProductId}
              deleteReplacementToList={deleteReplacementToList}
              {...record}
              key={key}
            />
          ))
        ) : (
          <>
            <div className="d-flex mt-5 d-flex justify-content-center align-items-center flex-wrap">
              <h2 className="">No results found</h2>
            </div>
          </>
        )}
    </>
  );
  
  // return (
  //   <>
  //     <div className="col searchRight">
  //       <div className="d-flex align-items-center mb-3 flex-wrap">
  //         <h4 className=" col">
  //           <div className="filterHeading">
  //             <span
  //               className="cursor-pointer ToggleIcon"
  //               style={{ display: hideFilters ? 'block' : 'none' }}
  //               onClick={toggleFilters}
  //               aria-hidden="true"
  //             >
  //               <img className="me-2" src={Images.ToggleIconSvg} alt="" />
  //             </span>
  //             Search Results ({records.length})
  //           </div>
  //         </h4>
  //         <div className="searchBoxNEw">
  //           <form className="search-replacement-form">
  //             <input
  //               type="text"
  //               name="search"
  //               value={searchValue}
  //               onChange={searchData}
  //               placeholder="Keyword Search"
  //             />
  //             <button className="background-transparent" onClick={handleSubmit}>
  //               <img src={Images.SearchGreenSvg} className="search" alt="" />
  //             </button>
  //           </form>
  //           <Link
  //             to={`/productDetail/${encryptedProductId}`}
  //             className="btn-primary"
  //           >
  //             Continue to Analysis
  //           </Link>
  //         </div>
  //       </div>
  //       {records && records.length > 0 ? (
  //         _.map(records, (record: ReplacementRecordInterface, key: number) => (
  //           <ReplacementSearchedBox
  //             addReplacementToList={addReplacementToList}
  //             encryptedProductId={encryptedProductId}
  //             deleteReplacementToList={deleteReplacementToList}
  //             {...record}
  //             key={key}
  //           />
  //         ))
  //       ) : (
  //         <>
  //           <div className="d-flex mt-5 d-flex justify-content-center align-items-center flex-wrap">
  //             <h2 className="">No results found</h2>
  //           </div>
  //         </>
  //       )}
  //     </div>
  //   </>
  // );
};

interface ReplacementSearchedBoxProps extends ReplacementRecordInterface {
  addReplacementToList: Function;
  deleteReplacementToList: Function;
  encryptedProductId: string;
}
const ReplacementSearchedBox = (props: ReplacementSearchedBoxProps) => {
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
    addReplacementToList,
    deleteReplacementToList,
    encryptedProductId,
    additives_plant_replacement_id,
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
                  <div
                  >
                    <S3PlantImage image={plantImage} className="wh-160" />
                  </div>
                  {/* {plantImage?.file_name && (
                    <div className="sliderOverlay">{plantImage?.file_name}</div>
                  )} */}
                </div>
              )
            )
          ) : (
            <div>
              <div
              >
                <S3PlantImage src={Images.DefaultProduct} className="wh-160" />
              </div>
            </div>
          )}
        </Slider>
      </div>
      <div className="searchContent">
        <h6 className="d-flex flex-wrap align-items-start">
          <div className="col">
            <div
            
              className="set-default-color"
            >
              {checkAvailable(plant_name)}
            </div>
          </div>
          {productAdditiveReplacementData &&
          productAdditiveReplacementData.additives_plant_replacement_id ===
            additives_plant_replacement_id ? (
            <>
              <Tooltip title="Remove from List">
                <span
                  className="addedInList cursor-pointer"
                  onClick={() =>
                    deleteReplacementToList(productAdditiveReplacementData.id)
                  }
                  aria-hidden="true"
                >
                  <img
                    className="me-2 added-in-list"
                    src={Images.AddedOutline}
                    alt=""
                  />
                  Added to list
                </span>
              </Tooltip>
            </>
          ) : (
            <>
              <span
                className="addList cursor-pointer"
                onClick={() =>
                  addReplacementToList(additives_plant_replacement_id)
                }
                aria-hidden="true"
              >
                <img
                  className="me-2"
                  src={Images.PlusCircleOutlineSvg}
                  alt=""
                />
                Add to list
              </span>
            </>
          )}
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

        <div className="tagBOx">
          {_.map(additive_names, (tag, key) => (
            <span key={key} className="text-capitalize mx-200Ellipsis">
              {tag}
            </span>
          ))}
        </div>
      </div>
      <div className="contentRight">
        <ul>
          {/*<li><span>Match Score</span>{checkAvailable(match_score)}</li>*/}
          {checkAvailable(viscosity) !== "N/A" && ["Thickener","Bulking agent"].includes(functionalities) && <li>
            <span>Viscosity</span>
            {checkAvailable(viscosity)}
          </li>}
          {/* {checkAvailable(ph_value) !== "N/A" && ["Emulsifier","Stabilizer", "Stabiliser","Antioxidant","Acidity regulator","Sweetener"].includes(functionalities) && 
          <li>
            <span>pH</span>
            {checkAvailable(ph_value)}
          </li>} */}
          <li>
            <span className='addTables1'>ph
              <Tooltip title="applied tool-tip">
                <i className="ms-2 fa-solid fa-circle-info align-items-center" />
              </Tooltip>
            </span>
            {checkAvailable(ph_value)}
          </li>
          {checkAvailable(freezingPointValue) !== "N/A" && ["Emulsifier","Stabilizer", "Stabiliser","Antioxidant","Acidity regulator","Thickener","Bulking agent","Sweetener"].includes(functionalities) &&
          <li>
          <span>Freezing Point</span>
          {checkAvailable(freezingPointValue)}
        </li>}
          {checkAvailable(hlb_score) !== "N/A" && ["Emulsifier"].includes(functionalities) &&<li><span>HLB</span>{checkAvailable(hlb_score)}</li>}
          {checkAvailable(zetaPotentialValue) !== "N/A" && ["Emulsifier"].includes(functionalities) && <li><span>Zeta Potential</span>{checkAvailable(zetaPotentialValue)}</li>}
          {checkAvailable(whcValue) !== "N/A" && ["Thickener","Bulking agent", "Stabilizer", "Stabiliser"].includes(functionalities) && <li><span>WHC</span>{checkAvailable(whcValue)}</li>}
          {checkAvailable(ohcValue) !== "N/A" && ["Thickener","Bulking agent"].includes(functionalities) && <li><span>OHC</span>{checkAvailable(ohcValue)}</li>}
          {checkAvailable(emulsionCapacityValue) !== "N/A" && ["Emulsifier"].includes(functionalities) && <li><span>Emulsion Capacity</span>{checkAvailable(emulsionCapacityValue)}</li>}
          {checkAvailable(emulsionStabilityValue) !== "N/A" && ["Emulsifier", "Stabilizer", "Stabiliser"].includes(functionalities) && <li><span>Emulsion Stability</span>{checkAvailable(emulsionStabilityValue)}</li>}
          {checkAvailable(antioxidantActivityValue) !== "N/A" && ["Antioxidant"].includes(functionalities) && <li><span>Antioxidant Activity</span>{checkAvailable(antioxidantActivityValue)}</li>}
          {/* {["Acidity regulator"].includes(functionalities) && <li><span>Titrable Acidity</span>{checkAvailable(titrableAcidityValue)}</li>} */}
          {checkAvailable(relativeSweetnessValue) !== "N/A" && ["Sweetener"].includes(functionalities) && <li><span>Relative Sweetness</span>{checkAvailable(relativeSweetnessValue)}</li>}
          {checkAvailable(glycemixIndexValue) !== "N/A" && ["Sweetener"].includes(functionalities) && <li><span>Glycemic Index</span>{checkAvailable(glycemixIndexValue)}</li>}
          {/* <li>
            <span>Smell</span>
            {checkAvailable(smell)}
          </li>
          <li>
            <span>Flavour</span>
            {checkAvailable(flavour)}
          </li> */}
          {/*<li><span>Nutritional Score</span>{checkAvailable(nutritional_score)}</li>*/}
          {/*<li><span>Shelf Life Score</span>{checkAvailable(shelf_life_score)}</li>*/}
          {/*<li><span>Sustainability Score</span>{checkAvailable(sustainability_score)}</li>*/}
        </ul>
      </div>
    </div>
  );
};

function checkAvailable(value: any) {
  if(typeof(value) === "number"){
    return value && value.toString().length > 0 ? value : 'N/A';
  }else{
    return value && value.length > 0 ? value : 'N/A';
  }
}
