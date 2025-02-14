import { MessageAlertDiv,GetFormListOption } from '../../helper';
import React, { ChangeEvent, useEffect, useState } from 'react';
import * as Images from '../../assets/images';
import { pushAlertMessage } from '../../slices';
import { getFormList } from '../../slices/foodCategory';
import { useAppDispatch } from '../../hooks';
import TinyMCEEditor from '../Editor';
import Select, {
  MultipleSelect,
  ReactMultiSelectInterface,
  ReactSelectInterface,
} from '../Select';
import { useSelector } from 'react-redux';
import _ from 'lodash';
import { getProductVersion } from '../../slices/productVersion';
type Props = {
  submit: (replacementGroupData: any) => void;
  close: () => void;
  title: string;
  filteredData: any;
  productId: number;
  currentEditGroup: any;
  productAdditivePicklist: [];
  productAdditve: [];
  replacementGroupList: [];
  productTeamMemberList: [];
  productKPIList: [] | any;
  formulationDataForKPI: any;
  filterBaseFormultion: [];
  filterPlantBasedIngredients:[];
  isEdit: boolean;
  productData: any;
  productVersionsData: any;
  productKpiData: any
};
type TotalWeight = {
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
  id:number,
  weight:string
}
export const setGroupIdsFunc = (currentEditGroup: any) => {
  const groupIds: any = {};
  if (
    currentEditGroup &&
    currentEditGroup.formulationData &&
    currentEditGroup.formulationId > 0
  ) {
    currentEditGroup.formulationData.forEach((grp: any) => {
      if (grp.groupId && grp.groupId > 0) {
        if (grp.weight !== null) {
          Object.assign(groupIds, {
            [grp.groupId]: {
              checked: true,
              weight: grp.weight,
              measurement_type: 'weight',
            },
          });
        } else if (grp.percentage !== null) {
          Object.assign(groupIds, {
            [grp.groupId]: {
              checked: true,
              percent: grp.percentage,
              measurement_type: 'percentage',
            },
          });
        }
      }
    });
  }
  return groupIds;
};
export const setBasedFormulationFun = (currentEditGroup: any) => {
  const baseProductFormulationIds: any = {};
  if (
    currentEditGroup &&
    currentEditGroup.formulationData &&
    currentEditGroup.formulationId > 0
  ) {
    currentEditGroup.formulationData.map((grp: any) => {
      if (grp.baseProductFormulationId && grp.baseProductFormulationId > 0) {
        if (grp.weight !== null) {
          Object.assign(baseProductFormulationIds, {
            [grp.baseProductFormulationId]: {
              checked: true,
              weight: grp.weight,
              measurement_type: grp.measurement_type || 'weight',
            },
          });
        } else if (grp.percentage !== null) {
          Object.assign(baseProductFormulationIds, {
            [grp.baseProductFormulationId]: {
              checked: true,
              percent: grp.percentage,
              measurement_type: grp.measurement_type || 'percentage',
            },
          });
        }
      }
    });
  }
  return baseProductFormulationIds;
};
export const setAdditivePlantReplacementIdsFunc = (currentEditGroup: any) => {
  const additivePlantReplacementIds: any = {};
  if (
    currentEditGroup &&
    currentEditGroup.formulationData &&
    currentEditGroup.formulationId > 0
  ) {
    currentEditGroup.formulationData.map((grp: any) => {
      if (
        grp.additivePlantReplacementId &&
        grp.additivePlantReplacementId > 0
      ) {
        if (grp.weight !== null) {
          Object.assign(additivePlantReplacementIds, {
            [grp.additivePlantReplacementId]: {
              checked: true,
              weight: grp.weight,
              measurement_type: grp.measurement_type || 'weight',
              ...(grp.labSampleId && { sample_id: grp.labSampleId }),
            },
          });
        } else if (grp.percentage !== null) {
          Object.assign(additivePlantReplacementIds, {
            [grp.additivePlantReplacementId]: {
              checked: true,
              percent: grp.percentage,
              measurement_type: grp.measurement_type || 'percentage',
              ...(grp.labSampleId && { sample_id: grp.labSampleId }),
            },
          });
        }
      }
    });
  }
  return additivePlantReplacementIds;
};
export const setAdditiveIdsFunc = (currentEditGroup: any) => {
  const userProductadditiveIds: any = {};
  if (
    currentEditGroup &&
    currentEditGroup.formulationData &&
    currentEditGroup.formulationId > 0
  ) {
    currentEditGroup.formulationData.map((grp: any) => {
      if (grp.productAdditives?.id && grp.productAdditives?.id > 0 && !(grp?.productAdditives?.additive && grp?.productAdditives?.additive?.enumber)) {
        if (grp.weight !== null) {
          userProductadditiveIds[grp.productAdditives?.id] = {
            ...(userProductadditiveIds[grp.productAdditives?.id] || {}),
            checked: true,
            weight: grp.weight,
            measurement_type: grp.measurement_type || 'weight',
            ...(grp.labSampleId && { sample_id: grp.labSampleId }),
          };
        } else if (grp.percentage !== null) {
          userProductadditiveIds[grp.productAdditives?.id] = {
            ...(userProductadditiveIds[grp.productAdditives?.id] || {}),
            checked: true,
            percent: grp.percentage,
            measurement_type: grp.measurement_type || 'percentage',
            ...(grp.labSampleId && { sample_id: grp.labSampleId }),
          };
        }
      }
    });
  }

  return userProductadditiveIds;
};
export const setProductAdditiveIds = (currentEditGroup: any) => {
  const additiveProductIds: any = {};
  if (
    currentEditGroup &&
    currentEditGroup.formulationData &&
    currentEditGroup.formulationId > 0
  ) {
    currentEditGroup.formulationData.map((grp: any) => {
      if (grp?.additiveId && grp?.additiveId > 0) {
        if (grp.weight !== null) {
          additiveProductIds[grp.productAdditives?.id] = {
            ...(additiveProductIds[grp.productAdditives?.id] || {}),
            checked: true,
            weight: grp.weight,
            sample_id: grp.labSampleId,
            measurement_type: grp.measurement_type || 'weight',
            additiveId: grp?.additiveId,
          };
        } else if (grp.percentage !== null) {
          additiveProductIds[grp.productAdditives?.id] = {
            ...(additiveProductIds[grp.productAdditives?.id] || {}),
            checked: true,
            percent: grp.percentage,
            measurement_type: grp.measurement_type || 'percentage',
            additiveId: grp?.additiveId,
          };
        }
      }
    });
  }
  return additiveProductIds;
};

export const setReplacementGroupDataFunc = (currentEditGroup: any) => {
  const replacementGroupData: any = {
    formulationId: 0,
    formulationName: '',
    formulationData: {
      groupIds: {},
      additivePlantReplacementIds: {},
      userProductadditiveIds: {},
      additiveProductIds: {},
    },
  };
  if (
    currentEditGroup &&
    currentEditGroup.formulationData &&
    currentEditGroup.formulationId > 0
  ) {
    replacementGroupData.formulationId = currentEditGroup.formulationId;
    replacementGroupData.formulationName = currentEditGroup.formulationName;
    replacementGroupData.formulationData.groupIds =
      setGroupIdsFunc(currentEditGroup);
    replacementGroupData.formulationData.additivePlantReplacementIds =
      setAdditivePlantReplacementIdsFunc(currentEditGroup);
    replacementGroupData.formulationData.userProductadditiveIds =
      setAdditiveIdsFunc(currentEditGroup);
    replacementGroupData.formulationData.additiveProductIds =
      setProductAdditiveIds(currentEditGroup);
    replacementGroupData.formulationData.baseProductFormulationIds =
      setBasedFormulationFun(currentEditGroup);
  }
  return replacementGroupData;
};

const updatePercentOnToggle = (groupIdsData: any) => {
  const data = { ...groupIdsData };
  for (const key in data) {
    const item = data[key];
    if ('percent' in item) {
      item.percent = '';
    }
  }
  return data;
};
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
        const percentage = ((weight / totalWeight) * 100).toFixed(3);
        group.percent = percentage + '%';
      }
    }
  }

  return groupdIds;
};

const fitlerTotalWeight =(currentEditGroup:any)=>{
  const copyData: any = [];
  currentEditGroup.formulationData.forEach((el: any) => {
    if (el.weight !== null && el.groupId !== null) {
      copyData.push({ id: el.groupId, weight: el.weight });
    } else if (el.weight !== null && el.additivePlantReplacementId) {
      copyData.push({
        id: el.additivePlantReplacementId,
        weight: el.weight,
      });
    } else if (el.weight !== null && el.user_product_additives_id) {
      copyData.push({
        id: el.user_product_additives_id,
        weight: el.weight,
      });
    } else if (el.weight !== null && el.baseProductFormulationId) {
      copyData.push({ id: el.baseProductFormulationId, weight: el.weight });
    }
  });
  return copyData
}
const EditProductFormulation = (props: Props) => {
  const dispatch = useAppDispatch();
  const {
    submit,
    title,
    filteredData,
    productId,
    currentEditGroup,
    productAdditivePicklist,
    productAdditve,
    replacementGroupList,
    productTeamMemberList,
    productKPIList,
    formulationDataForKPI,
    filterBaseFormultion,
    filterPlantBasedIngredients,
    isEdit,
    productData,
    productVersionsData,
    productKpiData
  } = props; 
  
  const [groupIdsData, setGroupIdsData] = useState<any>(
    setGroupIdsFunc(currentEditGroup)
    );
  const [xTimeOfWeightValue, setXTimeOfWeightValue] = useState();
  const [searchValue, setSearchValue] = useState<string>('');

  const [objectiveEdit,setObjectiveEdit] = useState(false)
  const [InferenceEdit,setInferenceEdit] = useState(false)
  const [loggsEdit,setLoggsEdit] = useState(false)

  const [kpiDataProp, setkpiDataProp] = useState<any>({
    preparedByUserId: 0,
    conductedByUserId: 0,
    preparationSteps: '',
    objective: '',
    inference: '',
    approvedByUserId: 0,
    formulationResult: 0,
    preparedByUserIdError: '',
    conductedByUserIdError: '',
    approvedByUserIdError: '',
    servingSize: '',
    formulationResultError: '',
    objectiveError: '',
    inferenceError: '',
    kpis: [],
    kpiVarient: null,
    kpisError: '',
    varient: '',
    flavor: '',
    version: '',
    foodCategoryId:productData?.food_category_id,
    formId:0,
  });
  const { alerts } = useSelector((state: any) => state.alerts);
  const [totalWeight, setTotalWeight] = useState<TotalWeight[]>([]);
  const [calculate, setTotalWeights] = useState<string | number>('');
  const [edit, setEdit] = useState(false);
  const [isEditTotalWeight, setIsEditTotalWeight] = useState(0);
  const [selectedOption, setSelectedOption] = useState('weight');
  const [varientsList, setVarientList] = useState<any[]>([]);
  const [flavorsList, setFlavorsList] = useState<any[]>([]);
  const [versionList, setVersionList] = useState<any[]>([
    {label:"V1", value:'Version 1'},
    {label:"V2", value:'Version 2'}]);
  const handleSelectProp = (e: ReactSelectInterface) => {
    const { name, value } = e.target;
    // setkpiDataProp({ ...kpiDataProp, [name]: value });
    // if (name == "varient"){
      //   setkpiDataProp({ ...kpiDataProp, ["flavor"]: "" });
      // }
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

  const [objectiveAndInference, setObjectiveAndInference ] = useState({
    objective:"",
    inference:""
  })

  function htmlToText(html:string) {
    var doc = new DOMParser().parseFromString(html, "text/html");
    return doc.body.textContent || "";
  }

  const handleTextAreaInput = (e:any, name:string) => {
    setObjectiveAndInference({...objectiveAndInference, [name]: e})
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
  const [additivePlantReplacementIds, setAdditivePlantReplacementIds] =
  useState<any>(setAdditivePlantReplacementIdsFunc(currentEditGroup));
  
  const [userProductadditiveIds, setAdditiveIds] = useState<any>(
    setAdditiveIdsFunc(currentEditGroup)
    );
    
  const [additiveProductIds, setFormulationAdditiveIds] = useState<any>(
    setProductAdditiveIds(currentEditGroup)
  );
  const [baseProductFormulationIds, setBaseProductFormulationIds] =
    useState<any>(setBasedFormulationFun(currentEditGroup));
  const [selectedTab, setSelectedTab] = useState<string>('');  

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
    const filteredKPIs = value ? KPIListOptions.filter((kpiItem) => kpiItem?.user_product_variant_id == value):'';
    setkpiDataProp((prevProps: any) => ({
      ...prevProps,
      kpiVarient: value,
      kpis: filteredKPIs,
      kpisError: value ? '' : 'kpi.kpisError',
    }));
  };

  const formulationData = {
    groupIds: groupIdsData,
    additivePlantReplacementIds: additivePlantReplacementIds,
    userProductadditiveIds: userProductadditiveIds,
    additiveProductIds: additiveProductIds,
    baseProductFormulationIds: baseProductFormulationIds,
  };


  const [replacementGroupData, setReplacementGroupData] = useState(
    setReplacementGroupDataFunc(currentEditGroup)
  );

  const [errorMessage, setErrorMessage] = useState<string>('');
  const [nextStep, setNextStep] = useState<boolean>(false);
  const [alertShow, setAlertShow] = useState<boolean>(true);
  const [toggle, setToggle] = useState<any>();

  const [state, setState] = useState({ comment: '', commentError: '' });

  // const [edit,setEdit] = useState(false)

  useEffect(() => {
    if (
      nextStep &&
      currentEditGroup &&
      currentEditGroup.formulationData &&
      currentEditGroup.formulationId > 0
    ) {
      setState({
        ...state,
        comment: currentEditGroup?.comment || '',
        commentError: '',
      });
    }

    if (isEdit) {
      const {
        approvedByUserId,
        conductedByUserId,
        formulationResult,
        preparationSteps,
        objective,
        inference,
        preparedByUserId,
        formId,
        servingSize
      } = formulationDataForKPI;
      const kpis = currentEditGroup.kpiData;
      const kpiWithVariant = kpis.find((val: any)=>val?.user_product_variant_id);
      let selectedFlavor,selectedVarient, selectedVersion
      const selectedKpis = kpis.map((val: any) => {
        return {
          label: val.name,
          id: val.id,
          value: val.user_product_kpi_lookup_id,
          user_product_kpi_id: val.user_product_kpi_id,
          user_product_variant_id: val?.user_product_variant_id,
          isQuantify: val.is_quantify,
          is_tested_in_external_lab: val.is_tested_in_external_lab,
          lookupValue: val.user_product_kpi_lookup_value,
          observationLog: val.observation_log,
          lookupResult: val.user_product_kpi_lookup_result,
          variant_name: val?.variant_name
        };
      })
      if(selectedKpis.length>0){
        selectedVarient = selectedKpis[0].user_product_variant_id
        getProductFlavors(Number(selectedVarient))
        const matchedProductVersion = productVersionsData.data.find((productVersion: any) => productVersion.varient_id === selectedVarient);
        if (matchedProductVersion) {
          selectedFlavor = matchedProductVersion.flavor_id;
          selectedVersion = matchedProductVersion.version_name
        }
      }

      setkpiDataProp({
        ...kpiDataProp,
        approvedByUserId,
        conductedByUserId,
        formulationResult,
        preparationSteps,
        inference,
        objective,
        preparedByUserId,
        formId,
        servingSize,
        kpiVarient: kpiWithVariant ? kpiWithVariant.user_product_variant_id : null,
        kpis: selectedKpis,
        varient: selectedVarient,
        flavor: selectedFlavor,
        version: selectedVersion,
      });
      setObjectiveAndInference(
          {
            objective:objective,
            inference:inference
          }
      )
    }
  }, [currentEditGroup, nextStep]);

  useEffect(()=>{
    if(isEdit && selectedTab =='')
    {
      setSelectedTab('selected')
    }
  },[currentEditGroup])

  useEffect(() => {
    if (isEdit) {
      const copyData: any = [];
      currentEditGroup.formulationData.forEach((el: any) => {
        if (el.weight !== null && el.groupId !== null) {
          copyData.push({ id: el.groupId, weight: el.weight });
        } else if (el.weight !== null && el.additivePlantReplacementId) {
          copyData.push({
            id: el.additivePlantReplacementId,
            weight: el.weight,
          });
        } else if (el.weight !== null && el.user_product_additives_id) {
          copyData.push({
            id: el.user_product_additives_id,
            weight: el.weight,
          });
        } else if (el.weight !== null && el.baseProductFormulationId) {
          copyData.push({ id: el.baseProductFormulationId, weight: el.weight });
        }
      });
      if (copyData.length > 0) {
        setTotalWeight(copyData);
      }
      const checkToggleValue = currentEditGroup.toggle
        ? 'weight'
        : 'percentage';
      setIsEditTotalWeight(
        Number(currentEditGroup.formulationData[0].total_weight)
      );
      // setToggle(!currentEditGroup.toggle);
      // setSelectedOption(checkToggleValue);
      // if (currentEditGroup.toggle) {
      //   setEdit(currentEditGroup.toggle)
      // }
    }
  }, [currentEditGroup]);
  useEffect(() => {
    async function GetFormList() {
      await dispatch(getFormList());
    }
    GetFormList();
  }, []);

  const formList = useSelector((state: any) => state.formList);


  useEffect(() => {
    if (totalWeight) {
      const calculateWeight = totalWeight.reduce(
        (accumulator, currentValue) => {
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
        // if(version.varient_id==29){
        // }
        if (version?.food_category_id == productData?.food_category_id && version?.product_team_category_id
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
        updatedArray = {
          ...cloned,
          [id]: {
            ...additiveProductIds[id],
            additiveId: additive_id,
            checked: true,
          },
        };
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
      const { sample_id, ...rest} = userProductadditiveIds[event.currentTarget.name]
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
          ...(sample_id && ({ sample_id}))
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
      event.currentTarget.id === 'additiveWeightIds' &&
      !isNaN(+event.currentTarget.value)
    ) {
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
  const handleOptionChange = (event: ChangeEvent<HTMLInputElement>) => {
    if (event.target.value === 'weight') {
      setToggle(!toggle);
      setSelectedOption(event.target.value);
      setTotalWeight([]);
    }
    if (event.target.value === 'percentage') {
      setToggle(!toggle);
      setSelectedOption(event.target.value);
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
    if (!isEdit && !kpiDataProp.kpis.length) {
      setkpiDataProp((prevState: any) => ({
        ...prevState,
        kpisError: 'kpi.kpisError',
      }));
      error = true;
    }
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
    }else{
      console.log(isEdit)
    }
    return !error;
  };

  const handleSubmit = () => {
    if (
      replacementGroupData.formulationName &&
      replacementGroupData.formulationName != '' &&
      replacementGroupData.formulationName != null
    ) {
      const {
        approvedByUserId,
        servingSize,
        conductedByUserId,
        formulationResult,
        preparationSteps,
        inference,
        objective,
        preparedByUserId,
        kpis,
        kpiVarient,
        varient,
        flavour,
        version,
        foodCategoryId,
        formId,
      } = kpiDataProp;
      
      const update = isEdit ? true : false;
      const updatedData = {
        ...replacementGroupData,
        update,
        ['productId']: productId,
        approvedByUserId,
        servingSize,
        conductedByUserId,
        preparationSteps,
        inference,
        objective,
        preparedByUserId,
        total_weight: calculate,
        varient,
        flavour,
        foodCategoryId,
        formId,
        version: versionList.find((v) => v.value === version)
        ? { name: version, code: versionList.find((v) => v.value === version)!.label }
        : { name: version, code: '' },
        ...(isEdit ? { formulationResult } : null),
        formulationKPIData: isEdit
          ? kpis.map((val: any) => {
            return {
              id: val.id,
              user_product_variant_id: val?.user_product_variant_id,
              user_product_kpi_id: val.user_product_kpi_id?val.user_product_kpi_id:val.productkpiId,
              user_product_kpi_lookup_id: val.value,
              user_product_kpi_lookup_value: val.lookupValue,
              observation_log: val.observationLog,
              is_tested_in_external_lab: val.is_tested_in_external_lab,
              user_product_kpi_lookup_result: val.lookupResult,
            };
          })
          : kpis.map((kpi: any)=>{
            const KPIOption = KPIListOptions.find((KPIListOption)=>KPIListOption.value === kpi.value);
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
                objValue.percent = percentWithoutSymbol.toFixed(3);
              }
            } else if (key == 'additivePlantReplacementIds' && objKey != null) {
              const percentWithoutSymbol = parseFloat(objValue.percent);
              if (!isNaN(percentWithoutSymbol)) {
                totalPercentage += percentWithoutSymbol;
                objValue.percent = percentWithoutSymbol.toFixed(3);
              }
            } else if (key == 'userProductadditiveIds' && objKey != null) {
              const percentWithoutSymbol = parseFloat(objValue.percent);
              if (!isNaN(percentWithoutSymbol)) {
                totalPercentage += percentWithoutSymbol;
                objValue.percent = percentWithoutSymbol.toFixed(3);
              }
            } else if (key == 'baseProductFormulationIds' && objKey != null) {
              const percentWithoutSymbol = parseFloat(objValue.percent);
              if (!isNaN(percentWithoutSymbol)) {
                totalPercentage += percentWithoutSymbol;
                objValue.percent = percentWithoutSymbol.toFixed(3);
              }
            } else if (key == 'additiveProductIds' && objKey != null) {
              const percentWithoutSymbol = parseFloat(objValue.percent);
              if (!isNaN(percentWithoutSymbol)) {
                totalPercentage += percentWithoutSymbol;
                objValue.percent = percentWithoutSymbol.toFixed(3);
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
        if (updatedData && state.comment) {
          const updatedDataWithComment = {
            ...updatedData,
            ['comment']: state.comment,
          };
          if (!validate()) return;
          submit(updatedDataWithComment);
          dispatch(getProductVersion())
        } else {
          if (kpiDataProp.objective && !kpiDataProp.objectiveError) {
            if (!validate()) return;
            submit(updatedData);
            dispatch(getProductVersion())
          } else if (alertShow) {
            dispatch(
              pushAlertMessage({
                type: 'error',
                message: 'Objective is required.',
              })
            );
          }
          // if(isEdit) {
          //   if ((kpiDataProp.inference && !kpiDataProp.inferenceError)) {
          //     if (!validate()) return;
          //     submit(updatedData);
          //   } else if (alertShow) {
          //     dispatch(
          //       pushAlertMessage({
          //         type: 'error',
          //         message: 'Inference is required.',
          //       })
          //     );
          //   }
          // }
        }
      }
    } else {
      setErrorMessage('Formulation Name is required');
    }
  };
  const handleCommentChange = (comment: any) => {
    setState((prevState) => ({ ...prevState, comment: comment }));
  };

  const checkObjectiveValidationError = () => {
    let error = false;
    if (kpiDataProp.objective.trim().length < 20) {
      setkpiDataProp((prevState: any) => ({
        ...prevState,
        objectiveError: 'formulationObjective.length',
      }));
      error = true;
    }else if (isEdit && !kpiDataProp.inference) {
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
              totalPercentage =
                totalPercentage + Math.floor(objValue.percent * 100) / 100;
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

  const handleSelectKPI = (e: any, index: number) => {
    const { name, value } = e.target;
    const cloned = [...kpiDataProp.kpis];
    cloned[index] = {
      ...cloned[index],
      [name]: value,
    };
    if (name === 'value') {
      cloned[index].isQuantify = productKPIList.find(
        (innerVal: any) => innerVal.productKPIDetails.id === value
      ).productKPIDetails.is_quantify;
      if (cloned[index].isQuantify) {
        cloned[index].lookupResult = null;
      } else {
        cloned[index].lookupValue = null;
        cloned[index].observationLog = null;
      }
    }
    setkpiDataProp({
      ...kpiDataProp,
      kpis: cloned,
    });
  };
  const formListOptions = GetFormListOption(formList.formList);
  const prepardListOption = Array.from(
    new Set(productTeamMemberList.map((val: any) => val.user_id))
  ).map((outerVal) => {
    const theOne: any = productTeamMemberList.find(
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
    // user_product_variant_id: theOne.productKPIVariant?.id ?? null,
    user_product_variant_id: theOne.productKPIVersion?.lookup_product_varient_id ?? null,
    user_product_flavor_id: theOne.productKPIVersion?.lookup_product_flavor_id ?? null,
    user_product_kpi_id: theOne.id,
    }}
    );

  const varientOptions: any = Array.from(
    new Set(productKPIList.map((val: any) => val.productKPIVersion && val.productKPIVersion.id))
  ).map(outerVal => {
    const theOne = productKPIList.find(
      (innerVal: any) => innerVal?.productKPIVersion && innerVal.productKPIVersion.id === outerVal && innerVal.productKPIVersion.variant_name !== ""
    );
  
    if (theOne && theOne.productKPIVersion.id !== "") {
      return {
        label: theOne.productKPIVersion?.id,
        value: theOne.productKPIVersion?.id,
      };
    }
  }).filter(Boolean);
  const onChangeRadioButton = (id: number, labSampleId: number,ingredientName:string) => {
  if(ingredientName ==='replacementIngredients') {
    const cloned = { ...additivePlantReplacementIds };
    let updatedArray;
    if (additivePlantReplacementIds[id]) {
      if (selectedOption ==='weight') {
        const { weight, measurement_type,percent } = additivePlantReplacementIds[id];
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
  if(ingredientName ==='plantBasedIngredients') {
    const cloned = { ...userProductadditiveIds };
    let updatedArray;
    if (userProductadditiveIds[id]) {
      if (selectedOption ==='weight') {
        const { weight, measurement_type,percent } = userProductadditiveIds[id];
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
            additive_Id: additiveId,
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
  const handleWeightInputsOnChangeXTimes = (
    groupIdsData: JsonDataInterface,
    value: number
  ) => {
    const data = { ...groupIdsData };
    for (const key in data) {
      const item = data[key];
      const weight = Number(item.weight);
      if ('weight' in item && value) {
        item.weight = weight * value;
      }
    }
    return groupIdsData;
  };
  function calculateTotalWeight(totalWeight: totalWeightInterface[]) {
    const calculateWeight = totalWeight.reduce((accumulator:any, currentValue:any) => {
      if (currentValue.weight !== null && currentValue.weight !== '') {
        return accumulator + Number(currentValue.weight);
      } else {
        return accumulator.toFixed(3);
      }
    }, 0);

    return calculateWeight.toFixed(3);
  }
  function updateTotalWeight(jsonData: any) {
    const data = [];

    for (const key in jsonData) {
      data.push(...Object.keys(jsonData[key]).map(id => ({ id, weight: jsonData[key][id].weight.toString() })));
    }
    return data
  }
  const handleXTimeOfWeightValue = (
    event: React.ChangeEvent<HTMLInputElement>
  ) => {
    let value: any = parseFloat(event.target.value);

    if (isNaN(value)) {
      value = event.target.value;
    }
    if(value >=1000 && alertShow) {
      dispatch(
        pushAlertMessage({
          type: 'error',
          message: 'Please enter value less than 4 digits.',
        })
      );
      value =''
    }
    if (value !== '') {
      const totalWeights = calculateTotalWeight(totalWeight)
      const updateWeight = Number(totalWeights) * value;

      const updatedGroupData = handleWeightInputsOnChangeXTimes(
        groupIdsData,
        value
      );

      setGroupIdsData(updatedGroupData);
      const updateAdditiveReplacement = handleWeightInputsOnChangeXTimes(
        additivePlantReplacementIds,
        value
      );
      setAdditivePlantReplacementIds(updateAdditiveReplacement);
      const updateUserProductAdditive = handleWeightInputsOnChangeXTimes(
        userProductadditiveIds,
        value
      );
      setAdditiveIds(updateUserProductAdditive);
      const updateAdditiveProductIds = handleWeightInputsOnChangeXTimes(
        additiveProductIds,
        value
      );
      setFormulationAdditiveIds(updateAdditiveProductIds);
      const updatedBaseFormulation = handleWeightInputsOnChangeXTimes(
        baseProductFormulationIds,
        value
      );
      setBaseProductFormulationIds(updatedBaseFormulation);
      setTotalWeights(updateWeight);
    } else {
      const updatedtotalWeight = calculateTotalWeight(totalWeight);
      setTotalWeights(updatedtotalWeight);
      const currentEditGroups = setGroupIdsFunc(currentEditGroup);
      const currentEditGroupAdditiveReplacement =
        setAdditivePlantReplacementIdsFunc(currentEditGroup);
      const currentEditGroupUserProductAdditive =
        setAdditiveIdsFunc(currentEditGroup);
      const currentEditGroupAdditiveProductIds =
        setProductAdditiveIds(currentEditGroup);
      const currentEditGroupBaserFormulationIds =
        setBasedFormulationFun(currentEditGroup);

      setGroupIdsData(
        calulatePercentage(currentEditGroups, updatedtotalWeight)
      );
      setAdditivePlantReplacementIds(
        calulatePercentage(
          currentEditGroupAdditiveReplacement,
          updatedtotalWeight
        )
      );
      setAdditiveIds(
        calulatePercentage(
          currentEditGroupUserProductAdditive,
          updatedtotalWeight
        )
      );
      setFormulationAdditiveIds(
        calulatePercentage(
          currentEditGroupAdditiveProductIds,
          updatedtotalWeight
        )
      );
      setBaseProductFormulationIds(
        calulatePercentage(
          currentEditGroupBaserFormulationIds,
          updatedtotalWeight
        )
      );
    }
    setXTimeOfWeightValue(value);
  };

  const distributeTotalEqually = (jsonData:JsonDataInterface, total: number,formulationData:any) => {
    let count = 0;
    for (const key in formulationData) {
        if (typeof formulationData[key] === 'object') {
            for (const innerKey in formulationData[key]) {
                if (typeof formulationData[key][innerKey] === 'object') {
                    count++;
                }
            }
        }
    }
    const increment = total / count;
    for (const key in jsonData) {
      if (jsonData.hasOwnProperty(key)) {
        const item = jsonData[key];
        if (item.hasOwnProperty('weight')) {
          item.weight = increment
        }
      }
    }
    return jsonData;
  };


  const handleTotalWeightChange = (event: any) => {
    let value: any = Number(event.target.value);
    if (isNaN(value)) {
      value = event.target.value;
    }
    if (value !== '' && event.nativeEvent.inputType === 'insertText') {
      //distribute Total Weight Equal in states
      const updatedData = distributeTotalEqually(groupIdsData, value,formulationData);
      setGroupIdsData(calulatePercentage(updatedData, value));
      const updateAdditiveReplacement = distributeTotalEqually(
        additivePlantReplacementIds,
        value,
        formulationData
      );
      setAdditivePlantReplacementIds(updateAdditiveReplacement);
      const updateUserProductAdditive = distributeTotalEqually(
        userProductadditiveIds,
        value,
        formulationData
      );
      setAdditiveIds(updateUserProductAdditive);
      const updateAdditiveProductIds = distributeTotalEqually(
        additiveProductIds,
        value,
        formulationData
      );
      setFormulationAdditiveIds(updateAdditiveProductIds);
      const updatedBaseFormulation = distributeTotalEqually(
        baseProductFormulationIds,
        value,
        formulationData
      );
      setBaseProductFormulationIds(updatedBaseFormulation);
      setTotalWeight(updateTotalWeight(formulationData))
      setTotalWeights(value);
    } else {
      //get Total Weight from previous currentEditGroup
       let filterTotalWeigh =  fitlerTotalWeight(currentEditGroup);
      //Calculate totalWeight
      const updatedtotalWeight = calculateTotalWeight(filterTotalWeigh);
      setTotalWeights(updatedtotalWeight);
      //set groups previous states on value null
      const currentEditGroups = setGroupIdsFunc(currentEditGroup);
      const currentEditGroupAdditiveReplacement =
        setAdditivePlantReplacementIdsFunc(currentEditGroup);
      const currentEditGroupUserProductAdditive =
        setAdditiveIdsFunc(currentEditGroup);
      const currentEditGroupAdditiveProductIds =
        setProductAdditiveIds(currentEditGroup);
      const currentEditGroupBaserFormulationIds =
        setBasedFormulationFun(currentEditGroup);

      setGroupIdsData(
        calulatePercentage(currentEditGroups, updatedtotalWeight)
      );
      setAdditivePlantReplacementIds(
        calulatePercentage(
          currentEditGroupAdditiveReplacement,
          updatedtotalWeight
        )
      );
      setAdditiveIds(
        calulatePercentage(
          currentEditGroupUserProductAdditive,
          updatedtotalWeight
        )
      );
      setFormulationAdditiveIds(
        calulatePercentage(
          currentEditGroupAdditiveProductIds,
          updatedtotalWeight
        )
      );
      setBaseProductFormulationIds(
        calulatePercentage(
          currentEditGroupBaserFormulationIds,
          updatedtotalWeight
        )
      );
      //Empty TotalWeights
      setTotalWeights('');
    }
  };

  const handleSearchInputChange = (e:ChangeEvent<HTMLInputElement>) => {
    setSearchValue(e.target.value);
  };
  const handleTabChange = (tab:string) => {
    setSelectedTab(tab);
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
  return (
    <>
      <div>
        <h4 className="d-flex align-items-center">
          <img src={Images.PlusCircleSvg} className="me-3 " alt="" /> {title}
        </h4>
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
            <div className="col-sm-6">
            <div className="form-outline mb-4 formInput">
              <label className="form-label" htmlFor="form2Example1">
              Version
              </label>
              <Select
                value={kpiDataProp?.version}
                placeholder={'Select Product version'}
                name="version"
                onChange={handleSelectProp}
                required={false}
                options={versionList}
                disabled={!kpiDataProp['flavor']}             
                className={`single-form-select ${productData.product_versions?.lookup_product_varient_id_error ? 'error' : ''
                  }`}
              />
            </div>
          </div>          
            <div className="form-outline mb-4 formInput col-sm-6">
              <label className="form-label" htmlFor="form2Example1">
                KPI
                {isEdit ? '' : <b className="text-danger m-lg-1">*</b>}
              </label>
              {<></>/* <Select
                value={kpiDataProp.preparedByUserId}
                placeholder={'Select Prepared By'}
                name="preparedByUserId"
                onChange={handleSelectProp}
                required={true}
                disabled={state.loading}
                options={productKPIList.map(val => {return {label: val.productKPIDetails.name, value: val.productKPIDetails.id}})}
                onFocus={() =>
                  resetSelectError('product_category_id')
                }
                onBlur={() =>
                  checkSelectValidation('product_category_id')
                }
                className={`single-form-select ${state.product_category_id_error ? 'error' : ''
                  }`}
              /> */}
              
              {
              /*
              isEdit ? (
                kpiDataProp.kpis && kpiDataProp.kpis.length > 0 ? (
                  kpiDataProp.kpis.map((val: any, index: number) => {
                    return (
                      <div className="row mb-2">
                        <div className="col-md-6">
                          <Select
                            className=""
                            value={val.value}
                            placeholder={'Select KPI'}
                            name="value"
                            onChange={(e) => handleSelectKPI(e, index)}
                            required={true}
                            // disabled={state.loading}
                            // options={...new Set(productKPIList.map(val => {return {label: val.productKPIDetails.name, value: val.productKPIDetails.id}}))}

                            options={KPIListOptions}
                            disabled={['trial_complete'].includes(
                              currentEditGroup.worksFlowStatus
                            )}
                          />
                        </div>
                      </div>
                    );
                  })
                ) : (
                  <div className="text-muted">{'No Kpis'}</div>
                )
              ) : 
              */
              (
                <MultipleSelect
                  // disabled={state.loading}
                  placeholder={'Add KPIs'}
                  name={'kpis'}
                  className={'multi-select-tag'}
                  onChange={changeEvent}
                  selected={kpiDataProp.kpis.map(x =>{
                            x.id = `${x.user_product_variant_id}-${x.value}-${x.user_product_kpi_id?x.user_product_kpi_id:x.user_product_kpi_id}`;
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
              {isEdit ? (
                <></>
              ) : (
                <MessageAlertDiv
                  message={kpiDataProp.kpisError}
                  type={'error'}
                />
              )}
            </div>
            {isEdit && (
              <div className="form-outline mb-4 formInput col-sm-6">
                <label className="form-label" htmlFor="form2Example1">
                  Formulation Result
                  <b className="text-danger m-lg-1">*</b>
                </label>
                <Select
                  value={kpiDataProp.formulationResult}
                  placeholder={'Select Formulation Result'}
                  name="formulationResult"
                  onChange={handleSelectProp}
                  required={true}
                  // disabled={state.loading}
                  options={[
                    { label: 'Pass', value: 1 },
                    { label: 'Fail', value: 0 },
                  ]}
                  onFocus={() => resetSelectError('formulationResult')}
                  onBlur={() => checkValidation('formulationResult')}
                  className={`single-form-select ${kpiDataProp.formulationResultError ? 'error' : ''
                    }`}
                  disabled={['trial_complete'].includes(
                    currentEditGroup.worksFlowStatus
                  )}
                />
                <MessageAlertDiv
                  message={kpiDataProp.formulationResultError}
                  type={'error'}
                />
              </div>
            )}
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
                // options={productTeamMemberList.map(val => {return {label: `${val.first_name} ${val.last_name}`, value: val.id}})}
                onFocus={() => resetSelectError('preparedByUserId')}
                onBlur={() => checkValidation('preparedByUserId')}
                className={`single-form-select ${kpiDataProp.preparedByUserIdError ? 'error' : ''
                  }`}
                disabled={['trial_complete'].includes(
                  currentEditGroup.worksFlowStatus
                )}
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
                // options={productTeamMemberList.map(val => {return {label: `${val.first_name} ${val.last_name}`, value: val.id}})}
                options={prepardListOption}
                onFocus={() => resetSelectError('conductedByUserId')}
                onBlur={() => checkValidation('conductedByUserId')}
                className={`single-form-select ${kpiDataProp.conductedByUserIdError ? 'error' : ''
                  }`}
                disabled={['trial_complete'].includes(
                  currentEditGroup.worksFlowStatus
                )}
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
                // options={productTeamMemberList.map(val => {return {label: `${val.first_name} ${val.last_name}`, value: val.id}})}
                options={prepardListOption}
                onFocus={() => resetSelectError('approvedByUserId')}
                onBlur={() => checkValidation('approvedByUserId')}
                className={`single-form-select ${kpiDataProp.approvedByUserIdError ? 'error' : ''
                  }`}
                disabled={['trial_complete'].includes(
                  currentEditGroup.worksFlowStatus
                )}
              />
              <MessageAlertDiv
                message={kpiDataProp.approvedByUserIdError}
                type={'error'}
              />
            </div>
            <div className="form-outline mb-4 formInput col-sm-6">
              <label className="form-label" htmlFor="form2Example1">
                Serving Size
                <b className="text-danger m-lg-1">*</b>
              </label>
              <input type="text"
                value={kpiDataProp.servingSize}
                placeholder={'Enter Serving size'}
                name="servingSize"
                onChange={handleSelectProp}
                onFocus={() => resetSelectError('servingSize')}
                onBlur={() => checkValidation('servingSize')}
                className={`form-control ${kpiDataProp.approvedByUserIdError ? 'error' : ''
                  }`}
                disabled={['trial_complete'].includes(
                  currentEditGroup.worksFlowStatus
                )}
              />

            </div>        
            <div className="form-outline mb-4 formInput col-sm-6">
              <label className="form-label" htmlFor="form2Example1">Form </label>
              <Select
                value={kpiDataProp.formId}
                placeholder={'Select forms'}
                name="formId"
                onChange={handleSelectProp}
                required={true}
                options={formListOptions}
                onFocus={() => resetSelectError('formId')}
                onBlur={() => checkValidation('formId')}
                className={`single-form-select ${kpiDataProp.formIdError ? 'error' : ''
                  }`}
                disabled={['trial_complete'].includes(
                  currentEditGroup.worksFlowStatus
                )}
              />

            </div>                  
            <div className="form-outline mb-4 formInput col-sm-12">
              <label className="form-label" htmlFor="form2Example1">
                Preparation Steps
                {/* <b className="text-danger m-lg-1">*</b> */}
              </label>
              <textarea
                name={'preparationSteps'}
                value={kpiDataProp.preparationSteps}
                onChange={handleSelectProp}
                className={`single-form-select d-block w-100`}
                disabled={['trial_complete'].includes(
                  currentEditGroup.worksFlowStatus
                )}
              />
            </div>
          </div>
          <div className="form-outline mb-4 formInput col-sm-12 ">
            <label className="form-label" htmlFor="form2Example1">
              Objective
              <b className="text-danger m-lg-1">*</b>
              {objectiveEdit ? (
                ''
              ) : (
                <i
                  className="fas fa-edit cursor-pointer"
                  onClick={() => setObjectiveEdit(true)}
                ></i>
              )}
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
              disabled={['trial_complete'].includes(
                currentEditGroup.worksFlowStatus
              )}
            /> */}
            {objectiveEdit ? (
              <TinyMCEEditor
                className={`w-100 single-form-select ${
                  kpiDataProp.objectiveError ? 'error' : ''
                }`}
                name={'objective'}
                value={objectiveAndInference?.objective}
                onChange={handleSelectProp}
                onBlur={checkObjectiveValidationError}
                onFocus={() => resetSelectError('objective')}
                disabled={['trial_complete'].includes(
                  currentEditGroup.worksFlowStatus
                )}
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
                onEditorChange={(e: any) => handleTextAreaInput(e, 'objective')}
              />
            ) : (
              <div>
                <span
                  dangerouslySetInnerHTML={{
                    __html: objectiveAndInference?.objective,
                  }}
                />
              </div>
            )}
            <MessageAlertDiv
              message={kpiDataProp.objectiveError}
              type={'error'}
            />
          </div>
          {isEdit ? (
            <div className="form-outline mb-4 formInput col-sm-12 ">
              <label className="form-label" htmlFor="form2Example1">
                Inference
                <b className="text-danger m-lg-1">*</b>
                {InferenceEdit ? (
                  ''
                ) : (
                  <i
                    className="fas fa-edit cursor-pointer"
                    onClick={() => setInferenceEdit(true)}
                  ></i>
                )}
              </label>
              {/* <textarea
              rows={7}
              // disabled={state.loading}
              className={`w-100 single-form-select ${kpiDataProp.inferenceError ? 'error' : ''
                }`}
              name={'inference'}
              value={kpiDataProp.inference}
              onChange={handleSelectProp}
              onBlur={checkObjectiveValidationError}
              onFocus={() => resetSelectError('inference')}
              disabled={['trial_complete'].includes(
                currentEditGroup.worksFlowStatus
              )}
            /> */}
              {InferenceEdit ? (
                <TinyMCEEditor
                  className={`w-100 single-form-select ${
                    kpiDataProp.inferenceError ? 'error' : ''
                  }`}
                  name={'inference'}
                  value={objectiveAndInference?.inference}
                  onChange={handleSelectProp}
                  onBlur={checkObjectiveValidationError}
                  onFocus={() => resetSelectError('inference')}
                  disabled={['trial_complete'].includes(
                    currentEditGroup.worksFlowStatus
                  )}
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
                  onEditorChange={(e: any) =>
                    handleTextAreaInput(e, 'inference')
                  }
                />
              ) : (
                <div>
                  <span
                    dangerouslySetInnerHTML={{
                      __html: objectiveAndInference?.inference,
                    }}
                  />
                </div>
              )}

              <MessageAlertDiv
                message={kpiDataProp.inferenceError}
                type={'error'}
              />
            </div>
          ) : (
            ''
          )}
          {isEdit ? (
            <>
              <label className="form-label fmtBold">Add Log</label>
              {loggsEdit ? (
                ''
              ) : (
                <i
                  className="fas fa-edit cursor-pointer m-2"
                  onClick={() => setLoggsEdit(true)}
                ></i>
              )}
              {loggsEdit ? (
                <TinyMCEEditor
                  value={state.comment}
                  init={{
                    height: 250,
                    menubar: false,
                    branding: false,
                    statusbar: false,
                    setup: (editor: any) => {
                      editor.on('focus', function () {
                        const element = editor.getContainer();
                        if (element) {
                          element.style.borderColor = '#eee';
                        }
                      });
                      // editor.on('blur', function () {
                      //   const element = editor.getContainer();
                      //   if (element) {
                      //     element.style.borderColor = 'red';
                      //   }
                      // });
                    },
                  }}
                  // className={`error`}
                  onEditorChange={handleCommentChange}
                />
              ) : (
                <div>
                  <span dangerouslySetInnerHTML={{ __html: state.comment }} />
                </div>
              )}
            </>
          ) : (
            ''
          )}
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
                    value={replacementGroupData.formulationName}
                    onChange={(e) => handleGroup(e)}
                  />
                  <MessageAlertDiv message={errorMessage} type="error" />
                </div>
              </div>
            </div>
            <div className='col-md-6'> 
              <div className='position-relative'>
                <div className='formulation-value position-absolute'>
                  {isEdit ? (
                    <>
                      {calculate ? isEditTotalWeight == Math.round(+calculate) ? (
                        ''
                      ) : (
                        
                          <div className="unit-values">
                            <ul className="list-inline">
                              {isEditTotalWeight > Number(calculate) ? (
                                <li className="list-inline-item">
                                  <p className="minus mb-0">
                                    <span className="me-2">-</span>
                                    {(isEditTotalWeight - Number(calculate)).toFixed(3)}
                                  </p>
                                </li>
                              ) : (
                                <li className="list-inline-item">
                                  <p className="plus mb-0">
                                    <span className="me-2">+</span>{' '}
                                    {(Number(calculate) - isEditTotalWeight).toFixed(3)}
                                  </p>
                                </li>
                              )}
                            </ul>
                          </div>
                        
                      ) : ''}
                    </>
                  ) : (
                    ''
                  )}
                </div>
                {
                  isEdit ? 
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
                </div>:''
                }
             
              </div>
            </div>

          </div>
            {isEdit ?
              (
                <div className='tabs_outer d-flex mt-4'>
                  <><button className={`btn tab_btn ${selectedTab === 'selected' ? 'active' : ''}`} onClick={() => handleTabChange('selected')}>Selected Ingredients</button>
                    <button className={`btn tab_btn ${selectedTab === 'all' ? 'active' : ''}`} onClick={() => handleTabChange('all')}>All Ingredients</button></>
                </div>
              ) : ''
            }

          <div className="table-responsive addGroupTable tableSticky-hideScroll">
            <table className="table withoutStrips">
              <thead>
                <tr>
                  <th scope="col">Select</th>
                  <th scope="col">
                    Base Formulation/Replacement Groups / Replacements /
                    Non-Replaced Ingredients
                  </th>

                  <th scope="col">
                    <div className="custom_formulation_radio">
                      <div className="form-check">
                        <input
                          className="form-check-input"
                          type="radio"
                          // checked={selectedOption === 'percentage'}
                          // onChange={handleOptionChange}
                          disabled={['trial_complete'].includes(
                            currentEditGroup.worksFlowStatus
                          )}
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
                          // onChange={handleOptionChange}
                          disabled={['trial_complete'].includes(
                            currentEditGroup.worksFlowStatus
                          )}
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

                  {filterBaseFormultion && (filterBaseFormultion.length > 0 &&
                    filterBaseFormultion.filter((el: any) => {
                      const searchInput = searchValue.toLowerCase();
                    return filterValues(selectedTab,el.formulationName,baseProductFormulationIds,searchInput,el.formulationId)

                    }).length > 0) && (
                    <>
                      <tr>
                        <td colSpan={3}>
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
                                  disabled={['trial_complete'].includes(
                                    currentEditGroup.worksFlowStatus
                                  )}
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
                                    disabled={['trial_complete'].includes(
                                      currentEditGroup.worksFlowStatus
                                    )}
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
                                  disabled={['trial_complete'].includes(
                                    currentEditGroup.worksFlowStatus
                                  )}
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
                      <td colSpan={3}>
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
                                disabled={['trial_complete'].includes(
                                  currentEditGroup.worksFlowStatus
                                )}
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
                                  disabled={['trial_complete'].includes(
                                    currentEditGroup.worksFlowStatus
                                  )}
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
                                  disabled={['trial_complete'].includes(
                                    currentEditGroup.worksFlowStatus
                                  )}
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
                        <td colSpan={3}>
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
                                disabled={['trial_complete'].includes(
                                  currentEditGroup.worksFlowStatus
                                )}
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
                                  disabled={['trial_complete'].includes(
                                    currentEditGroup.worksFlowStatus
                                  )}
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
                                  disabled={['trial_complete'].includes(
                                    currentEditGroup.worksFlowStatus
                                  )}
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
                        <td colSpan={3}>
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
                        })
                        .map((replacement: any, index: number) => {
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
                                  disabled={['trial_complete'].includes(
                                    currentEditGroup.worksFlowStatus
                                  )}
                                />
                              </td>
                              <td>
                                <div className="d-flex align-items-center">
                                  <span>{replacement.label}</span>
                                </div>
                              </td>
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
                                    disabled={['trial_complete'].includes(
                                      currentEditGroup.worksFlowStatus
                                    )}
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
                                    disabled={['trial_complete'].includes(
                                      currentEditGroup.worksFlowStatus
                                    )}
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
                        <td colSpan={3}>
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
                                  disabled={['trial_complete'].includes(
                                    currentEditGroup.worksFlowStatus
                                  )}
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
                                                  checked={ additiveProductIds[productAdditve?.id ]?.sample_id == el.lab_sample_id}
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
                                    disabled={['trial_complete'].includes(
                                      currentEditGroup.worksFlowStatus
                                    )}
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
                                    disabled={['trial_complete'].includes(
                                      currentEditGroup.worksFlowStatus
                                    )}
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
                  (filterPlantBasedIngredients.length > 0
                    && filterPlantBasedIngredients.filter((el: any) => {
                  return filterValues(selectedTab, el.label,userProductadditiveIds,searchValue.toLowerCase(),el.value)
                    }).length > 0) && (
                    <>
                      <tr>
                        <td colSpan={3}>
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
                                disabled={['trial_complete'].includes(
                                  currentEditGroup.worksFlowStatus
                                )}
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
                                  disabled={['trial_complete'].includes(
                                    currentEditGroup.worksFlowStatus
                                  )}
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
                                  disabled={['trial_complete'].includes(
                                    currentEditGroup.worksFlowStatus
                                  )}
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


      <div className="align-items-center d-flex flex-wrap justify-content-end pt-3">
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
            {isEdit && selectedOption === 'weight' ? (
              <div className="d-flex align-items-center gap-2 flex-1 justify-content-center">
                <div >Total Weight: </div>
                <input
                  className="form-control w-25"
                  type="number"
                  id="calculate"
                  name="calculate"
                  min="0"
                  value={Number(calculate).toFixed(3)}
                  onChange={handleTotalWeightChange}
                />
                <div className="mx-2"> x </div>
                <input
                  type="number"
                  min="0"
                  value={xTimeOfWeightValue}
                  className="form-control w-25"
                  onChange={handleXTimeOfWeightValue}
                />
              </div>
            ) : (
              <>{
                selectedOption === 'weight' ? <> Total Weight: {Number(calculate).toFixed(3)} </> : ''
              }</>
            )}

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
    </>
  );
};

export default EditProductFormulation;