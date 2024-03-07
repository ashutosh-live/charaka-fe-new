import * as Images from '../../../assets/images';
import Slider from 'react-slick';
import React, { useState, useEffect } from 'react';
import {
  Camelize,
  encrypt,
  functionalityRangeParams,
  Loader,
  ReplacementRecordInterface,
  S3PlantImage,
} from '../../../helper';
import _, { isNaN } from 'lodash';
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
  searchIngredients?: string,
  ingredientsList?: boolean,
  loading?: boolean,
  linkIngredient?: Function | undefined;

}
export const SearchedReplacements = (props: SearchedReplacementProps) => {
  const {
    toggleFilters,
    hideFilters,
    records,
    search,
    encryptedProductId,
    addReplacementToList,
    linkIngredient,
    deleteReplacementToList,
    searchIngredients,
    ingredientsList,
    loading
  } = props;

  const [searchValue, setSearch] = useState<string>('');
  const [timeout, setTimeoutEvent] = useState<any>();
  useEffect(() => {
    if (searchIngredients !== undefined) {
      setSearch(searchIngredients)
    }
  }, [searchIngredients])
  const searchData = (e: any) => {
    const { value } = e.target;
    if (e.keyCode === 13) {
      if (timeout) {
        clearTimeout(timeout);
        setTimeoutEvent(null);
      }
      search(value);
      // if (searchValue.length < value.length) {
      //   setTimeoutEvent(setTimeout(() => search(value), 3000));
      // } else {
      //   search(value);
      // }
    }
    if (!value.length) {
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
  return (
    <>
      {loading ? (<Loader loading={loading} />) : (
        <>
          <div className="d-flex align-items-center justify-content-end  flex-wrap sticky_replacement_header">
            {
              ingredientsList ? '' : (
                <div className="searchBoxNEw">
                  <Link
                    to={`/productDetail/${encryptedProductId}`}
                    className="btn-primary"
                  >
                    Continue to Analysis
                  </Link>
                </div>
              )
            }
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
                <button className="search-btn background-transparent" disabled={!searchValue} onClick={handleSubmit}>
                  <img src={Images.SearchGreenSvg} className="" alt="" />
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
              <>

                <ReplacementSearchedBox
                  addReplacementToList={addReplacementToList}
                  encryptedProductId={encryptedProductId}
                  deleteReplacementToList={deleteReplacementToList}
                  ingredientsList={ingredientsList}
                  linkIngredient={linkIngredient}
                  {...record}
                  key={key}
                />
              </>

            ))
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
  linkIngredient?: Function | undefined;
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
    product_category_names,
    food_category_names,
    ingredientsList,
    linkIngredient,
    moisture,
    density,
    boiling_point,
    least_gelation_concentration,
    mic_mlc_microbial,
    foam_ability,
    titrable_acidity,
    chelating_activity,
    foam_capacity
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
              {
                ingredientsList ? '' : (<>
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
                </>)
              }

            </>
          ) : (
            <>
              {
                ingredientsList ? (<>

                  <span
                    className="addList cursor-pointer"
                    onClick={() => linkIngredient && linkIngredient(additives_plant_replacement_id, Camelize(plant_name), plant_extraction_id)}
                    aria-hidden="true"
                  >
                    <img
                      className="me-2"
                      src={Images.PlusCircleOutlineSvg}
                      alt=""
                    />
                    Link to ingredients
                  </span>

                </>) : (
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
                )
              }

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

          {(additive_names?.length || product_category_names?.length || food_category_names?.length) ? _.map([...additive_names, ...product_category_names, ...food_category_names], (tag, key) => (
            <span key={key} className="text-capitalize mx-200Ellipsis me-2">
              {tag}
            </span>
          )) : ''}
        </div>
      </div>
      <div className="contentRight">
        <ul>
          <CommonView value={viscosity}
            title={'Viscosity'}
            params={'viscosity'}
            functionalities={["Thickener", "Bulking agent", "Sweetener", "Glazing Agent", "Foaming Agent", "Antifoaming Agent", "Raising Agent", "Flavor Enhancer", "Color", "Carrier", "Color Retention Agent", "Sequestrant", "Firming Agent", "Humectant"]}
            functionality={functionalities} />

          <CommonView value={ph_value}
            title={'pH'}
            params={'pH'}
            functionalities={["Thickener", "Emulsifier", "Stabilizer", "Stabiliser", "Antioxidant", "Acidity regulator", "Sweetener", "Preservative", "Bleaching Agent", "Emulsifying Salt", "Glazing Agent", "Foaming Agent", "Antifoaming Agent", "Raising Agent", "Flavor Enhancer", "Color", "Carrier", "Color Retention Agent", "Sequestrant", "Firming Agent", "Humectant", "Packaging Gas", "Anticaking", "Gelling Agent", "Carbonating Agent", "Propellent"]}
            functionality={functionalities} />

          <CommonView value={freezingPointValue}
            title={'Freezing Point'}
            params={'freezingPoint'}
            functionalities={["Emulsifier", "Stabilizer", "Stabiliser", "Antioxidant", "Acidity regulator", "Thickener", "Bulking agent", "Sweetener", "Preservative", "Bleaching Agent", "Glazing Agent", "Foaming Agent", "Antifoaming Agent", "Raising Agent", "Flavor Enhancer", "Color", "Carrier", "Color Retention Agent", "Sequestrant", "Firming Agent", "Humectant"]}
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
            title={'Water Holding Capacity'}
            params={'whc'}
            functionalities={["Thickener", "Bulking agent", "Stabilizer", "Stabiliser", "Gelling Agent"]}
            functionality={functionalities} />

          <CommonView value={ohcValue}
            title={'Oil Holding Capacity'}
            params={'ohc'}
            functionalities={["Thickener", "Bulking agent", "Stabilizer", "Stabiliser", "Gelling Agent"]}
            functionality={functionalities} />

          <CommonView value={emulsionCapacityValue}
            title={'Emulsion Capacity'}
            params={'emulsionCapacity'}
            functionalities={["Emulsifier", "Emulsifying Salt"]}
            functionality={functionalities} />

          <CommonView value={emulsionStabilityValue}
            title={'Emulsion Stability'}
            params={'emulsionStability'}
            functionalities={["Emulsifier", "Stabilizer", "Stabiliser", "Emulsifying Salt"]}
            functionality={functionalities} />

          <CommonView value={antioxidantActivityValue}
            title={'Antioxidant Activity'}
            params={'antioxidantActivity'}
            functionalities={["Antioxidant", "Sequestrant"]}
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

          <CommonView value={moisture}
            title={'Moisture'}
            params={'moisture'}
            functionalities={["Emulsifier", "Acidity regulator", "Antioxidant", "Sweetener", "Thickener", "Stabilizer", "Stabiliser", "Preservative", "Bleaching Agent", "Emulsifying Salt", "Glazing Agent", "Foaming Agent", "Antifoaming Agent", "Raising Agent", "Flavor Enhancer", "Color", "Carrier", "Color Retention Agent", "Sequestrant", "Firming Agent", "Humectant", "Packaging Gas", "Anticaking", "Gelling Agent", "Carbonating Agent", "Propellent"]}
            functionality={functionalities} />

          <CommonView value={density}
            title={'Density'}
            params={'density'}
            functionalities={["Acidity regulator", "Antioxidant", "Sweetener", "Preservative", "Bleaching Agent", "Glazing Agent", "Foaming Agent", "Antifoaming Agent", "Raising Agent", "Flavor Enhancer", "Color", "Carrier", "Color Retention Agent", "Sequestrant", "Firming Agent", "Humectant", "Anticaking", "Gelling Agent", "Carbonating Agent", "Propellent"]}
            functionality={functionalities} />

          <CommonView value={boiling_point}
            title={'Boiling Point'}
            params={'boiling_point'}
            functionalities={["Glazing Agent", "Antifoaming Agent"]}
            functionality={functionalities} />

          <CommonView value={least_gelation_concentration}
            title={'Least Gelation Concentration'}
            params={'least_gelation_concentration'}
            functionalities={["Gelling Agent"]}
            functionality={functionalities} />

          <CommonView value={mic_mlc_microbial}
            title={'MIC/MLC Microbial'}
            params={'mic_mlc_microbial'}
            functionalities={["Preservative"]}
            functionality={functionalities} />

          <CommonView value={foam_ability}
            title={'Foaming Ability'}
            params={'foam_ability'}
            functionalities={["Foaming Agent"]}
            functionality={functionalities} />

          <CommonView value={foam_capacity}
            title={'Foaming Capacity'}
            params={'foam_capacity'}
            functionalities={["Foaming Agent"]}
            functionality={functionalities} />

          <CommonView value={titrable_acidity}
            title={'Titrable Acidity'}
            params={'titrable_acidity'}
            functionalities={["Acidity regulator", "Sequestrant",]}
            functionality={functionalities} />      

          <CommonView value={chelating_activity}
            title={'Chelating Acidity'}
            params={'chelating_activity'}
            functionalities={["Acidity regulator", "Sequestrant",]}
            functionality={functionalities} />   
        </ul>
      </div>
    </div>
  );
};


interface CommonViewInterface {
  title: string;
  params: string;
  value: number;
  functionality: string;
  functionalities: string[];
}


const CommonView = (props: CommonViewInterface) => {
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
  value: number;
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

function checkAvailable(value: any) {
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