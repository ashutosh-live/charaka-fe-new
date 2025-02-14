import {  MessageAlertDiv } from '../../helper';
import React, { ChangeEvent, useEffect, useState } from 'react';
import * as Images from '../../assets/images';
import {  pushAlertMessage } from '../../slices';
import { useAppDispatch, useAppSelector } from '../../hooks';
import TinyMCEEditor from '../Editor';
import Select, {
  MultipleSelect,
  ReactMultiSelectInterface,
  ReactSelectInterface,
} from '../Select';
import { useSelector } from 'react-redux';
import _ from 'lodash';
import {  setReplacementGroupDataFunc } from './EditProductFormulation';
import { textAlign } from 'html2canvas/dist/types/css/property-descriptors/text-align';
import { UpdateLabSampleById } from '../../services/plants';
type Props = {
  filteredData: any;
  productId: number;
  productAdditivePicklist: [] | any;
  productAdditve: [] | any;
  replacementGroupList: [];
  productTeamMemberList: [] | any;
  productKPIList: [] | any;
  filterBaseFormultion: [] | any;
  filterPlantBasedIngredients: [] | any;
  isEdit: boolean;
  isAddFormulationOpen: boolean;
  setEditFormulation: any;
  setIsAddFormulationOpen: any;
  setGroupIdsData: any;
  groupIdsData: any;
  setAdditivePlantReplacementIds: any;
  setAdditiveIds: any;
  userProductadditiveIds: any;
  setFormulationAdditiveIds: any;
  additiveProductIds: any;
  setBaseProductFormulationIds: any;
  baseProductFormulationIds: any;
  additivePlantReplacementIds: any;
  kpiDataProp: any
  setkpiDataProp: any;
  nextStep:boolean;
  setNextStep:any;
  calculate:string |number,
  setTotalWeights:any;
  totalWeight:any;
  setTotalWeight:any;
  replacementGroupData:any;
  setReplacementGroupData:any;
  handleCreateFormulation:(replacementGroupData: any) => void;
  isOpenAddModal:boolean
  productData: any;
  productVersionsData: any;
  productKpiData: any
};
export type TotalWeight = {
  id: any;
  weight: string;
};
interface LabSample {
  lab_sample_id: number;
  status: number;
  labSamples: {
    sample_name: string;
    sample_no: string;
  }[];
}
interface JsonDataInterface {
  [key: string]: {
    checked: boolean;
    weight: string | number;
    measurement_type: string;
    percent: string;
  };
}
interface totalWeightInterface {
  id: number,
  weight: string
}


const filterNullPercentage = (groupdIds: any) => {
  for (const groupId in groupdIds) {
    const group = groupdIds[groupId];

    if (group.checked === true && (!group.percent || group.percent === null)) {
      delete groupdIds[groupId];
    }
  }
  return groupdIds;
};
const filterNullWeight = (groupdIds: any) => {
  for (const groupId in groupdIds) {
    const group = groupdIds[groupId];

    if (group.checked === true && (!group.weight || group.weight === null)) {
      delete groupdIds[groupId];
    }
  }
  return groupdIds;
};

const calulatePercentage = (groupdIds: JsonDataInterface, totalWeight: number) => {
  for (const groupId in groupdIds) {
    if (groupdIds.hasOwnProperty(groupId)) {
      const group = groupdIds[groupId];
      const weight = parseFloat(group.weight);
      if (!isNaN(weight)) {
        const percentage = ((weight / totalWeight) * 100).toFixed(2);
        group.percent = percentage + '%';
      }
    }
  }

  return groupdIds;
};


const AddProductFormulation = (props: Props) => {
  const dispatch = useAppDispatch();
  const {
    isAddFormulationOpen,
    filteredData,
    productId,
    productAdditivePicklist,
    productAdditve,
    replacementGroupList,
    productTeamMemberList,
    productKPIList,
    filterBaseFormultion,
    filterPlantBasedIngredients,
    isEdit,
    setEditFormulation,
    setIsAddFormulationOpen,
    setGroupIdsData ,
    groupIdsData,
    setAdditiveIds,
    userProductadditiveIds,
    setFormulationAdditiveIds,
    additiveProductIds,
    setBaseProductFormulationIds,
    baseProductFormulationIds,
    additivePlantReplacementIds,
    setAdditivePlantReplacementIds,
    kpiDataProp,
    setkpiDataProp,
    nextStep,
    setNextStep,
    calculate,
    setTotalWeights,
    totalWeight,
    setTotalWeight,
    replacementGroupData,
    setReplacementGroupData,
    handleCreateFormulation,
    isOpenAddModal,
    productData,
    productVersionsData,
  } = props;


  const [objectiveAndInference, setObjectiveAndInference ] = useState({
    objective:kpiDataProp?.objective,
    inference:kpiDataProp?.inference
  })

 
  const { alerts } = useSelector((state: any) => state.alerts);
  // const [totalWeight, setTotalWeight] = useState<TotalWeight[]>([]);
  const [selectedOption, setSelectedOption] = useState('weight');
  const [toggle, setToggle] = useState<any>();
  const [errorMessage, setErrorMessage] = useState<string>('');

  const [alertShow, setAlertShow] = useState<boolean>(true);

  const [state, setState] = useState({ comment: '', commentError: '' });

  const [searchValue, setSearchValue] = useState<string>('');
  const [selectedTab, setSelectedTab] = useState<string>('');

  const [varientsList, setVarientList] = useState<any[]>([]);
  const [flavorsList, setFlavorsList] = useState<any[]>([]);

  useEffect(()=>{
    getProductVarients(Number(productData?.food_category_id))  
  }, [])

  const getProductVarients = (foodCategoryId:number, productCategoryId?:number)=>{
    if (productVersionsData?.data?.length && Number.isInteger(foodCategoryId) ){
      let varientList:any = []
      productVersionsData?.data?.forEach((version:any)=>{
        if (version?.food_category_id == foodCategoryId ){
           const data = {
            "label": version?.varient_name,
            "value": version?.varient_id,
           }
           let flag = false;
           varientList?.forEach((ele:any)=>{
            if (ele?.value == version?.varient_id){
              flag = true
            }
           })

           if (flag == false){
             varientList.push(data);
           }
        }
      })
      setVarientList(varientList)
    }
  }

  const getProductFlavors = (varient:number) => {
    if (productVersionsData?.data?.length && Number.isInteger(productData?.food_category_id) &&  Number.isInteger(varient)){
      let flavorList:any = []
      productVersionsData?.data?.forEach((version:any)=>{
        if(version.varient_id==29){
        }
        if (version?.food_category_id == productData?.food_category_id && version?.product_category_id
          == productData?.product_versions?.lookup_product_category_id
          && version?.varient_id == varient){
           const data = {
            "label": version?.flavor_name,
            "value": version?.flavor_id,
          }

          flavorList.push(data);
        }
      })
      setFlavorsList(flavorList)
    }
  }

  const handleSearchInputChange = (e:ChangeEvent<HTMLInputElement>) => {
    setSearchValue(e.target.value);
  };

  const filterValues =(selectedTab:string ,labelName:string,idsData:any,searchInput:string,id:number)=>{
    return(
     selectedTab === 'selected' ?(labelName.toLowerCase().includes(searchInput) && idsData[id]?.checked === true) :
     labelName.toLowerCase().includes(searchInput)
    )
   }
   const filterNonReplaceValues = (plant_extraction_id: number, selectedTab: string, labelName: string, idsData: any, searchInput: string, id: number) => {

    return (
      selectedTab === 'selected' ?
        (!(plant_extraction_id) && labelName.toLowerCase().includes(searchInput) && idsData[id]?.checked === true) :
        !(plant_extraction_id) && labelName.toLowerCase().includes(searchInput));
  }

  const formulationData = {
    groupIds: groupIdsData,
    additivePlantReplacementIds: additivePlantReplacementIds,
    userProductadditiveIds: userProductadditiveIds,
    additiveProductIds: additiveProductIds,
    baseProductFormulationIds: baseProductFormulationIds,
  };

  
  const selectedProductFormulationIds = useAppSelector((state)=>state.product.SelectedProductFormulationsIds);

  useEffect(() => {
    if (totalWeight) {
      const calculateWeight = totalWeight.reduce(
        (accumulator:any, currentValue:any) => {
          if (currentValue?.weight !== null && currentValue?.weight !== '') {
            return accumulator + Number(currentValue?.weight);
          } else {
            return accumulator;
          }
        },
        0
      );
      const finalResult = [];
      const copy = [...totalWeight];
      copy.forEach((el) => {
        if (el.weight !== '') {
          const data = (parseInt(el.weight, 10) * 100) / calculateWeight;
          finalResult.push(data);
        }
      });
      const updateValueGroupIds = calulatePercentage(
        groupIdsData,
        calculateWeight
      );
      setGroupIdsData(updateValueGroupIds);
      const updateuserProductadditiveIds = calulatePercentage(
        userProductadditiveIds,
        calculateWeight
      );
      setAdditiveIds(updateuserProductadditiveIds);
      const updateadditivePlantReplacementIds = calulatePercentage(
        additivePlantReplacementIds,
        calculateWeight
      );
      setAdditivePlantReplacementIds(updateadditivePlantReplacementIds);
      const updateAdditiveIds = calulatePercentage(
        additiveProductIds,
        calculateWeight
      );
      setFormulationAdditiveIds(updateAdditiveIds);
      const updateBaseProductFormulation = calulatePercentage(
        baseProductFormulationIds,
        calculateWeight
      );
      setBaseProductFormulationIds(updateBaseProductFormulation);
      setTotalWeights(calculateWeight);
    }
  }, [totalWeight]);

  const handleSelectProp = (e: ReactSelectInterface) => {
    const { name, value } = e.target;
    // setkpiDataProp({ ...kpiDataProp, [name]: value });
    setkpiDataProp((prevState:any) => {
      const updatedData = { ...prevState, [name]: value };
      
      if (name === "varient") {
        updatedData["flavor"] = "";
        getProductFlavors(Number(value))
        updatedData["kpis"] = [];
      }
      else if (name == "flavor"){          
        updatedData["kpis"] = KPIListOptions.filter((option : any) => option.user_product_flavor_id == value);
      }
    return updatedData;
  });
  };

  function htmlToText(html:string) {
    var doc = new DOMParser().parseFromString(html, "text/html");
    return doc.body.textContent || "";
  }

  const handleTextAreaInput = (e:any, name:string) => {
    setObjectiveAndInference({...objectiveAndInference, [name]:e})
    setkpiDataProp({...kpiDataProp, [name]: e })
  }
  const resetSelectError = (name: string) => {
    setkpiDataProp((prevState: any) => ({
      ...prevState,
      [`${name}Error`]: ``,
    }));
  };
  const checkValidation = (name: string) => {
    if (!kpiDataProp[name] || kpiDataProp[name] === '') {
      setkpiDataProp((prevState: any) => ({
        ...prevState,
        [`${name}Error`]: `kpi.${name}Error`,
      }));
    }
  };
  const changeEvent = (event: any) => {
    const kpis = event.target.value;
    const selectedKPIs = kpis.map(kpi =>{
      const varientIdAndValue = kpi.id?.split('-')?.map(id => id == "null" ? null : parseInt(id)) ?? []; 
      kpi.user_product_variant_id = varientIdAndValue[0] ?? null;
      kpi.value = varientIdAndValue[1] ?? null;
      kpi.user_product_kpi_id = varientIdAndValue[2] ?? null;
      return kpi;
    })
    setkpiDataProp({
      ...kpiDataProp,
      kpis: selectedKPIs,
      kpisError: selectedKPIs.length ? '' : 'kpi.kpisError',
    });
  }; 

  const changeEventKPIVarient = (event: ReactSelectInterface) => {
    const { value } = event.target;
    const filteredKPIs = value ? KPIListOptions.filter((kpiItem) => kpiItem?.user_product_variant_id == value) : '';
    setkpiDataProp((prevProps: any) => ({
      ...prevProps,
      kpiVarient: value,
      kpis: filteredKPIs,
      kpisError: value ? '' : 'kpi.kpisError',
    }));
  };

  const handleGroup = (
    event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    if (event.currentTarget.value.trim() == '') {
      setReplacementGroupData({
        ...replacementGroupData,
        [event.currentTarget.name]: '',
      });
    } else {
      setReplacementGroupData({
        ...replacementGroupData,
        [event.currentTarget.name]: event.currentTarget.value,
      });
    }
  };

  const onChangeCheckBox = (
    event: React.ChangeEvent<HTMLInputElement>,
    additive_id?: any
  ) => {
    const { value: groupDataId } = event.currentTarget;
    if (event.currentTarget.name === 'group_ids') {
      if (groupIdsData[groupDataId]) {
        const { [groupDataId]: removeKey, ...updatedGroupData } = groupIdsData;
        setGroupIdsData(updatedGroupData);
        formulationData.groupIds = updatedGroupData;

        const cloned = [...totalWeight];
        const findIndex = cloned.findIndex((el) => el.id == groupDataId);
        if (findIndex !== -1) {
          cloned.splice(findIndex, 1);
          setTotalWeight(cloned);
        }
      } else {
        let updatedArray;
        if (!toggle) {
          updatedArray = {
            ...groupIdsData,
            [groupDataId]: { checked: true, weight: 0, percent: 0 },
          };
        }

        setGroupIdsData(updatedArray);
        formulationData.groupIds = updatedArray;
      }
    }
    if (event.currentTarget.name === 'base_ids') {
      if (baseProductFormulationIds[groupDataId]) {
        const { [groupDataId]: removeKey, ...updatedGroupData } =
          baseProductFormulationIds;
        setBaseProductFormulationIds(updatedGroupData);
        formulationData.baseProductFormulationIds = updatedGroupData;

        const cloned = [...totalWeight];
        const findIndex = cloned.findIndex((el) => el.id == groupDataId);
        if (findIndex !== -1) {
          cloned.splice(findIndex, 1);
          setTotalWeight(cloned);
        }
      } else {
        let updatedArray;
        if (!toggle) {
          updatedArray = {
            ...baseProductFormulationIds,
            [groupDataId]: { checked: true, weight: 0, percent: 0 },
          };
        }

        setBaseProductFormulationIds(updatedArray);
        formulationData.baseProductFormulationIds = updatedArray;
      }
    }

    if (event.currentTarget.name === 'additives_plant_replacement_ids') {
      if (additivePlantReplacementIds[groupDataId]) {
        const { [groupDataId]: removeKey, ...updatedGroupData } =
          additivePlantReplacementIds;
        setAdditivePlantReplacementIds(updatedGroupData);
        formulationData.additivePlantReplacementIds = updatedGroupData;
        const cloned = [...totalWeight];
        const findIndex = cloned.findIndex((el) => el.id == groupDataId);
        if (findIndex !== -1) {
          cloned.splice(findIndex, 1);
          setTotalWeight(cloned);
        }
      } else {
        let updatedArray;
        if (!toggle) {
          updatedArray = {
            ...additivePlantReplacementIds,
            [groupDataId]: { checked: true, weight: 0, percent: 0 },
          };
        }
        setAdditivePlantReplacementIds(updatedArray);
        formulationData.additivePlantReplacementIds = updatedArray;
      }
    }

    if (event.currentTarget.name === 'user_product_additives_ids') {
      if (userProductadditiveIds[groupDataId]) {
        const { [groupDataId]: removeKey, ...updatedGroupData } =
          userProductadditiveIds;
        setAdditiveIds(updatedGroupData);
        formulationData.userProductadditiveIds = updatedGroupData;
        const cloned = [...totalWeight];
        const findIndex = cloned.findIndex((el) => el.id == groupDataId);
        if (findIndex !== -1) {
          cloned.splice(findIndex, 1);
          setTotalWeight(cloned);
        }
      } else {
        let updatedArray;
        if (!toggle) {
          updatedArray = {
            ...userProductadditiveIds,
            [groupDataId]: { checked: true, weight: 0, percent: 0 },
          };
        }
        setAdditiveIds(updatedArray);
        formulationData.userProductadditiveIds = updatedArray;
      }
    }
    if (event.currentTarget.name === 'additivesIds') {
      if (additiveProductIds[groupDataId]) {
        const { [groupDataId]: removeKey, ...updatedGroupData } =
          additiveProductIds;
        setFormulationAdditiveIds(updatedGroupData);
        formulationData.additiveProductIds = updatedGroupData;
        const cloned = [...totalWeight];
        const findIndex = cloned.findIndex((el) => el.id == groupDataId);
        if (findIndex !== -1) {
          cloned.splice(findIndex, 1);
          setTotalWeight(cloned);
        }
      } else {
        let updatedArray;
        if (!toggle) {
          updatedArray = {
            ...additiveProductIds,
            [groupDataId]: {
              checked: true,
              weight: 0,
              percent: 0,
              additiveId: additive_id,
            },
          };
        }
        setFormulationAdditiveIds(updatedArray);
        formulationData.additiveProductIds = updatedArray;
      }
    }
    setReplacementGroupData({
      ...replacementGroupData,
      formulationData: formulationData,
    });
  };

  const handleFocus = (event: any, id: any, additive_id?: any) => {
    let updatedArray;
    if (
      event.target.id == 'baseProductFormulationIds' ||
      event.target.id === 'weightBaseProductIds'
    ) {
      const cloned = { ...baseProductFormulationIds };
      if (baseProductFormulationIds[id]?.weight !== 0) {
        updatedArray = {
          ...cloned,
          [id]: { ...baseProductFormulationIds[id], checked: true },
        };
      } else {
        updatedArray = {
          ...cloned,
          [id]: { checked: true, weight: 0 },
        };
      }
      setBaseProductFormulationIds(updatedArray);
      formulationData.baseProductFormulationIds = updatedArray;
    }
    if (event.target.id == 'weight' || event.target.id == 'groupId') {
      const cloned = { ...groupIdsData };
      if (groupIdsData[id]?.weight !== 0) {
        updatedArray = {
          ...cloned,
          [id]: { ...groupIdsData[id], checked: true },
        };
      } else {
        updatedArray = {
          ...cloned,
          [id]: { checked: true, weight: 0 },
        };
      }
      setGroupIdsData(updatedArray);
      formulationData.groupIds = updatedArray;
    }

    if (
      event.target.id == 'additivesPlantReplacementIdweight' ||
      event.target.id == 'additivesPlantReplacementId'
    ) {
      const cloned = { ...additivePlantReplacementIds };
      if (toggle && additivePlantReplacementIds[id]) {
        if (additivePlantReplacementIds[id]?.sample_id) {
          updatedArray = {
            ...cloned,
            [id]: {
              ...additivePlantReplacementIds[id],
              checked: true,
              sample_id: additivePlantReplacementIds[id].sample_id,
            },
          };
        } else {
          updatedArray = {
            ...cloned,
            [id]: { ...additivePlantReplacementIds[id], checked: true },
          };
        }
      } else if (!toggle && additivePlantReplacementIds[id]) {
        if (additivePlantReplacementIds[id]?.sample_id) {
          updatedArray = {
            ...cloned,
            [id]: {
              ...additivePlantReplacementIds[id],
              checked: true,
              sample_id: additivePlantReplacementIds[id].sample_id,
            },
          };
        } else {
          updatedArray = {
            ...cloned,
            [id]: { ...additivePlantReplacementIds[id], checked: true },
          };
        }
      } else {
        updatedArray = {
          ...cloned,
          [id]: { ...additivePlantReplacementIds[id], checked: true },
        };
      }

      setAdditivePlantReplacementIds(updatedArray);
      formulationData.additivePlantReplacementIds = updatedArray;
    }
    if (
      event.target.id === 'userProductadditiveIdWeight' ||
      event.target.id === 'userProductadditiveId'
    ) {
      const cloned = { ...userProductadditiveIds };
      if (selectedOption === 'weight') {
        if (userProductadditiveIds[id]?.sample_id) {
          updatedArray = {
            ...cloned,
            [id]: {
              ...userProductadditiveIds[id],
              checked: true,
              sample_id: userProductadditiveIds[id].sample_id,
            },
          };
        } else {
          updatedArray = {
            ...cloned,
            [id]: { ...userProductadditiveIds[id], checked: true },
          };
        }
      } else {
        updatedArray = {
          ...cloned,
          [id]: { ...userProductadditiveIds[id], checked: true },
        };
      }
      setAdditiveIds(updatedArray);
      formulationData.userProductadditiveIds = updatedArray;
    }

    if (
      event.target.id === 'additiveProductPercentageIds' ||
      event.target.id === 'additiveWeightIds'
    ) {
      const cloned = { ...additiveProductIds };
      if (additiveProductIds[id]?.weight !== 0) {
        if (additiveProductIds[id]?.sample_id) {
          updatedArray = {
            ...cloned,
            [id]: {
              ...additiveProductIds[id],
              checked: true,
              sample_id: additiveProductIds[id].sample_id,
            },
          };
        } else {
          updatedArray = {
            ...cloned,
            [id]: {
              ...additiveProductIds[id],
              additiveId: additive_id,
              checked: true,
            },
          };
        }
        
      } else {
        updatedArray = {
          ...cloned,
          [id]: { checked: true, weight: 0, additiveId: additive_id },
        };
      }

      setFormulationAdditiveIds(updatedArray);
      formulationData.additiveProductIds = updatedArray;
    }
  };

  const onWeightChange = (
    event: React.ChangeEvent<HTMLInputElement>,
    grpId: any,
    additive_id?: any
  ) => {
    if (
      event.currentTarget.id === 'weight' &&
      !isNaN(+event.currentTarget.value)
    ) {
      const updatedArray = {
        ...groupIdsData,
        [event.currentTarget.name]: {
          checked: true,
          weight: !isNaN(+event.currentTarget.value)
            ? event.currentTarget.value
            : groupIdsData[event.currentTarget.name].weight,
          percent: !isNaN(+event.currentTarget.value)
            ? event.currentTarget.value
            : groupIdsData[event.currentTarget.name].percent,
          measurement_type: 'weight',
        },
      };

      setGroupIdsData(updatedArray);
      formulationData.groupIds = updatedArray;
      setReplacementGroupData({
        ...replacementGroupData,
        ['formulationData']: formulationData,
      });
      const weightValue = !isNaN(+event.currentTarget.value)
        ? event.currentTarget.value
        : groupIdsData[event.currentTarget.name].weight;

      const existingIndex = totalWeight.findIndex((item) => item.id == grpId);
      if (existingIndex !== -1) {
        const updatedWeight = [...totalWeight];
        updatedWeight[existingIndex].weight = weightValue;
        setTotalWeight(updatedWeight);
      } else {
        const totalCalculation = { id: grpId, weight: weightValue };
        setTotalWeight((prevTotalWeight) => [
          ...prevTotalWeight,
          totalCalculation,
        ]);
      }
    } else if (
      event.currentTarget.id === 'additivesPlantReplacementIdweight' &&
      !isNaN(+event.currentTarget.value)
    ) {
      const { sample_id, ...rest } =
        additivePlantReplacementIds[event.currentTarget.name];
      const updatedArray = {
        ...additivePlantReplacementIds,
        [event.currentTarget.name]: {
          checked: true,
          weight: !isNaN(+event.currentTarget.value)
            ? event.currentTarget.value
            : additivePlantReplacementIds[event.currentTarget.name].weight,
          percent: !isNaN(+event.currentTarget.value)
            ? event.currentTarget.value
            : groupIdsData[event.currentTarget.name].percent,
          measurement_type: 'weight',
          ...(sample_id && { sample_id }),
        },
      };
      setAdditivePlantReplacementIds(updatedArray);
      formulationData.additivePlantReplacementIds = updatedArray;
      setReplacementGroupData({
        ...replacementGroupData,
        ['formulationData']: formulationData,
      });
      const weightValue = !isNaN(+event.currentTarget.value)
        ? event.currentTarget.value
        : groupIdsData[event.currentTarget.name].weight;
      const existingIndex = totalWeight.findIndex((item) => item.id == grpId);
      if (existingIndex !== -1) {
        const updatedWeight = [...totalWeight];
        updatedWeight[existingIndex].weight = weightValue;
        setTotalWeight(updatedWeight);
      } else {
        const totalCalculation = { id: grpId, weight: weightValue };
        setTotalWeight((prevTotalWeight) => [
          ...prevTotalWeight,
          totalCalculation,
        ]);
      }
    } else if (
      event.currentTarget.id === 'userProductadditiveIdWeight' &&
      !isNaN(+event.currentTarget.value)
    ) {
      const { sample_id, ...rest } = userProductadditiveIds[event.currentTarget.name]
      const updatedArray = {
        ...userProductadditiveIds,
        [event.currentTarget.name]: {
          checked: true,
          weight: !isNaN(+event.currentTarget.value)
            ? event.currentTarget.value
            : userProductadditiveIds[event.currentTarget.name].weight,
          percent: !isNaN(+event.currentTarget.value)
            ? event.currentTarget.value
            : groupIdsData[event.currentTarget.name].percent,
          measurement_type: 'weight',
          ...(sample_id && ({ sample_id }))
        },
      };
      setAdditiveIds(updatedArray);
      formulationData.userProductadditiveIds = updatedArray;
      setReplacementGroupData({
        ...replacementGroupData,
        ['formulationData']: formulationData,
      });
      const weightValue = !isNaN(+event.currentTarget.value)
        ? event.currentTarget.value
        : groupIdsData[event.currentTarget.name].weight;

      const existingIndex = totalWeight.findIndex((item:any) => item.id == grpId);
      if (existingIndex !== -1) {
        const updatedWeight = [...totalWeight];
        updatedWeight[existingIndex].weight = weightValue;
        setTotalWeight(updatedWeight);
      } else {
        const totalCalculation = { id: grpId, weight: weightValue };
        setTotalWeight((prevTotalWeight) => [
          ...prevTotalWeight,
          totalCalculation,
        ]);
      }
    } else if (
      event.currentTarget.id === 'additiveWeightIds' &&
      !isNaN(+event.currentTarget.value)
    ) {
      const { sample_id, ...rest } = additiveProductIds[event.currentTarget.name]
      const updatedArray = {
        ...additiveProductIds,
        [event.currentTarget.name]: {
          checked: true,
          weight: !isNaN(+event.currentTarget.value)
            ? event.currentTarget.value
            : additiveProductIds[event.currentTarget.name].weight,
          percent: !isNaN(+event.currentTarget.value)
            ? event.currentTarget.value
            : groupIdsData[event.currentTarget.name].percent,
          measurement_type: 'weight',
          additiveId: additive_id,
          ...(sample_id && ({ sample_id }))
        },
      };

      setFormulationAdditiveIds(updatedArray);
      formulationData.additiveProductIds = updatedArray;
      setReplacementGroupData({
        ...replacementGroupData,
        ['formulationData']: formulationData,
      });
      const weightValue = !isNaN(+event.currentTarget.value)
        ? event.currentTarget.value
        : groupIdsData[event.currentTarget.name].weight;

      const existingIndex = totalWeight.findIndex((item) => item.id == grpId);
      if (existingIndex !== -1) {
        const updatedWeight = [...totalWeight];
        updatedWeight[existingIndex].weight = weightValue;
        setTotalWeight(updatedWeight);
      } else {
        const totalCalculation = { id: grpId, weight: weightValue };
        setTotalWeight((prevTotalWeight) => [
          ...prevTotalWeight,
          totalCalculation,
        ]);
      }
    } else if (
      event.currentTarget.id === 'weightBaseProductIds' &&
      !isNaN(+event.currentTarget.value)
    ) {
      const updatedArray = {
        ...baseProductFormulationIds,
        [event.currentTarget.name]: {
          checked: true,
          weight: !isNaN(+event.currentTarget.value)
            ? event.currentTarget.value
            : baseProductFormulationIds[event.currentTarget.name]?.weight,
          percent: !isNaN(+event.currentTarget.value)
            ? event.currentTarget.value
            : groupIdsData[event.currentTarget.name]?.percent,
          measurement_type: 'weight',
        },
      };

      setBaseProductFormulationIds(updatedArray);
      formulationData.baseProductFormulationIds = updatedArray;
      setReplacementGroupData({
        ...replacementGroupData,
        ['formulationData']: formulationData,
      });
      const weightValue = !isNaN(+event.currentTarget.value)
        ? event.currentTarget.value
        : groupIdsData[event.currentTarget.name].weight;

      const existingIndex = totalWeight.findIndex((item) => item.id == grpId);
      if (existingIndex !== -1) {
        const updatedWeight = [...totalWeight];
        updatedWeight[existingIndex].weight = weightValue;
        setTotalWeight(updatedWeight);
      } else {
        const totalCalculation = { id: grpId, weight: weightValue };
        setTotalWeight((prevTotalWeight) => [
          ...prevTotalWeight,
          totalCalculation,
        ]);
      }
    }
  };

  const onPercentChange = (
    event: React.ChangeEvent<HTMLInputElement>,
    grpId: any,
    additive_id?: any
  ) => {
    if (event.currentTarget.id === 'groupId') {
      const updatedArray = {
        ...groupIdsData,
        [event.currentTarget.name]: {
          checked: true,
          percent:
            !isNaN(+event.currentTarget.value) &&
              +event.currentTarget.value <= 100
              ? event.currentTarget.value
              : groupIdsData[event.currentTarget.name].percent,
          measurement_type: 'percentage',
          // weight:''
        },
      };

      setGroupIdsData(updatedArray);
      formulationData.groupIds = updatedArray;
      setReplacementGroupData({
        ...replacementGroupData,
        ['formulationData']: formulationData,
      });
    } else if (event.currentTarget.id === 'additivesPlantReplacementId') {
      const { sample_id, ...rest } =
        additivePlantReplacementIds[event.currentTarget.name];
      const updatedArray = {
        ...additivePlantReplacementIds,
        [event.currentTarget.name]: {
          checked: true,
          percent:
            !isNaN(+event.currentTarget.value) &&
              +event.currentTarget.value <= 100
              ? event.currentTarget.value
              : additivePlantReplacementIds[event.currentTarget.name]
                ?.percent || 0,
          measurement_type: 'percentage',
          ...(sample_id && { sample_id }),
        },
      };
      setAdditivePlantReplacementIds(updatedArray);
      formulationData.additivePlantReplacementIds = updatedArray;
      setReplacementGroupData({
        ...replacementGroupData,
        ['formulationData']: formulationData,
      });
    } else if (event.currentTarget.id === 'userProductadditiveId') {
      const updatedArray = {
        ...userProductadditiveIds,
        [event.currentTarget.name]: {
          checked: true,
          percent:
            !isNaN(+event.currentTarget.value) &&
              +event.currentTarget.value <= 100
              ? event.currentTarget.value
              : userProductadditiveIds[event.currentTarget.name].percent,
          measurement_type: 'percentage',
        },
      };

      setAdditiveIds(updatedArray);
      formulationData.userProductadditiveIds = updatedArray;
      setReplacementGroupData({
        ...replacementGroupData,
        ['formulationData']: formulationData,
      });
    } else if (event.currentTarget.id === 'additiveProductPercentageIds') {
      const updatedArray = {
        ...additiveProductIds,
        [event.currentTarget.name]: {
          checked: true,
          percent:
            !isNaN(+event.currentTarget.value) &&
              +event.currentTarget.value <= 100
              ? event.currentTarget.value
              : additiveProductIds[event.currentTarget.name].percent,
          measurement_type: 'percentage',
          additiveId: additive_id,
        },
      };

      setFormulationAdditiveIds(updatedArray);
      formulationData.additiveProductIds = updatedArray;
      setReplacementGroupData({
        ...replacementGroupData,
        ['formulationData']: formulationData,
      });
    } else if (event.currentTarget.id === 'baseProductFormulationIds') {
      const updatedArray = {
        ...baseProductFormulationIds,
        [event.currentTarget.name]: {
          checked: true,
          percent:
            !isNaN(+event.currentTarget.value) &&
              +event.currentTarget.value <= 100
              ? event.currentTarget.value
              : baseProductFormulationIds[event.currentTarget.name].percent,
          measurement_type: 'percentage',
          // weight:''
        },
      };

      setBaseProductFormulationIds(updatedArray);
      formulationData.baseProductFormulationIds = updatedArray;
      setReplacementGroupData({
        ...replacementGroupData,
        ['formulationData']: formulationData,
      });
    }
  };

  const validate = () => {
    let error = false;
    setkpiDataProp((prevState: any) => ({
      ...prevState,
      preparedByUserIdError: '',
      conductedByUserIdError: '',
      approvedByUserIdError: '',
      formulationResultError: '',
      kpisError: '',
      objectiveError: '',
      inferenceError: '',
    }));
    if (kpiDataProp.preparedByUserId === 0) {
      setkpiDataProp((prevState: any) => ({
        ...prevState,
        preparedByUserIdError: 'kpi.preparedByUserIdError',
      }));
      error = true;
    }
    if (kpiDataProp.conductedByUserId === 0) {
      setkpiDataProp((prevState: any) => ({
        ...prevState,
        conductedByUserIdError: 'kpi.conductedByUserIdError',
      }));
      error = true;
    }
    if (kpiDataProp.approvedByUserId === 0) {
      setkpiDataProp((prevState: any) => ({
        ...prevState,
        approvedByUserIdError: 'kpi.approvedByUserIdError',
      }));
      error = true;
    }
    // if (!isEdit && !kpiDataProp.kpis.length) {
    //   setkpiDataProp((prevState: any) => ({
    //     ...prevState,
    //     kpisError: 'kpi.kpisError',
    //   }));
    //   error = true;
    // }
    if (!kpiDataProp.objective || kpiDataProp.objective.trim().length < 20) {
      setkpiDataProp((prevState: any) => ({
        ...prevState,
        objectiveError: 'formulationObjective.length',
      }));
      error = true;
    }
    if (isEdit && !kpiDataProp.inference) {

      setkpiDataProp((prevState: any) => ({
        ...prevState,
        inferenceError: 'inference.length',
      }));
      error = true;
    } else {
      console.log(isEdit)
    }
    return !error;
  };
 

  const checkObjectiveValidationError = () => {
    let error = false;
    if (kpiDataProp.objective.trim().length < 20) {
      setkpiDataProp((prevState: any) => ({
        ...prevState,
        objectiveError: 'formulationObjective.length',
      }));
      error = true;
    } else if (isEdit && !kpiDataProp.inference) {
      setkpiDataProp((prevState: any) => ({
        ...prevState,
        inferenceError: 'inference.length',
      }));
      error = true;
    }
    return error;
  };

  const handleBack = () => {
    setNextStep(!nextStep);
  };

  const handleNext = () => {
    let totalPercentage = 0;
    if (selectedOption === 'percentage') {
      const filterGroupIdsPercent = filterNullPercentage(groupIdsData);
      formulationData.groupIds = filterGroupIdsPercent;
      const filterAdditiveids = filterNullPercentage(userProductadditiveIds);
      formulationData.userProductadditiveIds = filterAdditiveids;
      const filterReplacementIds = filterNullPercentage(
        additivePlantReplacementIds
      );
      formulationData.additivePlantReplacementIds = filterReplacementIds;
      const filteradditiveIds = filterNullPercentage(additiveProductIds);
      formulationData.additiveProductIds = filteradditiveIds;
      const filterBaseProductIds = filterNullPercentage(
        baseProductFormulationIds
      );
      formulationData.baseProductFormulationIds = filterBaseProductIds;
      setReplacementGroupData({
        ...replacementGroupData,
        ['formulationData']: formulationData,
      });
      Object.entries(formulationData).forEach(([key, value]: any) => {
        Object.entries(value).length > 0 &&
          Object.entries(value).forEach(([objKey, objValue]: any) => {
            if (key == 'groupIds' && objKey != null) {
              totalPercentage = totalPercentage + Math.floor(objValue.percent);
            } else if (key == 'additivePlantReplacementIds' && objKey != null) {
              totalPercentage = totalPercentage + Math.floor(objValue.percent);
            } else if (key == 'userProductadditiveIds' && objKey != null) {
              totalPercentage = totalPercentage + Math.floor(objValue.percent);
            } else if (key == 'additiveProductIds' && objKey != null) {
              totalPercentage = totalPercentage + Math.floor(objValue.percent * 100) / 100;
            } else if (key == 'baseProductFormulationIds' && objKey != null) {
              totalPercentage =
                totalPercentage + Math.floor(objValue.percent * 100) / 100;
            }
          });
      });
    }
    if (selectedOption === 'weight') {
      const filterGroupWeightIds = filterNullWeight(groupIdsData);
      formulationData.groupIds = filterGroupWeightIds;
      const fitlerAdditiveIds = filterNullWeight(userProductadditiveIds);
      formulationData.userProductadditiveIds = fitlerAdditiveIds;
      const fitlerPlantIds = filterNullWeight(additivePlantReplacementIds);
      formulationData.additivePlantReplacementIds = fitlerPlantIds;
      const filterAdditiveIds = filterNullWeight(additiveProductIds);
      formulationData.additiveProductIds = filterAdditiveIds;
      const filterBaseProductIds = filterNullWeight(baseProductFormulationIds);
      formulationData.baseProductFormulationIds = filterBaseProductIds;
      setReplacementGroupData({
        ...replacementGroupData,
        ['formulationData']: formulationData,
      });
    }

    if (
      selectedOption === 'percentage' &&
      (totalPercentage <= 0 || totalPercentage > 100)
    ) {
      if (alertShow) {
        dispatch(
          pushAlertMessage({
            type: 'error',
            message:
              'Total percentage should be greater than 0 and less than or equal to 100. total percentage is  ' +
              totalPercentage,
          })
        );
      }
    } else if (
      !Object.keys(groupIdsData).length &&
      !Object.keys(userProductadditiveIds).length &&
      !Object.keys(additivePlantReplacementIds).length &&
      !Object.keys(additiveProductIds).length &&
      !Object.keys(baseProductFormulationIds).length
    ) {
      dispatch(
        pushAlertMessage({
          type: 'error',
          message: 'Please Select Percent/Weight',
        })
      );
    } else {
      setNextStep(!nextStep);
    }
  };

  useEffect(() => {
    const isLength =
      alerts.filter((obj: any) => obj.type === 'error').length > 0;
    if (isLength) {
      setAlertShow(false);
    } else {
      setAlertShow(true);
    }
  }, [alerts.length]);


  const prepardListOption = Array.from(
    new Set(productTeamMemberList?.map((val: any) => val.user_id))
  ).map((outerVal) => {
    const theOne: any = productTeamMemberList?.find(
      (innerVal: any) => innerVal.user_id === outerVal
    );
    return {
      label: `${theOne.first_name} ${theOne.last_name || ''}`,
      value: theOne.id,
    };
  });

  const KPIListOptions = 
  // productKPIList?.filter((x:any) => x.productKPIVariant && x.productKPIVariant.variant_name !== "")
  productKPIList?.map((theOne: any) => { return {
      label: theOne.productKPIDetails.name,
      value: theOne.productKPIDetails.id,
      user_product_variant_id: theOne.productKPIVariant?.id ?? null,
      user_product_flavor_id: theOne.productKPIVersion?.lookup_product_flavor_id ?? null,
      user_product_kpi_id: theOne.id,
    }}
  );


  const varientOptions: any = Array.from(
    new Set(productKPIList?.map((val: any) => val.productKPIVariant && val.productKPIVariant.id))
  ).map(outerVal => {
    const theOne = productKPIList.find(
      (innerVal: any) => innerVal?.productKPIVariant && innerVal.productKPIVariant.id === outerVal && innerVal.productKPIVariant.variant_name !== ""
    );
    if (theOne && theOne.productKPIVariant.variant_name !== "") {
      return {
        label: theOne.productKPIVariant?.variant_name,
        value: theOne.productKPIVariant?.id,
      };
    }
  }).filter(Boolean);
  const onChangeRadioButton = (id: number, labSampleId: number, ingredientName: string) => {
    if (ingredientName === 'replacementIngredients') {
      const cloned = { ...additivePlantReplacementIds };
      let updatedArray;
      if (additivePlantReplacementIds[id]) {
        if (selectedOption === 'weight') {
          const { weight, measurement_type, percent } = additivePlantReplacementIds[id];
          updatedArray = {
            ...cloned,
            [id]: {
              checked: true,
              weight: weight ? weight : 0,
              sample_id: labSampleId,
              percent: percent ? percent : 0,
              ...(measurement_type && { measurement_type }),
            },
          };
        }
      } else {
        updatedArray = {
          ...cloned,
          [id]: { checked: true, sample_id: labSampleId },
        };
      }
      setAdditivePlantReplacementIds(updatedArray);
      formulationData.additivePlantReplacementIds = updatedArray;
    }
    if (ingredientName === 'plantBasedIngredients' ) {
      const cloned = { ...userProductadditiveIds };
      let updatedArray;
      if (userProductadditiveIds[id]) {
        if (selectedOption === 'weight') {
          const { weight, measurement_type, percent } = userProductadditiveIds[id];
          updatedArray = {
            ...cloned,
            [id]: {
              checked: true,
              weight: weight ? weight : 0,
              percent: percent ? percent : 0,
              sample_id: labSampleId,
              ...(measurement_type && { measurement_type }),
            },
          };
        }
      } else {
        updatedArray = {
          ...cloned,
          [id]: { checked: true, sample_id: labSampleId },
        };
      }
      setAdditiveIds(updatedArray);
      formulationData.userProductadditiveIds = updatedArray;
    }
    if (ingredientName === 'additiveProductIds') {
      const cloned = { ...additiveProductIds };
      console.log(cloned);
      let updatedArray;
      if (additiveProductIds[id]) {
        if (selectedOption === 'weight') {
          const { additiveId, checked,weight, measurement_type, percent } = additiveProductIds[id];
          updatedArray = {
            ...cloned,
            [id]: {
              checked: true,
              weight: weight ? weight : 0,
              sample_id: labSampleId,
              additiveId:additiveId,
              percent: percent ? percent : 0,
              ...(measurement_type && { measurement_type }),
            },
          };
        }
      } else {
        updatedArray = {
          ...cloned,
          [id]: { checked: true, sample_id: labSampleId },
        };
      }
      setFormulationAdditiveIds(updatedArray);
      formulationData.additiveProductIds = updatedArray;
    }
  };

  const handleSubmit = async () => {
    if (
      replacementGroupData.formulationName &&
      replacementGroupData.formulationName != '' &&
      replacementGroupData.formulationName != null
    ) {
      const {
        approvedByUserId,
        conductedByUserId,
        formulationResult,
        preparationSteps,
        inference,
        objective,
        preparedByUserId,
        kpis,
        kpiVarient,
      } = kpiDataProp;

      const update = isEdit ? true : false;
      const updatedData = {
        ...replacementGroupData,
        update,
        ['productId']: productId,
        approvedByUserId,
        conductedByUserId,
        preparationSteps,
        inference,
        objective,
        preparedByUserId,
        total_weight: calculate,
        ...(isEdit ? { formulationResult } : null),
        formulationKPIData: kpis.map((kpi: any) => {
          const KPIOption = KPIListOptions.find((KPIListOption) => KPIListOption.value === kpi.value && KPIListOption.user_product_variant_id === kpi.user_product_variant_id);
          if (KPIOption && +KPIOption.user_product_variant_id === +kpiVarient) {
            return KPIOption;
          }
          return {
            ...kpi,
            user_product_variant_id: null
          };
        }),
      };

      setReplacementGroupData(updatedData);
      let totalPercentage = 0.0;
      //
      Object.entries(updatedData.formulationData).forEach(
        ([key, value]: any) => {
          Object.entries(value).forEach(([objKey, objValue]: any) => {
            if (key == 'groupIds' && objKey != null) {
              const percentWithoutSymbol = parseFloat(objValue.percent);
              if (!isNaN(percentWithoutSymbol)) {
                totalPercentage += percentWithoutSymbol;
                objValue.percent = percentWithoutSymbol.toFixed(2);
              }
            } else if (key == 'additivePlantReplacementIds' && objKey != null) {
              const percentWithoutSymbol = parseFloat(objValue.percent);
              if (!isNaN(percentWithoutSymbol)) {
                totalPercentage += percentWithoutSymbol;
                objValue.percent = percentWithoutSymbol.toFixed(2);
              }
            } else if (key == 'userProductadditiveIds' && objKey != null) {
              const percentWithoutSymbol = parseFloat(objValue.percent);
              if (!isNaN(percentWithoutSymbol)) {
                totalPercentage += percentWithoutSymbol;
                objValue.percent = percentWithoutSymbol.toFixed(2);
              }
            } else if (key == 'baseProductFormulationIds' && objKey != null) {
              const percentWithoutSymbol = parseFloat(objValue.percent);
              if (!isNaN(percentWithoutSymbol)) {
                totalPercentage += percentWithoutSymbol;
                objValue.percent = percentWithoutSymbol.toFixed(2);
              }
            } else if (key == 'additiveProductIds' && objKey != null) {
              const percentWithoutSymbol = parseFloat(objValue.percent);
              if (!isNaN(percentWithoutSymbol)) {
                totalPercentage += percentWithoutSymbol;
                objValue.percent = percentWithoutSymbol.toFixed(2);
              }
            }
          });
        }
      );
      if (totalPercentage <= 0 || Math.floor(totalPercentage) > 100) {
        dispatch(
          pushAlertMessage({
            type: 'error',
            message:
              'Total percentage should be greater than 0 and less than or equal to 100. Total percentage is  ' +
              totalPercentage,
          })
        );
      } else {
       
        if(kpiDataProp.objective){
          if (!validate()) return;
          //sending data for labSampleUpdation
          const labSampleId: any = {
            id: [],
            sampleData: [],
          };

          let additivePlantReplacementID = formulationData.additivePlantReplacementIds;
          for (let key in additivePlantReplacementID) {
            if (additivePlantReplacementID.hasOwnProperty(key)) {
              const labSampleIdValue = additivePlantReplacementID[key]?.sample_id;
              const labSampleWeightValue = additivePlantReplacementID[key]?.weight;
              if (labSampleIdValue !== undefined && labSampleWeightValue !== undefined ) {
                const weightData = {
                  price: '',
                  dataId: 0,
                  quantity: `${labSampleWeightValue}`,
                  priceUnit: 'INR',
                  quantityUnit: 'g',
                };
                
                labSampleId.sampleData.push(weightData);
                labSampleId.id.push(labSampleIdValue);
              }
            }
          }
          if(!labSampleId.id.length){
            handleCreateFormulation(updatedData);
          }else{
            const res= await UpdateLabSampleById(labSampleId);
            if(res.status == false){
              dispatch(
                pushAlertMessage({
                  type: 'error',
                  message: `No stock entry present!`,
                })
              );
            }else{
              handleCreateFormulation(updatedData);
            }
          }
          
        } else if (alertShow) {
          dispatch(
            pushAlertMessage({
              type: 'error',
              message: 'Objective is required.',
            })
          );
        }

      }
    } else {
      setErrorMessage('Formulation Name is required');
    }
  };
  return (

    <>
      <div className="accordion-item add--formulation-accordion" style={{height:'100%',paddingTop:'35px'}}>
        <h2 className="accordion-header" id="headingOne">
        </h2>
        <div
          id="accordionContent"
          className={`accordion-collapse collapse show`} style={{height:"100%"}}
          aria-labelledby="headingOne"
        >

          <div className="accordion-body pb-0 show_add_formulation_body">
            <div>
            </div>
            {nextStep ? (
              <div className="my-3">
                <div className="kpi-form row">
                  
                  <div className="col-sm-6">
                    <div className="form-outline mb-4 formInput">
                      <label className="form-label" htmlFor="form2Example1">
                      Varient
                        <b className="text-danger m-lg-1">*</b>
                      </label>
                      <Select
                        value={kpiDataProp?.varient}
                        placeholder={'Select Product varient'}
                        name="varient"
                        onChange={handleSelectProp}
                        required={true}
                        options={varientsList}             
                        className={`single-form-select ${productData.product_versions?.lookup_product_varient_id_error ? 'error' : ''
                          }`}
                      />
                      <MessageAlertDiv
                        message={productData.product_versions?.lookup_product_varient_id_error}
                        type={'error'}
                      />
                    </div>
                  </div>
                  <div className="col-sm-6">
                    <div className="form-outline mb-4 formInput">
                      <label className="form-label" htmlFor="form2Example1">
                      Flavors
                        <b className="text-danger m-lg-1">*</b>
                      </label>
                      <Select
                        value={kpiDataProp?.flavor}
                        placeholder={'Select Product Flavors'}
                        name="flavor"
                        onChange={handleSelectProp}
                        required={true}
                        options={flavorsList}
                        className={`single-form-select ${productData.product_versions?.lookup_product_flavor_id_error ? 'error' : ''
                          }`}
                      />
                      <MessageAlertDiv
                        message={productData.product_versions?.lookup_product_flavor_id_error}
                        type={'error'}
                      />
                    
                    </div>
                  </div>
                  <div className="form-outline mb-4 formInput col-sm-6">
                    <label className="form-label" htmlFor="form2Example1">
                      KPI
                    </label>
                    {
                      (
                        <MultipleSelect
                          // disabled={state.loading}
                          placeholder={'Add KPIs'}
                          name={'kpis'}
                          className={'multi-select-tag'}
                          onChange={changeEvent}
                          selected={kpiDataProp.kpis.map(x =>{
                            x.id = `${x.user_product_variant_id}-${x.value}-${x.user_product_kpi_id}`;
                            return x;
                          })}
                          // options={KPIListOptions.map(x =>{
                          //   x.id = `${x.user_product_variant_id}-${x.value}-${x.user_product_kpi_id}`;
                          //   return x;
                          // })}
                          options={KPIListOptions.filter(x => 
                            (x.user_product_variant_id === kpiDataProp.varient && 
                            x.user_product_flavor_id === kpiDataProp.flavor) ||
                            (x.user_product_flavor_id === null)
                          ).map(x => {
                            x.id = `${x.user_product_variant_id}-${x.value}-${x.user_product_kpi_id}`;
                            return x;
                          })}
                        />
                      )}

                  </div>

                  <div className="form-outline mb-4 formInput col-sm-6">
                    <label className="form-label" htmlFor="form2Example1">
                      Prepared By
                      <b className="text-danger m-lg-1">*</b>
                    </label>
                    <Select
                      value={kpiDataProp.preparedByUserId}
                      placeholder={'Select Prepared By'}
                      name="preparedByUserId"
                      onChange={handleSelectProp}
                      required={true}
                      // disabled={state.loading}
                      options={prepardListOption}
                      onFocus={() => resetSelectError('preparedByUserId')}
                      onBlur={() => checkValidation('preparedByUserId')}
                      className={`single-form-select ${kpiDataProp.preparedByUserIdError ? 'error' : ''
                        }`}
                    />
                    <MessageAlertDiv
                      message={kpiDataProp.preparedByUserIdError}
                      type={'error'}
                    />
                  </div>
                  <div className="form-outline mb-4 formInput col-sm-6">
                    <label className="form-label" htmlFor="form2Example1">
                      Conducted By
                      <b className="text-danger m-lg-1">*</b>
                    </label>
                    <Select
                      value={kpiDataProp.conductedByUserId}
                      placeholder={'Select Conducted By'}
                      name="conductedByUserId"
                      onChange={handleSelectProp}
                      required={true}
                      // disabled={state.loading}
                      options={prepardListOption}
                      onFocus={() => resetSelectError('conductedByUserId')}
                      onBlur={() => checkValidation('conductedByUserId')}
                      className={`single-form-select ${kpiDataProp.conductedByUserIdError ? 'error' : ''
                        }`}
                    />
                    <MessageAlertDiv
                      message={kpiDataProp.conductedByUserIdError}
                      type={'error'}
                    />
                  </div>

                  <div className="form-outline mb-4 formInput col-sm-6">
                    <label className="form-label" htmlFor="form2Example1">
                      Approved By
                      <b className="text-danger m-lg-1">*</b>
                    </label>
                    <Select
                      value={kpiDataProp.approvedByUserId}
                      placeholder={'Select Approved By'}
                      name="approvedByUserId"
                      onChange={handleSelectProp}
                      required={true}
                      // disabled={state.loading}
                      options={prepardListOption}
                      onFocus={() => resetSelectError('approvedByUserId')}
                      onBlur={() => checkValidation('approvedByUserId')}
                      className={`single-form-select ${kpiDataProp.approvedByUserIdError ? 'error' : ''
                        }`}
                    />
                    <MessageAlertDiv
                      message={kpiDataProp.approvedByUserIdError}
                      type={'error'}
                    />
                  </div>
                  <div className="form-outline mb-4 formInput col-sm-12">
                    <label className="form-label" htmlFor="form2Example1">
                      Preparation Steps
                    </label>
                    <textarea
                      name={'preparationSteps'}
                      value={kpiDataProp.preparationSteps}
                      onChange={handleSelectProp}
                      className={`single-form-select d-block w-100`}
                    />
                  </div>
                </div>
                <div className="form-outline mb-4 formInput col-sm-12 ">
                  <label className="form-label" htmlFor="form2Example1">
                    Objective
                    <b className="text-danger m-lg-1">*</b>
                  </label>
                  {/* <textarea
                    rows={7}
                    // disabled={state.loading}
                    className={`w-100 single-form-select ${kpiDataProp.objectiveError ? 'error' : ''
                      }`}
                    name={'objective'}
                    value={kpiDataProp.objective}
                    onChange={handleSelectProp}
                    onBlur={checkObjectiveValidationError}
                    onFocus={() => resetSelectError('objective')}
                  /> */}
                  <TinyMCEEditor
                    className={`w-100 single-form-select ${kpiDataProp.objectiveError ? 'error' : ''}`}
                    name={'objective'}
                    value={objectiveAndInference.objective}
                    onChange={handleSelectProp}
                    onBlur={checkObjectiveValidationError}
                    onFocus={() => resetSelectError('objective')}
                    init={{
                        height: 250,
                        menubar: false,
                        branding: false,
                        setup: (editor: any) => {
                            editor.on('focus', function (e: any) {
                                const element = editor.getContainer();
                                if (element) {
                                    element.style.borderColor = '#eee';
                                }
                            });
                            
                        },
                    }}
                    onEditorChange={(e:any)=>handleTextAreaInput(e, "objective")}
                />



                  <MessageAlertDiv
                    message={kpiDataProp.objectiveError}
                    type={'error'}
                  />
                </div>

              </div>
            ) : (
              <>
                <div className="row">
                    <div className="col-md-6 col-sm-12">
                      <div className="form-outline formInput">
                        <label className="form-label fmtBold" htmlFor="form2Example1">
                          Formulation Name
                        </label>
                        <div className="formulationName searchBoxNEw">
                          <input
                            type="text"
                            id="formulationName"
                            name="formulationName"
                            className={
                              errorMessage
                                ? ' groupField-Input error'
                                : 'groupField-Input'
                            }
                            value={replacementGroupData?.formulationName}
                            onChange={(e) => handleGroup(e)}
                          />
                          <MessageAlertDiv message={errorMessage} type="error" />
                        </div>
                      </div>
                    </div>
                    <div className='col-md-6'>
                      <div className='position-relative'>
                        <div className="searchBoxNEw mt-4 float-right">
                          <div className="search-replacement-form position-relative"> 
                            <input
                              className='formulation-search'
                              type="text"
                              name="search"
                              value={searchValue}
                              onChange={handleSearchInputChange}
                              placeholder="Type here to search by Ingredient name..."
                            />
                            <img src={Images.SearchGreenSvg} className="" alt="" />
                          </div>
                        </div>
                      </div>
                    </div>
                </div>

                <div className="table-responsive addGroupTable tableSticky-hideScroll">
                  <table className="table withoutStrips">
                    <thead>
                      <tr>
                        <th scope="col">Select</th>
                        <th scope="col">
                          Base Formulation/Replacement Groups / Replacements /
                          Non-Replaced Ingredients
                        </th>
                        {
                          selectedProductFormulationIds?.map((formulation:any)=>(
                            <th>{formulation?.formulationName}</th>
                          ))
                        }

                        <th scope="col">
                          <div className="custom_formulation_radio">
                            <div className="form-check">
                              <input
                                className="form-check-input"
                                type="radio"
                                // checked={selectedOption === 'percentage'}
    
                              />
                              <label
                                className="form-check-label"
                                htmlFor="percentage"
                              >
                                Percentage
                              </label>
                            </div>
                            <div className="form-check">
                              <input
                                className="form-check-input"
                                type="radio"
                                name="weight"
                                id="weight"
                                value="weight"
                                checked={selectedOption === 'weight'}
                              />
                              <label className="form-check-label" htmlFor="weight">
                                Weight (g)
                              </label>
                            </div>
                          </div>
                        </th>
                      </tr>
                    </thead>
                    <tbody>

                      {filterBaseFormultion && (filterBaseFormultion.length > 0 &&  filterBaseFormultion.filter((el: any) => {
                      const searchInput = searchValue.toLowerCase();
                    return filterValues(selectedTab,el.formulationName,baseProductFormulationIds,searchInput,el.formulationId)

                    }).length > 0) && (
                        <>
                          <tr>
                            <td colSpan={selectedProductFormulationIds?.length ? selectedProductFormulationIds?.length+3 : 3}>
                              <div className="firstDiv">
                                <label htmlFor="test">Base Formulation</label>
                              </div>
                            </td>
                          </tr>

                          {filterBaseFormultion.filter((el: any) => {
                        const searchInput = searchValue.toLowerCase();
                        return filterValues(selectedTab,el.formulationName,baseProductFormulationIds,searchInput,el.formulationId)
                      }).map(
                            (baseFormulation: any, index: number) => {
                              return (
                                <tr key={index}>
                                  <td>
                                    <input
                                      type="checkbox"
                                      id="base_ids"
                                      name="base_ids"
                                      value={baseFormulation.formulationId}
                                      checked={
                                        !!baseProductFormulationIds[
                                        baseFormulation.formulationId
                                        ]
                                      }
                                      onChange={onChangeCheckBox}
                                    />
                                  </td>
                                  <td>
                                    <div className="d-flex align-items-center">
                                      <span>
                                        {baseFormulation.formulationName}
                                        <br />
                                        {baseFormulation.replacement}
                                      </span>
                                    </div>
                                  </td>
                                  {
                                    selectedProductFormulationIds?.length ? selectedProductFormulationIds?.map((formulation:any)=>{
                                      let baseFormulationData:any = {};
                                      for (const ele of formulation?.formulationData) {
                                          if (ele?.baseFormulationName !== null) {
                                            baseFormulationData = {
                                              baseFormulationName : ele?.baseFormulationName,
                                              percentage : ele?.percentage,
                                              weight : ele?.weight
                                            } ;
                                              break; // Break out of the loop once a non-null plantReplacementName is found
                                          }
                                      }
                                      return (
                                      <td>
                                      <div className="input-box">
                                      <input
                                        type="text"
                                        id="baseProductFormulationIds"
                                        className={`groupField-Input`}
                                        name={formulation.formulationId}
                                        value={baseFormulation.formulationName == baseFormulationData?.baseFormulationName ? `${Number(baseFormulationData?.percentage)?.toFixed(2)}%` || '-' : '-'}
                                        readOnly={true}
                                        style={{textAlign:'center'}}
                                        
                                      />

                                      <input
                                        type="text"
                                        id="weightBaseProductIds"
                                        name={formulation.formulationId}
                                        className={`groupField-Input`}
                                        readOnly={true}
                                        value={baseFormulation.formulationName == baseFormulationData?.baseFormulationName ? Number(baseFormulationData?.weight)?.toFixed(2) || '-' : '-'}
                                        style={{textAlign:'center'}}
                                      />
                                    </div>
                                      </td>
                                    )
                                      })
                                    : null
                                  }
                                  <td>
                                    <div className="input-box">
                                      <input
                                        type="text"
                                        id="baseProductFormulationIds"
                                        className={`groupField-Input ${toggle ? 'active' : ''
                                          }`}
                                        name={baseFormulation.formulationId}
                                        value={
                                          baseProductFormulationIds[
                                            baseFormulation.formulationId
                                          ]?.percent
                                            ? baseProductFormulationIds[
                                              baseFormulation.formulationId
                                            ].percent
                                            : ''
                                        }
                                        onChange={(event) =>
                                          onPercentChange(
                                            event,
                                            baseFormulation.formulationId
                                          )
                                        }
                                        onFocus={(event) =>
                                          handleFocus(
                                            event,
                                            baseFormulation.formulationId
                                          )
                                        }
                                      />

                                      <input
                                        type="text"
                                        id="weightBaseProductIds"
                                        name={baseFormulation.formulationId}
                                        className={`groupField-Input ${toggle ? '' : 'active'
                                          }`}
                                        // readOnly={!groupIdsData[replacement.groupId]}
                                        value={
                                          baseProductFormulationIds[
                                            baseFormulation.formulationId
                                          ]?.weight
                                            ? baseProductFormulationIds[
                                              baseFormulation.formulationId
                                            ].weight
                                            : ''
                                        }
                                        onChange={(event) =>
                                          onWeightChange(
                                            event,
                                            baseFormulation.formulationId
                                          )
                                        }
                                        onFocus={(event) =>
                                          handleFocus(
                                            event,
                                            baseFormulation.formulationId
                                          )
                                        }
                                      />
                                    </div>
                                  </td>
                                </tr>
                              );
                            }
                          )}
                        </>
                      )}

                        {replacementGroupList && (replacementGroupList.length > 0 && replacementGroupList.filter((el: any) => {
                          const searchInput = searchValue.toLowerCase();
                          return filterValues(selectedTab,el.groupName,groupIdsData,searchInput,el.groupId)
                        }).length > 0) && (
                        <>
                          <tr>
                            <td colSpan={selectedProductFormulationIds?.length ? selectedProductFormulationIds?.length+3 : 3}>
                              <div className="firstDiv">
                                <label htmlFor="test">Replacement Groups</label>
                              </div>
                            </td>
                          </tr>

                          {replacementGroupList.filter((el: any) => {
                            const searchInput = searchValue.toLowerCase();
                            return filterValues(selectedTab,el.groupName,groupIdsData,searchInput,el.groupId)
                          }).map(
                            (replacement: any, index: number) => {
                              return (
                                <tr key={index}>
                                  <td>
                                    <input
                                      type="checkbox"
                                      id="group_ids"
                                      name="group_ids"
                                      value={replacement.groupId}
                                      checked={!!groupIdsData[replacement.groupId]}
                                      onChange={onChangeCheckBox}
                                    />
                                  </td>
                                  <td>
                                    <div className="d-flex align-items-center">
                                      <span>
                                        {replacement.groupName}
                                        <br />
                                        {replacement.replacement}
                                      </span>
                                    </div>
                                  </td>
                                  {
                                    selectedProductFormulationIds?.length ? selectedProductFormulationIds?.map((formulation:any)=>{
                                      let replacementGroupData:any = {};
                                      for (const ele of formulation?.formulationData) {
                                          if (ele?.replacementGroupName !== null) {
                                            replacementGroupData = {
                                              replacementGroupName : ele?.replacementGroupName,
                                              percentage : ele?.percentage,
                                              weight : ele?.weight
                                            } ;
                                              break; // Break out of the loop once a non-null plantReplacementName is found
                                          }
                                      }
                                      return (
                                      <td>
                                      <div className="input-box">
                                      <input
                                        type="text"
                                        id="baseProductFormulationIds"
                                        className={`groupField-Input`}
                                        name={formulation.formulationId}
                                        value={replacement.groupName == replacementGroupData?.replacementGroupName ? `${Number(replacementGroupData?.percentage)?.toFixed(2)}%` || '-' : '-'}
                                        readOnly={true}
                                        style={{textAlign:'center'}}
                                        
                                      />

                                      <input
                                        type="text"
                                        id="weightBaseProductIds"
                                        name={formulation.formulationId}
                                        className={`groupField-Input`}
                                        readOnly={true}
                                        value={replacement.groupName == replacementGroupData?.replacementGroupName ? Number(replacementGroupData?.weight)?.toFixed(2) || '-' : '-'}
                                        style={{textAlign:'center'}}
                                      />
                                    </div>
                                      </td>
                                    )
                                      })
                                  : null
                                  }
                                  

                                  <td>
                                    <div className="input-box">
                                      <input
                                        type="text"
                                        id="groupId"
                                        className={`groupField-Input ${toggle ? 'active' : ''
                                          }`}
                                        name={replacement.groupId}
                                        // readOnly={!groupIdsData[replacement.groupId]}
                                        value={
                                          groupIdsData[replacement.groupId]?.percent
                                            ? groupIdsData[replacement.groupId]
                                              .percent
                                            : ''
                                        }
                                        onChange={(event) =>
                                          onPercentChange(event, replacement.groupId)
                                        }
                                        onFocus={(event) =>
                                          handleFocus(event, replacement.groupId)
                                        }
                                      />

                                      <input
                                        type="text"
                                        id="weight"
                                        name={replacement.groupId}
                                        value={
                                          groupIdsData[replacement.groupId]?.weight
                                            ? groupIdsData[replacement.groupId].weight
                                            : ''
                                        }
                                        className={`groupField-Input ${toggle ? '' : 'active'
                                          }`}
                                        onChange={(event) =>
                                          onWeightChange(event, replacement.groupId)
                                        }
                                        onFocus={(event) =>
                                          handleFocus(event, replacement.groupId)
                                        }
                                      />
                                    </div>
                                  </td>
                                </tr>
                              );
                            }
                          )}
                        </>
                      )}
                      {filteredData && (filteredData.length > 0 &&
                      filteredData.filter((el: any) => {
                        const searchInput = searchValue.toLowerCase();
                        return filterValues(selectedTab,el.plantName,additivePlantReplacementIds,searchInput,el.additives_plant_replacement_id)
                      }).length > 0) && (
                        <>
                          <tr>
                            <td colSpan={selectedProductFormulationIds?.length ? selectedProductFormulationIds?.length+3 : 3}>
                              <div className="firstDiv">
                                <label htmlFor="test">
                                  Replacements / Lab Samples
                                </label>
                              </div>
                            </td>
                          </tr>
                          {filteredData.filter((el: any) => {
                            const searchInput = searchValue.toLowerCase();
                            return filterValues(selectedTab,el.plantName,additivePlantReplacementIds,searchInput,el.additives_plant_replacement_id)
                          }).map((replacement: any, index: number) => {
                            return (
                              <tr key={index}>
                                <td>
                                  <input
                                    type="checkbox"
                                    id="additives_plant_replacement_ids"
                                    name="additives_plant_replacement_ids"
                                    value={replacement.additives_plant_replacement_id}
                                    checked={
                                      !!additivePlantReplacementIds[
                                      replacement.additives_plant_replacement_id
                                      ]
                                    }
                                    onChange={onChangeCheckBox}
                                  />
                                </td>
                                <td>
                                  <div className="d-flex align-items-center mb-2">
                                    <span>{replacement.plantName}</span>
                                  </div>
                                  {replacement &&
                                    replacement?.extractionSample &&
                                    replacement?.extractionSample.length
                                    ? replacement?.extractionSample?.map(
                                      (el: LabSample, sampleIndex: number) => (
                                        <div key={sampleIndex}>
                                          {el.labSamples.map(
                                            (
                                              labSample: any,
                                              labSampleIndex: number
                                            ) => (
                                              <div
                                                className="d-flex align-items-center"
                                                key={labSampleIndex}
                                              >
                                                <input
                                                  type="radio"
                                                  name={`labSample_${index}`}
                                                  value={labSample.lab_sample_id}
                                                  checked={
                                                    additivePlantReplacementIds[
                                                      replacement
                                                        .additives_plant_replacement_id
                                                    ]?.sample_id == el.lab_sample_id
                                                  }
                                                  onChange={() =>
                                                    onChangeRadioButton(
                                                      replacement.additives_plant_replacement_id,
                                                      el.lab_sample_id, 'replacementIngredients'
                                                    )
                                                  }
                                                />
                                                <label
                                                  className="ms-2"
                                                  htmlFor={`labSample_${index}`}
                                                >
                                                 
                                                  {labSample.sample_no}[ {labSample.forms.name},{labSample.labSamplesSuppliers?labSample.labSamplesSuppliers.supplier_name:""}]                                                                                                    
                                                </label>
                                              </div>
                                            )
                                          )}
                                        </div>
                                      )
                                    )
                                    : ''}
                                </td>

                                {
                                    selectedProductFormulationIds?.length ? selectedProductFormulationIds?.map((formulation:any)=>{
                                      let plantReplacementData:any = {};
                                      for (const ele of formulation?.formulationData) {
                                          if (ele?.plantReplacementName !== null) {
                                            plantReplacementData = {
                                              plantReplacementName : ele?.plantReplacementName,
                                              percentage : ele?.percentage,
                                              weight : ele?.weight
                                            } ;
                                              break; // Break out of the loop once a non-null plantReplacementName is found
                                          }
                                      }
                                      return (
                                      <td>
                                      <div className="input-box">
                                      <input
                                        type="text"
                                        id="baseProductFormulationIds"
                                        className={`groupField-Input`}
                                        name={formulation.formulationId}
                                        value={replacement.plantName == plantReplacementData?.plantReplacementName ? `${Number(plantReplacementData?.percentage)?.toFixed(2)}%` || '-' : '-'}
                                        readOnly={true}
                                        style={{textAlign:'center'}}
                                        
                                      />

                                      <input
                                        type="text"
                                        id="weightBaseProductIds"
                                        name={formulation.formulationId}
                                        className={`groupField-Input`}
                                        readOnly={true}
                                        value={replacement.plantName == plantReplacementData?.plantReplacementName ? Number(plantReplacementData?.weight)?.toFixed(2) || '-' : '-'}
                                        style={{textAlign:'center'}}
                                      />
                                    </div>
                                      </td>
                                    )
                                      })
                                    : null
                                  }

                                <td>
                                  <div className="input-box">
                                    <input
                                      type="text"
                                      id="additivesPlantReplacementId"
                                      className={`groupField-Input ${toggle ? 'active' : ''
                                        }`}
                                      name={
                                        replacement.additives_plant_replacement_id
                                      }
                                      value={
                                        additivePlantReplacementIds[
                                          replacement.additives_plant_replacement_id
                                        ]?.percent
                                          ? additivePlantReplacementIds[
                                            replacement
                                              .additives_plant_replacement_id
                                          ]?.percent
                                          : ''
                                      }
                                      onChange={(event) =>
                                        onPercentChange(
                                          event,
                                          replacement.additives_plant_replacement_id
                                        )
                                      }
                                      onFocus={(event) =>
                                        handleFocus(
                                          event,
                                          replacement.additives_plant_replacement_id
                                        )
                                      }
                                    />
                                    <input
                                      type="text"
                                      id="additivesPlantReplacementIdweight"
                                      name={
                                        replacement.additives_plant_replacement_id
                                      }
                                      className={`groupField-Input ${toggle ? '' : 'active'
                                        }`}
                                      value={
                                        additivePlantReplacementIds[
                                          replacement.additives_plant_replacement_id
                                        ]?.weight
                                          ? additivePlantReplacementIds[
                                            replacement
                                              .additives_plant_replacement_id
                                          ]?.weight
                                          : ''
                                      }
                                      onFocus={(event) =>
                                        handleFocus(
                                          event,
                                          replacement.additives_plant_replacement_id
                                        )
                                      }
                                      onChange={(event) =>
                                        onWeightChange(
                                          event,
                                          replacement.additives_plant_replacement_id
                                        )
                                      }
                                    />
                                  </div>
                                </td>
                              </tr>
                            );
                          })}
                        </>
                      )}

                      {productAdditivePicklist &&
                      (productAdditivePicklist.length > 0 && productAdditivePicklist.filter((obj: any) => {
                      const searchInput = searchValue.toLowerCase();
                        return (
                          filterNonReplaceValues(obj?.plant_extraction_id, selectedTab, obj?.label, userProductadditiveIds, searchInput, obj.value)
                        );
                        }).length > 0) && (
                        <>
                          <tr>
                            <td colSpan={selectedProductFormulationIds?.length ? selectedProductFormulationIds?.length+3 : 3}>
                              <div className="firstDiv">
                                <label htmlFor="test">Non-Replaced Ingredients</label>
                              </div>
                            </td>
                          </tr>
                          {productAdditivePicklist
                            .filter((obj: any) => {
                              const searchInput = searchValue.toLowerCase();
                              return (
                                filterNonReplaceValues(obj?.plant_extraction_id, selectedTab, obj?.label, userProductadditiveIds, searchInput, obj.value)
                              );
                            }).map((replacement: any, index: number) => {
                            return (
                              <tr key={index}>
                                <td>
                                  <input
                                    type="checkbox"
                                    id="user_product_additives_ids"
                                    name="user_product_additives_ids"
                                    value={replacement.value}
                                    checked={
                                      !!userProductadditiveIds[replacement.value]
                                    }
                                    onChange={onChangeCheckBox}
                                  />
                                </td>
                                <td>
                                  <div className="d-flex align-items-center">
                                    <span>{replacement.label}</span>
                                  </div>
                                </td>

                                {
                                    selectedProductFormulationIds?.length ? selectedProductFormulationIds?.map((formulation:any)=>{
                                      let NonReplacedIngredientData:any = {};
                                      for (const ele of formulation?.formulationData) {
                                        
                                          if (ele?.user_product_additives_id && ele?.productAdditives?.plant_extraction_id == null ) {
                                            NonReplacedIngredientData = {
                                              additiveName : ele?.additiveName,
                                              percentage : ele?.percentage,
                                              weight : ele?.weight,
                                              user_product_additives_id: ele?.user_product_additives_id
                                            } ;
                                              break; // Break out of the loop once a non-null plantReplacementName is found
                                                         
                                          }
                                      }
                                      
                                      return (
                                      <td>
                                      <div className="input-box">
                                      <input
                                        type="text"
                                        id="baseProductFormulationIds"
                                        className={`groupField-Input`}
                                        name={formulation.formulationId}
                                        value={NonReplacedIngredientData['additiveName'] ? replacement?.value == NonReplacedIngredientData?.user_product_additives_id ? `${Number(NonReplacedIngredientData?.percentage)?.toFixed(2)}%` || '-' : '-':'-'}
                                        readOnly={true}
                                        style={{textAlign:'center'}}
                                      />

                                      <input
                                        type="text"
                                        id="weightBaseProductIds"
                                        name={formulation.formulationId}
                                        className={`groupField-Input`}
                                        readOnly={true}
                                        value={NonReplacedIngredientData['additiveName'] ?  replacement?.value == NonReplacedIngredientData?.user_product_additives_id ? Number(NonReplacedIngredientData?.weight)?.toFixed(2) || '-' : '-' : '-'}
                                        style={{textAlign:'center'}}
                                      />
                                    </div>
                                      </td>
                                    )
                                      })
                                  : null
                                  }
                                  

                                <td>
                                  <div className="input-box">
                                    <input
                                      type="text"
                                      id="userProductadditiveId"
                                      name={replacement.value}
                                      className={`groupField-Input ${toggle ? 'active' : ''
                                        }`}
                                      value={
                                        userProductadditiveIds[replacement.value]
                                          ?.percent
                                          ? userProductadditiveIds[
                                            replacement.value
                                          ].percent
                                          : ''
                                      }
                                      onFocus={(event) =>
                                        handleFocus(event, replacement.value)
                                      }
                                      onChange={(event) =>
                                        onPercentChange(event, replacement.value)
                                      }
                                    />
                                    <input
                                      type="text"
                                      id="userProductadditiveIdWeight"
                                      className={`groupField-Input ${toggle ? '' : 'active'
                                        }`}
                                      name={replacement.value}
                                      value={
                                        userProductadditiveIds[replacement.value]
                                          ?.weight
                                          ? userProductadditiveIds[
                                            replacement.value
                                          ].weight
                                          : ''
                                      }
                                      onFocus={(event) =>
                                        handleFocus(event, replacement.value)
                                      }
                                      onChange={(event) =>
                                        onWeightChange(event, replacement.value)
                                      }
                                    />
                                  </div>
                                </td>
                              </tr>
                            );
                          })}
                        </>
                      )}

                      {productAdditve && (productAdditve.length > 0 && productAdditve.filter((el: any) => {
                        return filterValues(selectedTab,el?.additive_name,additiveProductIds,searchValue.toLowerCase(),el.id)
                      }).length > 0) && productAdditve.length > 0 && (
                        <>
                          <tr>
                            <td colSpan={selectedProductFormulationIds?.length ? selectedProductFormulationIds?.length+3 : 3}>
                              <div className="firstDiv">
                                <label htmlFor="test">Additives</label>
                              </div>
                            </td>
                          </tr>
                          {productAdditve.filter((el: any) => {
                            const searchInput = searchValue.toLowerCase();
                            return filterValues(selectedTab,el?.additive_name,additiveProductIds,searchInput,el.id)
                          }).map(
                            (productAdditve: any, index: number) => {
                              return (
                                <tr key={index}>
                                  <td>
                                    <input
                                      type="checkbox"
                                      id="additivesIds"
                                      name="additivesIds"
                                      value={productAdditve?.id}
                                      checked={
                                        !!additiveProductIds[productAdditve?.id]
                                      }
                                      onChange={(event) =>
                                        onChangeCheckBox(
                                          event,
                                          productAdditve?.additive_id
                                        )
                                      }
                                    />
                                  </td>

                                  <td>
                                    <div className="d-flex align-items-center">
                                      <span>
                                        {productAdditve.additive_name}{' '}
                                        {productAdditve.functionalities.length > 0 ? (
                                          <span>
                                            [
                                            {productAdditve.functionalities
                                              .map((el: any) => el.name)
                                              .join(', ')}
                                            ]
                                          </span>
                                        ) : (
                                          ''
                                        )}
                                      </span>
                                    </div>

                                    {productAdditve &&
                                    productAdditve?.additive.plants_extraction &&
                                    productAdditve?.additive.plants_extraction.extractionSample &&
                                    productAdditve?.additive.plants_extraction.extractionSample.length
                                    ? productAdditve?.additive.plants_extraction.extractionSample?.map(
                                      (el: LabSample, sampleIndex: number) => (
                                        <div key={sampleIndex}>
                                          {el.labSamples.map(
                                            (
                                              labSample: any,
                                              labSampleIndex: number
                                            ) => (
                                              <div
                                                className="d-flex align-items-center"
                                                key={labSampleIndex}
                                              >
                                                <input
                                                  type="radio"
                                                  name={`lab_Sample_${index}`}
                                                  value={labSample.lab_sample_id}
                                                 // checked={ additiveProductIds[productAdditve?.id ]?.sample_id == el.lab_sample_id}
                                                  onChange={() =>
                                                    onChangeRadioButton(
                                                      productAdditve?.id,
                                                      el.lab_sample_id, 'additiveProductIds'
                                                    )
                                                  }
                                                />
                                                <label
                                                  className="ms-2"
                                                  htmlFor={`labSample_${index}`}
                                                >
                                                 
                                                  {labSample.sample_no}[ {labSample.forms.name},{labSample.labSamplesSuppliers?labSample.labSamplesSuppliers.supplier_name:""}]                                                                                                    
                                                </label>
                                              </div>
                                            )
                                          )}
                                        </div>
                                      )
                                    )
                                    : ''}
                                    <div className="d-flex align-items-center"></div>
                                  </td>

                                  {
                                    selectedProductFormulationIds?.length ? selectedProductFormulationIds?.map((formulation:any)=>{
                                      let additiveData:any = {};
                                      for (const ele of formulation?.formulationData) {
                                          if (ele?.additiveName !== null) {
                                            additiveData = {
                                              additiveName : ele?.additiveName,
                                              percentage : ele?.percentage,
                                              weight : ele?.weight
                                            } ;
                                              break; // Break out of the loop once a non-null plantReplacementName is found
                                          }
                                      }
                                      return (
                                      <td>
                                      <div className="input-box">
                                      <input
                                        type="text"
                                        id="baseProductFormulationIds"
                                        className={`groupField-Input`}
                                        name={formulation.formulationId}
                                        value={productAdditve.additive_name == additiveData?.additiveName ? `${Number(additiveData?.percentage).toFixed(2)}%` || '-' : '-'}
                                        readOnly={true}
                                        style={{textAlign:'center'}}
                                        
                                      />

                                      <input
                                        type="text"
                                        id="weightBaseProductIds"
                                        name={formulation.formulationId}
                                        className={`groupField-Input`}
                                        readOnly={true}
                                        value={productAdditve.additive_name == additiveData?.additiveName ? Number(additiveData?.weight).toFixed(2) || '-' : '-'}
                                        style={{textAlign:'center'}}
                                      />
                                    </div>
                                      </td>
                                    )
                                      })
                                      : null
                                  }

                                  <td>
                                    <div className="input-box">
                                      <input
                                        type="text"
                                        id="additiveProductPercentageIds"
                                        className={`groupField-Input ${toggle ? 'active' : ''
                                          }`}
                                        name={productAdditve?.id}
                                        value={
                                          additiveProductIds[productAdditve?.id]
                                            ?.percent
                                            ? additiveProductIds[productAdditve?.id]
                                              .percent
                                            : ''
                                        }
                                        onChange={(event) =>
                                          onPercentChange(
                                            event,
                                            productAdditve?.id,
                                            productAdditve.additive_id
                                          )
                                        }
                                        onFocus={(event) =>
                                          handleFocus(
                                            event,
                                            productAdditve?.id,
                                            productAdditve.additive_id
                                          )
                                        }
                                      />

                                      <input
                                        type="text"
                                        id="additiveWeightIds"
                                        name={productAdditve?.id}
                                        className={`groupField-Input ${toggle ? '' : 'active'
                                          }`}
                                        value={
                                          additiveProductIds[productAdditve?.id]
                                            ?.weight
                                            ? additiveProductIds[productAdditve?.id]
                                              .weight
                                            : ''
                                        }
                                        onChange={(event) =>
                                          onWeightChange(
                                            event,
                                            productAdditve?.id,
                                            productAdditve?.additive_id
                                          )
                                        }
                                        onFocus={(event) =>
                                          handleFocus(
                                            event,
                                            productAdditve?.id,
                                            productAdditve?.additive_id
                                          )
                                        }
                                      />
                                    </div>
                                  </td>
                                </tr>
                              );
                            }
                          )}
                        </>
                      )}
                      {filterPlantBasedIngredients &&
                      (filterPlantBasedIngredients.length > 0 &&
                      filterPlantBasedIngredients.filter((el: any) => {
                        return filterValues(selectedTab, el.label,userProductadditiveIds,searchValue.toLowerCase(),el.value)
                        }).length > 0) && (
                          <>
                            <tr>
                              <td colSpan={selectedProductFormulationIds?.length ? selectedProductFormulationIds?.length+3 : 3}>
                                <div className="firstDiv">
                                  <label htmlFor="test">
                                    Plant Based Ingredients
                                  </label>
                                </div>
                              </td>
                            </tr>
                            {filterPlantBasedIngredients.filter((el: any) => {
                              return filterValues(selectedTab, el.label,userProductadditiveIds,searchValue.toLowerCase(),el.value)
                            }).map((replacement: any, index: number) => {
                              return (
                                <tr key={index}>
                                  <td>
                                    <input
                                      type="checkbox"
                                      id="user_product_additives_ids"
                                      name="user_product_additives_ids"
                                      value={replacement.value}
                                      checked={
                                        !!userProductadditiveIds[replacement.value]
                                      }
                                      onChange={onChangeCheckBox}
                                    />
                                  </td>
                                  <td>
                                    <div className="d-flex align-items-center">
                                      <span>{replacement.label}</span>
                                    </div>
                                    {replacement &&
                                      replacement?.extractionSample &&
                                      replacement?.extractionSample.length
                                      ? replacement?.extractionSample?.map(
                                        (el: LabSample, sampleIndex: number) => (
                                          <div key={sampleIndex}>
                                            {el.labSamples.map(
                                              (
                                                labSample: any,
                                                labSampleIndex: number
                                              ) => (
                                                <div
                                                  className="d-flex align-items-center"
                                                  key={labSampleIndex}
                                                >
                                                  <input
                                                    type="radio"
                                                    name={`labSample_${index}`}
                                                    value={labSample.lab_sample_id}
                                                    checked={
                                                      userProductadditiveIds[
                                                        replacement.value
                                                      ]?.sample_id == el.lab_sample_id
                                                    }
                                                    onChange={() =>
                                                      onChangeRadioButton(
                                                        replacement.value,
                                                        el.lab_sample_id, 'plantBasedIngredients'
                                                      )
                                                    }
                                                  />
                                                  <label
                                                    className="ms-2"
                                                    htmlFor={`labSample_${index}`}
                                                  >
                                                    {labSample.sample_name},
                                                    {labSample.sample_no}
                                                  </label>
                                                </div>
                                              )
                                            )}
                                          </div>
                                        )
                                      )
                                      : ''}
                                  </td>

                                  {
                                    selectedProductFormulationIds?.length ? selectedProductFormulationIds?.map((formulation:any)=>{
                                      let additiveData:any = {};
                                      for (const ele of formulation?.formulationData) {
                                          if (ele?.productAdditives && ele?.additiveName && ele?.productAdditives?.plant_extraction_id) {
                                            additiveData = {
                                              additiveName : ele?.additiveName,
                                              percentage : ele?.percentage,
                                              weight : ele?.weight
                                            } ;
                                              break; // Break out of the loop once a non-null plantReplacementName is found
                                          }
                                      }
                                      
                                      return (
                                      <td>
                                      <div className="input-box">
                                      <input
                                        type="text"
                                        id="baseProductFormulationIds"
                                        className={`groupField-Input`}
                                        name={formulation.formulationId}
                                        value={replacement.label == additiveData?.additiveName ? `${Number(additiveData?.percentage)?.toFixed(2)}%` || '-' : '-'}
                                        readOnly={true}
                                        style={{textAlign:'center'}}
                                        
                                      />

                                      <input
                                        type="text"
                                        id="weightBaseProductIds"
                                        name={formulation.formulationId}
                                        className={`groupField-Input`}
                                        readOnly={true}
                                        value={replacement.label == additiveData?.additiveName ? Number(additiveData?.weight)?.toFixed(2) || '-' : '-'}
                                        style={{textAlign:'center'}}
                                      />
                                    </div>
                                      </td>
                                    )
                                      })
                                      : null
                                  }


                                  <td>
                                    <div className="input-box">
                                      <input
                                        type="text"
                                        id="userProductadditiveId"
                                        name={replacement.value}
                                        className={`groupField-Input ${toggle ? 'active' : ''
                                          }`}
                                        value={
                                          userProductadditiveIds[replacement.value]
                                            ?.percent
                                            ? userProductadditiveIds[
                                              replacement.value
                                            ].percent
                                            : ''
                                        }
                                        onFocus={(event) =>
                                          handleFocus(event, replacement.value)
                                        }
                                        onChange={(event) =>
                                          onPercentChange(event, replacement.value)
                                        }
                                      />
                                      <input
                                        type="text"
                                        id="userProductadditiveIdWeight"
                                        className={`groupField-Input ${toggle ? '' : 'active'
                                          }`}
                                        name={replacement.value}
                                        value={
                                          userProductadditiveIds[replacement.value]
                                            ?.weight
                                            ? userProductadditiveIds[
                                              replacement.value
                                            ].weight
                                            : ''
                                        }
                                        onFocus={(event) =>
                                          handleFocus(event, replacement.value)
                                        }
                                        onChange={(event) =>
                                          onWeightChange(event, replacement.value)
                                        }
                                      />
                                    </div>
                                  </td>
                                </tr>
                              );
                            })}
                          </>
                        )}
                      {!replacementGroupList &&
                        !filteredData &&
                        !productAdditivePicklist && (
                          <>
                            <tr>
                              <td colSpan={6}>
                                <div
                                  className={
                                    'd-flex mt-2 justify-content-center align-items-center flex-wrap'
                                  }
                                >
                                  No Record Present
                                </div>
                              </td>
                            </tr>
                          </>
                        )}
                    </tbody>
                  </table>
                </div>
              </>
            )}


            <div className="align-items-center d-flex flex-wrap justify-content-end pt-3 position-sticky bottom-0 bg-white pb-3">
              {nextStep ? (
                <>
                  <button
                    type="button"
                    className="btn btn-primary ms-2"
                    onClick={handleBack}
                  >
                    Back
                  </button>
                  <button
                    disabled={
                      replacementGroupData &&
                        replacementGroupData?.formulationName?.length > 0 &&
                        formulationData &&
                        (Object.keys(formulationData?.additivePlantReplacementIds)
                          ?.length > 0 ||
                          Object.keys(formulationData?.groupIds)?.length > 0 ||
                          Object.keys(formulationData?.additiveProductIds)?.length >
                          0 ||
                          Object.keys(formulationData?.baseProductFormulationIds)
                            ?.length > 0 ||
                          Object.keys(formulationData?.userProductadditiveIds)?.length >
                          0)
                        ? false
                        : true
                    }
                    type="button"
                    className="btn btn-primary ms-2"
                    onClick={handleSubmit}
                  >
                    Submit
                  </button>
                </>
              ) : (
                <>
                  {
                    selectedOption === 'weight' ? <> Total Weight: {Number(calculate).toFixed(3)} </> : ''
                  }

                  <button
                    disabled={
                      replacementGroupData &&
                        replacementGroupData?.formulationName?.length > 0 &&
                        formulationData &&
                        (Object.keys(formulationData?.additivePlantReplacementIds)
                          ?.length > 0 ||
                          Object.keys(formulationData?.groupIds)?.length > 0 ||
                          Object.keys(formulationData?.additiveProductIds)?.length >
                          0 ||
                          Object.keys(formulationData?.baseProductFormulationIds)
                            ?.length > 0 ||
                          Object.keys(formulationData?.userProductadditiveIds)?.length >
                          0) && calculate
                        ? false
                        : true
                    }
                    type="button"
                    className="btn btn-primary ms-2"
                    onClick={handleNext}
                  >
                    Next
                  </button>
                </>
              )}
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default AddProductFormulation;