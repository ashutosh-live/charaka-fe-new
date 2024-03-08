import { MessageAlertDiv } from '../../helper';
import React, { ChangeEvent, useEffect, useState } from 'react';
import * as Images from '../../assets/images';
import { useAppDispatch } from '../../hooks';
import { useSelector } from 'react-redux';
import _ from 'lodash';
import { pushAlertMessage } from '../../slices';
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
  productTeamMemberList: [],
  productKPIList: [] | any,
  filterBaseFormultion: [] | any;
  filterPlantBasedIngredients: [] | any;
  formulationDataForKPI: any,
  isEdit: boolean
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
    forms:{
      name: string;
    };
    labSamplesSuppliers:{
      supplier_name: string;
    }
  }[];
}
export const setGroupIdsFunc = (currentEditGroup: any) => {
  const groupIds: any = {};
  if (
    currentEditGroup &&
    currentEditGroup.formulationData &&
    currentEditGroup.formulationId > 0
  ) {
    currentEditGroup.formulationData.map((grp: any) => {
      if (grp.groupId && grp.groupId > 0) {
        if (grp.weight !== null) {
          Object.assign(groupIds, {
            [grp.groupId]: {
              checked: true,
              weight: grp.weight,
              measurement_type: grp.measurement_type || "weight"
            },
          });
        } else {
          Object.assign(groupIds, {
            [grp.groupId]: {
              checked: true,
              percent: grp.percentage,
              measurement_type: grp.measurement_type || "percentage"
            },
          });
        }
      }
    });
  }
  return groupIds;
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
              measurement_type: grp.measurement_type || "weight",
              ...(grp.labSampleId && { sample_id: grp.labSampleId })
            },
          });
        } else {
          Object.assign(additivePlantReplacementIds, {
            [grp.additivePlantReplacementId]: {
              checked: true,
              percent: grp.percentage,
              measurement_type: grp.measurement_type || "percentage",
              ...(grp.labSampleId && { sample_id: grp.labSampleId })
            },
          });
        }

      }
    });
  }
  return additivePlantReplacementIds;
};
export const setProductAdditiveIdsFunc = (currentEditGroup: any) => {
  const userProductadditiveIds: any = {};
  if (
    currentEditGroup &&
    currentEditGroup.formulationData &&
    currentEditGroup.formulationId > 0
  ) {
    currentEditGroup.formulationData.map((grp: any) => {
      if (!grp.additiveId && (grp.productAdditives?.id && grp.productAdditives?.id > 0)) {

        if (grp.weight !== null) {
          userProductadditiveIds[grp.productAdditives?.id] = {
            ...(userProductadditiveIds[grp.productAdditives?.id] || {}),
            checked: true,
            weight: grp.weight,
            measurement_type: grp.measurement_type || "weight"
          };
        } else {
          userProductadditiveIds[grp.productAdditives?.id] = {
            ...(userProductadditiveIds[grp.productAdditives?.id] || {}),
            checked: true,
            percent: grp.percentage,
            measurement_type: grp.measurement_type || "percentage"
          };
        }
      }
    });
  }

  return userProductadditiveIds;
};

export const setAdditiveIdsFunc = (currentEditGroup: any) => {
  const additiveProductIds: any = {};
  if (
    currentEditGroup &&
    currentEditGroup.formulationData &&
    currentEditGroup.formulationId > 0
  ) {
    currentEditGroup.formulationData.map((grp: any) => {
      if (
        (grp?.additiveId &&
          grp?.additiveId > 0)
      ) {
        if (grp.weight !== null) {
          additiveProductIds[grp.productAdditives?.id] = {
            ...(additiveProductIds[grp.productAdditives?.id] || {}),
            checked: true,
            weight: grp.weight,
            measurement_type: grp.measurement_type || "weight",
            additiveId: grp?.additiveId
          };
        } else if(grp.percentage !== null){
          additiveProductIds[grp.productAdditives?.id] = {
            ...(additiveProductIds[grp.productAdditives?.id] || {}),
            checked: true,
            percent: grp.percentage,
            measurement_type: grp.measurement_type || "percentage",
            additiveId: grp?.additiveId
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
      setProductAdditiveIdsFunc(currentEditGroup);
    replacementGroupData.formulationData.additiveProductIds = 
      setAdditiveIdsFunc(currentEditGroup);
  }
  return replacementGroupData;
};

const updatePercentOnToggle = (groupIdsData: any) => {
  let data = { ...groupIdsData }
  for (const key in data) {
    let item = data[key];
    if ("percent" in item) {
      item.percent = '';

    }

  }
  return data
}

const AddBaseProductFormulation = (props: Props) => {
  const dispatch = useAppDispatch();
  const {
    submit,
    title,
    filteredData,
    productId,
    currentEditGroup,
    productAdditivePicklist,
    replacementGroupList,
    isEdit,
    productAdditve,
    filterBaseFormultion,
    filterPlantBasedIngredients
  } = props;

  const [groupIdsData, setGroupIdsData] = useState<any>(
    setGroupIdsFunc(currentEditGroup)
  );

  const { alerts } = useSelector((state: any) => state.alerts);
  const [totalWeight, setTotalWeight] = useState<TotalWeight[]>([]);
  const [selectedOption, setSelectedOption] = useState('percentage');
  const [additivePlantReplacementIds, setAdditivePlantReplacementIds] =
    useState<any>(setAdditivePlantReplacementIdsFunc(currentEditGroup));
  const [userProductadditiveIds, setProductAdditiveIds] = useState<any>(
    setProductAdditiveIdsFunc(currentEditGroup)
  );
  const [additiveIds, setAdditiveIds] = useState<any>(setAdditiveIdsFunc(currentEditGroup))
  const formulationData = {
    groupIds: groupIdsData,
    additivePlantReplacementIds: additivePlantReplacementIds,
    userProductadditiveIds: userProductadditiveIds,
    additiveIds,
  };

  const [replacementGroupData, setReplacementGroupData] = useState(
    setReplacementGroupDataFunc(currentEditGroup)
  );
  const [errorMessage, setErrorMessage] = useState<string>('');
  const [alertShow, setAlertShow] = useState<boolean>(true);
  const [toggle, setToggle] = useState<any>()

  useEffect(() => {
    if (selectedOption == 'percentage' && !toggle && toggle !== undefined) {
      let calculateWeight = totalWeight.reduce((accumulator, currentValue) => {
        if (currentValue.weight !== null && currentValue.weight !== "") {
          return accumulator + parseInt(currentValue.weight);
        } else {
          return accumulator;
        }
      }, 0);

      let cloned = { ...groupIdsData };
      for (const key in cloned) {
        let item = cloned[key];

        if ("weight" in item) {
          const weight = cloned[key].weight;
          const calculatedPercent = (weight * 100 / calculateWeight).toFixed(2);
          cloned[key].percent = parseInt(calculatedPercent);
          cloned[key].measurement_type = "percentage"
          delete cloned[key].weight;
        }
      }

      let clonedAdditivePlantReplacementsIds = { ...additivePlantReplacementIds }
      for (const key in clonedAdditivePlantReplacementsIds) {
        let item = clonedAdditivePlantReplacementsIds[key];
        if ("weight" in item) {
          const weight = clonedAdditivePlantReplacementsIds[key].weight;
          const calculatedPercent = (weight * 100 / calculateWeight).toFixed(2);
          clonedAdditivePlantReplacementsIds[key].percent = parseInt(calculatedPercent);
          clonedAdditivePlantReplacementsIds[key].measurement_type = "percentage"
          delete clonedAdditivePlantReplacementsIds[key].weight;
        }
      }
      let clonedUserProductAdditives = { ...userProductadditiveIds };
      for (const key in clonedUserProductAdditives) {
        let item = clonedUserProductAdditives[key];
        if ("weight" in item) {
          const weight = clonedUserProductAdditives[key].weight;
          const calculatedPercent = (weight * 100 / calculateWeight).toFixed(2);
          clonedUserProductAdditives[key].percent = parseInt(calculatedPercent);
          clonedUserProductAdditives[key].measurement_type = "percentage"
          delete clonedUserProductAdditives[key].weight;
        }
      }
      let clonedAdditiveIds = { ...additiveIds };
      for (const key in clonedAdditiveIds) {
        let item = clonedAdditiveIds[key];
        if ("weight" in item) {
          const weight = clonedAdditiveIds[key].weight;
          const calculatedPercent = (weight * 100 / calculateWeight).toFixed(2);
          clonedAdditiveIds[key].percent = parseInt(calculatedPercent);
          clonedAdditiveIds[key].measurement_type = "percentage"
          delete clonedAdditiveIds[key].weight;
        }
      }
      setGroupIdsData(cloned)
      setAdditivePlantReplacementIds(clonedAdditivePlantReplacementsIds)
      setProductAdditiveIds(clonedUserProductAdditives)
      setAdditiveIds(clonedAdditiveIds)
    }
    if (selectedOption === 'weight') {
      if (Object.keys(groupIdsData).length || Object.keys(userProductadditiveIds).length ||
        Object.keys(additivePlantReplacementIds).length) {
        const updateValueGroupIds = updatePercentOnToggle(groupIdsData)
        setGroupIdsData(updateValueGroupIds)
        const updateuserProductadditiveIds = updatePercentOnToggle(userProductadditiveIds)
        setProductAdditiveIds(updateuserProductadditiveIds)
        const updateadditivePlantReplacementIds = updatePercentOnToggle(additivePlantReplacementIds)
        setAdditivePlantReplacementIds(updateadditivePlantReplacementIds)
        const updateAdditiveIds = updatePercentOnToggle(additiveIds)
        setAdditiveIds(updateAdditiveIds)
      }
    }

  }, [selectedOption])

  useEffect(() => {
    const isLength = alerts.filter((obj: any) => obj.type === 'error').length > 0
    if (isLength) {
      setAlertShow(false);
    } else {
      setAlertShow(true);
    }

  }, [alerts.length])

  const handleGroup = (
    event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    if (event.currentTarget.value.trim() == "") {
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

  const onChangeCheckBox = (event: React.ChangeEvent<HTMLInputElement>) => {
    const { value: groupDataId } = event.currentTarget;

    if (event.currentTarget.name === 'group_ids') {
      if (groupIdsData[groupDataId]) {
        const { [groupDataId]: removeKey, ...updatedGroupData } = groupIdsData;
        setGroupIdsData(updatedGroupData);
        formulationData.groupIds = updatedGroupData;
      } else {
        const updatedArray = {
          ...groupIdsData,
          [groupDataId]: { checked: true, percent: 0 },
        };
        setGroupIdsData(updatedArray);
        formulationData.groupIds = updatedArray;
      }
    }

    if (event.currentTarget.name === 'additives_plant_replacement_ids') {
      if (additivePlantReplacementIds[groupDataId]) {
        const { [groupDataId]: removeKey, ...updatedGroupData } =
          additivePlantReplacementIds;
        setAdditivePlantReplacementIds(updatedGroupData);
        formulationData.additivePlantReplacementIds = updatedGroupData;
      } else {
        const updatedArray = {
          ...additivePlantReplacementIds,
          [groupDataId]: { checked: true, percent: 0 },
        };
        setAdditivePlantReplacementIds(updatedArray);
        formulationData.additivePlantReplacementIds = updatedArray;
      }
    }

    if (event.currentTarget.name === 'user_product_additives_ids') {
      if (userProductadditiveIds[groupDataId]) {
        const { [groupDataId]: removeKey, ...updatedGroupData } =
          userProductadditiveIds;
        setProductAdditiveIds(updatedGroupData);
        formulationData.userProductadditiveIds = updatedGroupData;
      } else {
        const updatedArray = {
          ...userProductadditiveIds,
          [groupDataId]: { checked: true, percent: 0 },
        };
        setProductAdditiveIds(updatedArray);
        formulationData.userProductadditiveIds = updatedArray;
      }
    }
    if (event.currentTarget.name === 'additives_ids') {
      if (additiveIds[groupDataId]) {
        const { [groupDataId]: removeKey, ...updatedGroupData } =
          additiveIds;
        setAdditiveIds(updatedGroupData);
        formulationData.additiveIds = updatedGroupData;
      } else {
        const updatedArray = {
          ...additiveIds,
          [groupDataId]: { checked: true, percent: 0 },
        };
        setAdditiveIds(updatedArray);
        formulationData.additiveIds = updatedArray;
      }
    }
    setReplacementGroupData({
      ...replacementGroupData,
      ['formulationData']: formulationData,
    });
  };


  const handleFocus = (event: any, id: any, additive_id?: any) => {
    let updatedArray;
    if (event.target.id == 'weight' || event.target.id == 'groupId') {
      const cloned = { ...groupIdsData }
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

    if (event.target.id == 'additivesPlantReplacementIdweight' || event.target.id == 'additivesPlantReplacementId') {
      const cloned = { ...additivePlantReplacementIds }
      if (toggle && additivePlantReplacementIds[id]) {
        if (additivePlantReplacementIds[id]?.sample_id) {
          updatedArray = {
            ...cloned,
            [id]: { ...additivePlantReplacementIds[id], checked: true, sample_id: additivePlantReplacementIds[id].sample_id },
          };
        } else {
          updatedArray = {
            ...cloned,
            [id]: { ...additivePlantReplacementIds[id], checked: true },
          };
        }
      }
      else if (!toggle && additivePlantReplacementIds[id]) {
        if (additivePlantReplacementIds[id]?.sample_id) {
          updatedArray = {
            ...cloned,
            [id]: { ...additivePlantReplacementIds[id], checked: true, sample_id: additivePlantReplacementIds[id].sample_id },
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
    if (event.target.id === 'userProductadditiveIdWeight' || event.target.id === 'userProductadditiveId') {
      const cloned = { ...userProductadditiveIds }
      if (userProductadditiveIds[id]?.weight !== 0) {
        updatedArray = {
          ...cloned,
          [id]: { ...userProductadditiveIds[id], checked: true },
        };
      } else {
        updatedArray = {
          ...cloned,
          [id]: { checked: true, weight: 0 },
        };
      }
      setProductAdditiveIds(updatedArray);
      formulationData.userProductadditiveIds = updatedArray;
    }
    if (event.target.id === 'additivePercentageIds' || event.target.id === 'additiveWeightIds') {
      const cloned = { ...additiveIds }
      if (additiveIds[id]?.weight !== 0) {
        updatedArray = {
          ...cloned,
          [id]: { ...additiveIds[id], additiveId: additive_id, checked: true },
        };
      } else {
        updatedArray = {
          ...cloned,
          [id]: { checked: true, weight: 0, additiveId: additive_id },
        };
      }

      setAdditiveIds(updatedArray);
      formulationData.additiveIds = updatedArray;
    }
  };

  const onWeightChange = (event: React.ChangeEvent<HTMLInputElement>, grpId: any, additive_id?: any) => {
    if (event.currentTarget.id === 'weight') {
      const updatedArray = {
        ...groupIdsData,
        [event.currentTarget.name]: {
          checked: true,
          weight:
            !isNaN(+event.currentTarget.value)
              ? event.currentTarget.value
              : groupIdsData[event.currentTarget.name].weight,
          measurement_type: "weight"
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

      const existingIndex = totalWeight.findIndex((item) => item.id === grpId);
      if (existingIndex !== -1) {
        const updatedWeight = [...totalWeight];
        updatedWeight[existingIndex].weight = weightValue;
        setTotalWeight(updatedWeight);
      } else {
        const totalCalculation = { id: grpId, weight: weightValue };
        setTotalWeight((prevTotalWeight) => [...prevTotalWeight, totalCalculation]);
      }
    } else if (event.currentTarget.id === 'additivesPlantReplacementIdweight' && !isNaN(+event.currentTarget.value)) {
      const { sample_id, ...rest } = additivePlantReplacementIds[event.currentTarget.name]
      const updatedArray = {
        ...additivePlantReplacementIds,
        [event.currentTarget.name]: {
          checked: true,
          weight:
            !isNaN(+event.currentTarget.value)
              ? event.currentTarget.value
              : additivePlantReplacementIds[event.currentTarget.name].weight,
          measurement_type: "weight",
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
      const existingIndex = totalWeight.findIndex((item) => item.id === grpId);
      if (existingIndex !== -1) {
        const updatedWeight = [...totalWeight];
        updatedWeight[existingIndex].weight = weightValue;
        setTotalWeight(updatedWeight);
      } else {
        const totalCalculation = { id: grpId, weight: weightValue };
        setTotalWeight((prevTotalWeight) => [...prevTotalWeight, totalCalculation]);
      }
    } else if (event.currentTarget.id === 'userProductadditiveIdWeight' && !isNaN(+event.currentTarget.value)) {
      const updatedArray = {
        ...userProductadditiveIds,
        [event.currentTarget.name]: {
          checked: true,
          weight:
            !isNaN(+event.currentTarget.value)
              ? event.currentTarget.value
              : userProductadditiveIds[event.currentTarget.name].weight,
          measurement_type: "weight"
        },
      };
      setProductAdditiveIds(updatedArray);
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
        setTotalWeight((prevTotalWeight) => [...prevTotalWeight, totalCalculation]);
      }
    } else if (event.currentTarget.id === 'additiveWeightIds' && !isNaN(+event.currentTarget.value)) {
      const updatedArray = {
        ...additiveIds,
        [event.currentTarget.name]: {
          checked: true,
          weight:
            !isNaN(+event.currentTarget.value)
              ? event.currentTarget.value
              : additiveIds[event.currentTarget.name].weight,
          measurement_type: "weight",
          additiveId: additive_id
        },
      };

      setAdditiveIds(updatedArray);
      formulationData.additiveIds = updatedArray;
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
        setTotalWeight((prevTotalWeight) => [...prevTotalWeight, totalCalculation]);
      }
    }
  };

  const onPercentChange = (event: React.ChangeEvent<HTMLInputElement>, grpId: any, additive_id?: any) => {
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
          measurement_type: "percentage"
        },
      };

      setGroupIdsData(updatedArray);
      formulationData.groupIds = updatedArray;
      setReplacementGroupData({
        ...replacementGroupData,
        ['formulationData']: formulationData,
      });

    } else if (event.currentTarget.id === 'additivesPlantReplacementId') {
      const { sample_id, ...rest } = additivePlantReplacementIds[event.currentTarget.name]
      const updatedArray = {
        ...additivePlantReplacementIds,
        [event.currentTarget.name]: {
          checked: true,
          percent:
            !isNaN(+event.currentTarget.value) &&
              +event.currentTarget.value <= 100
              ? event.currentTarget.value
              : additivePlantReplacementIds[event.currentTarget.name]?.percent || 0,
          measurement_type: "percentage",
          ...(sample_id && { sample_id }),
        },
      };
      setAdditivePlantReplacementIds(updatedArray);
      formulationData.additivePlantReplacementIds = updatedArray;
      setReplacementGroupData({
        ...replacementGroupData,
        ['formulationData']: formulationData,
      });
    }
    else if (event.currentTarget.id === 'userProductadditiveId') {
      const updatedArray = {
        ...userProductadditiveIds,
        [event.currentTarget.name]: {
          checked: true,
          percent:
            !isNaN(+event.currentTarget.value) &&
              +event.currentTarget.value <= 100
              ? event.currentTarget.value
              : userProductadditiveIds[event.currentTarget.name].percent,
          measurement_type: "percentage"
        },
      };

      setProductAdditiveIds(updatedArray);
      formulationData.userProductadditiveIds = updatedArray;
      setReplacementGroupData({
        ...replacementGroupData,
        ['formulationData']: formulationData,
      });
    } else if (event.currentTarget.id === 'additivePercentageIds') {
      const updatedArray = {
        ...additiveIds,
        [event.currentTarget.name]: {
          checked: true,
          percent:
            !isNaN(+event.currentTarget.value) &&
              +event.currentTarget.value <= 100
              ? event.currentTarget.value
              : additiveIds[event.currentTarget.name].percent,
          measurement_type: "percentage",
          additiveId: additive_id
        },
      };
      setAdditiveIds(updatedArray);
      formulationData.additiveIds = updatedArray;
      setReplacementGroupData({
        ...replacementGroupData,
        ['formulationData']: formulationData,
      });
    }
  };

  const handleOptionChange = (event: ChangeEvent<HTMLInputElement>) => {
    if (event.target.value === 'weight') {
      setToggle(!toggle)
      setSelectedOption(event.target.value);
      setTotalWeight([])
    }
    if (event.target.value === 'percentage') {
      setToggle(!toggle)
      setSelectedOption(event.target.value);
    }
  };

  const handleSubmit = () => {
    if (
      replacementGroupData.formulationName &&
      replacementGroupData.formulationName != '' &&
      replacementGroupData.formulationName != null
    ) {
      const update = isEdit ? true : false;
      const updatedData = {
        ...replacementGroupData,
        update,
        ['productId']: productId,
      };
      let totalPercentage = 0.0;

      Object.entries(updatedData.formulationData).forEach(
        ([key, value]: any) => {
          Object.entries(value).length > 0 &&
            Object.entries(value).forEach(([objKey, objValue]: any) => {
              if (key == 'groupIds' && objKey != null) {
                totalPercentage = totalPercentage + Math.floor(objValue.percent);
              } else if (
                key == 'additivePlantReplacementIds' &&
                objKey != null
              ) {
                totalPercentage = totalPercentage + Math.floor(objValue.percent);
              } else if (key == 'userProductadditiveIds' && objKey != null) {
                totalPercentage = totalPercentage + Math.floor(objValue.percent);
              } else if (key == 'additiveIds' && objKey != null) {
                totalPercentage = totalPercentage + Math.floor(objValue.percent);
              }
            });
        }
      );
      if (totalPercentage <= 0 || totalPercentage > 100) {
        if (alertShow) {
          dispatch(
            pushAlertMessage({
              type: 'error',
              message:
                'Total percentage should be greater than 0 and less than or equal to 100. total percentage is  ' + totalPercentage,
            })
          )
        }
      } else {
        setReplacementGroupData(updatedData);
        submit(updatedData);
      }

    } else {
      setErrorMessage('Formulation Name is required');
    }
  };

  const onChangeRadioButton = (id: number, labSampleId: number) => {
    const cloned = { ...additivePlantReplacementIds };
    let updatedArray
    if (additivePlantReplacementIds[id]) {
      if (toggle) {
        const { weight, measurement_type } = additivePlantReplacementIds[id];
        updatedArray = {
          ...cloned,
          [id]: { checked: true, weight: weight ? weight : 0, sample_id: labSampleId, ...(measurement_type && { measurement_type }) },
        };
      }
      else {
        const { percent, measurement_type } = additivePlantReplacementIds[id];
        updatedArray = {
          ...cloned,
          [id]: { checked: true, percent: percent ? percent : 0, sample_id: labSampleId, ...(measurement_type && { measurement_type }) },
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
  };

  return (
    <>
      <div>
        <h4 className="d-flex align-items-center">
          <img src={Images.PlusCircleSvg} className="me-3 " alt="" /> {title}
        </h4>
      </div>
      <div>
        <div className="form-outline formInput">
          <label className="form-label fmtBold" htmlFor="form2Example1">
            Formulation Name
          </label>
          <div className="formulationName">
            <input
              type="text"
              id="formulationName"
              name="formulationName"
              className={
                errorMessage ? ' groupField-Input error' : 'groupField-Input'
              }
              value={replacementGroupData.formulationName}
              onChange={(e) => handleGroup(e)}
            />
            <MessageAlertDiv message={errorMessage} type="error" />
          </div>
        </div>
      </div>

      <div className="table-responsive addGroupTable tableSticky-hideScroll">
        <table className="table withoutStrips">
          <thead>
            <tr>
              <th scope="col">Select</th>
              <th scope="col">
                Replacement Groups / Replacements / Non-Replaced Ingredients
              </th>

              <th scope="col">

                <div className="custom_formulation_radio">
                  <div className="form-check">
                    <input className="form-check-input" type="radio" name="percentage" id="percentage" value="percentage"
                      checked={selectedOption === 'percentage'}
                      onChange={handleOptionChange} />
                    <label className="form-check-label" htmlFor="percentage">
                      Percentage
                    </label>
                  </div>
                  <div className="form-check">
                    <input className="form-check-input" type="radio" name="percentage" id="weight" value="weight"
                      checked={selectedOption === 'weight'}
                      onChange={handleOptionChange} />
                    <label className="form-check-label" htmlFor="weight">
                      Weight
                    </label>
                  </div>
                </div>
              </th>

            </tr>
          </thead>
          <tbody>
            {replacementGroupList && replacementGroupList.length > 0 && (
              <>
                <tr>
                  <td colSpan={3}>
                    <div className="firstDiv">
                      <label htmlFor="test">Replacement Groups</label>
                    </div>
                  </td>
                </tr>

                {_.map(
                  replacementGroupList,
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
                        <td>
                          <div className='input-box'>
                            <input
                              type="text"
                              id="groupId"
                              className={`groupField-Input ${toggle ? 'active' : ''}`}
                              name={replacement.groupId}
                              value={
                                groupIdsData[replacement.groupId]?.percent
                                  ? groupIdsData[replacement.groupId].percent
                                  : ''
                              }
                              onChange={(event) => onPercentChange(event, replacement.groupId)}
                              onFocus={(event) => handleFocus(event, replacement.groupId)}
                            />

                            <input
                              type="text"
                              id="weight"
                              className={`groupField-Input ${toggle ? '' : 'active'}`} 
                              name={replacement.groupId}
                              value={
                                groupIdsData[replacement.groupId]?.weight ? groupIdsData[replacement.groupId].weight : ''
                              }
                              onChange={(event) => onWeightChange(event, replacement.groupId)}
                              onFocus={(event) => handleFocus(event, replacement.groupId)}
                            />
                          </div>
                        </td>
                      </tr>
                    );
                  }
                )}
              </>
            )}
            {filteredData && filteredData.length > 0 && (
              <>
                <tr>
                  <td colSpan={3}>
                    <div className="firstDiv">
                      <label htmlFor="test">Replacements / Lab Samples</label>
                    </div>
                  </td>
                </tr>
                {_.map(filteredData, (replacement: any, index: number) => {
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
                        {replacement && replacement?.extractionSample && replacement?.extractionSample.length ?
                          replacement?.extractionSample?.map((el: LabSample, sampleIndex: number) => (
                            <div key={sampleIndex}>
                              {el.labSamples.map((labSample: any, labSampleIndex: number) => (
                                <div className="d-flex align-items-center" key={labSampleIndex}>
                                  <input
                                    type="radio"
                                    name={`labSample_${index}`}
                                    value={labSample.lab_sample_id}
                                    checked={additivePlantReplacementIds[
                                      replacement.additives_plant_replacement_id
                                    ]?.sample_id == el.lab_sample_id}
                                    onChange={() => onChangeRadioButton(replacement.additives_plant_replacement_id,
                                      el.lab_sample_id)}
                                  />
                                  <label className='ms-2' htmlFor={`labSample_${index}`}>
                                    {labSample.sample_name},{labSample.sample_no}
                                  </label>
                                </div>
                              ))}

                            </div>
                          )) : ''}
                      </td>
                      <td>
                        <div className='input-box'>
                          <input
                            type="text"
                            id="additivesPlantReplacementId"
                            className={`groupField-Input ${toggle ? 'active' : ''}`}
                            name={replacement.additives_plant_replacement_id}
                            value={
                              additivePlantReplacementIds[
                                replacement.additives_plant_replacement_id
                              ]?.percent
                                ? additivePlantReplacementIds[
                                  replacement.additives_plant_replacement_id
                                ]?.percent
                                : ''
                            }
                            onChange={(event) => onPercentChange(event, replacement.additives_plant_replacement_id)}
                            onFocus={(event) => handleFocus(event, replacement.additives_plant_replacement_id)}
                          />
                          <input
                            type="text"
                            id="additivesPlantReplacementIdweight"
                            className={`groupField-Input ${toggle ?  '' : 'active'}`}
                            name={replacement.additives_plant_replacement_id}
                            value={
                              additivePlantReplacementIds[
                                replacement.additives_plant_replacement_id
                              ]?.weight
                                ? additivePlantReplacementIds[
                                  replacement.additives_plant_replacement_id
                                ]?.weight
                                : ''
                            }
                            onFocus={(event) => handleFocus(event, replacement.additives_plant_replacement_id)}
                            onChange={(event) => onWeightChange(event, replacement.additives_plant_replacement_id)}
                          />
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </>
            )}
            {productAdditivePicklist && productAdditivePicklist.length > 0 && (
              <>
                <tr>
                  <td colSpan={3}>
                    <div className="firstDiv">
                      <label htmlFor="test">Non-Replaced Ingredients</label>
                    </div>
                  </td>
                </tr>
                {productAdditivePicklist.filter(
                  (obj: any) => { return !(obj && obj?.plant_extraction_id) }
                ).map(
                  (replacement: any, index: number) => {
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
                        <td>
                          <div className='input-box'>
                            <input
                              type="text"
                              id="userProductadditiveId"
                              className={`groupField-Input ${toggle ? 'active' : ''}`}
                              name={replacement.value}
                              value={
                                userProductadditiveIds[replacement.value]?.percent
                                  ? userProductadditiveIds[replacement.value]
                                    .percent
                                  : ''
                              }
                              onFocus={(event) => handleFocus(event, replacement.value)}
                              onChange={(event) => onPercentChange(event, replacement.value)}
                            />
                            <input
                              type="text"
                              id="userProductadditiveIdWeight"
                              className={`groupField-Input ${toggle ? '' : 'active'}`}
                              name={replacement.value}
                              value={
                                userProductadditiveIds[replacement.value]?.weight
                                  ? userProductadditiveIds[replacement.value]
                                    .weight
                                  : ''
                              }
                              onFocus={(event) => handleFocus(event, replacement.value)}
                              onChange={(event) => onWeightChange(event, replacement.value)}
                            />
                          </div>
                        </td>
                      </tr>
                    );
                  }
                )}
              </>
            )}
            {console.log(productAdditve)}
            {productAdditve && productAdditve.length > 0 && (
              <>
                <tr>
                  <td colSpan={3}>
                    <div className="firstDiv">
                      <label htmlFor="test">Additives</label>
                    </div>
                  </td>
                </tr>
                {_.map(
                  productAdditve,
                  (productAdditve: any, index: number) => {
                    console.log(additiveIds, productAdditve.id, !!additiveIds[productAdditve?.id])
                    return (
                      <tr key={index}>
                        <td>
                          <input
                            type="checkbox"
                            id="additives_ids"
                            name="additives_ids"
                            value={productAdditve?.id}
                            checked={!!additiveIds[productAdditve?.id]}
                            onChange={onChangeCheckBox}
                          />
                        </td>
                        <td>
                          <div className="d-flex align-items-center">
                          <span>
                                    {productAdditve.additive_name}{' '}{productAdditve.functionalities.length > 0 ? (
                                      <span>[{productAdditve.functionalities.map((el:any) => el.name).join(', ')}]</span>
                                    ) : (
                                      ''
                                    )}
                                  </span>
                          </div>
                        </td>
                        <td>
                          <div className='input-box'>
                            <input
                              type="text"
                              id="additivePercentageIds"
                              className={`groupField-Input ${toggle ? 'active' : ''}`}
                              name={productAdditve.id}
                              value={
                                additiveIds[productAdditve?.id]?.percent
                                  ? additiveIds[productAdditve?.id].percent
                                  : ''
                              }
                              onChange={(event) => onPercentChange(event, productAdditve?.id, productAdditve.additive_id
                              )}
                              onFocus={(event) => handleFocus(event, productAdditve?.id, productAdditve.additive_id
                              )}
                            />
                            <input
                              type="text"
                              id="additiveWeightIds"
                              className={`groupField-Input ${toggle ? '' : 'active'}`}
                              name={productAdditve.id}
                              value={
                                additiveIds[productAdditve?.id]?.weight
                                  ? additiveIds[productAdditve?.id].weight
                                  : ''
                              }
                              onChange={(event) => onWeightChange(event, productAdditve?.id, productAdditve?.additive_id)}
                              onFocus={(event) => handleFocus(event, productAdditve?.id, productAdditve?.additive_id)}
                            />
                          </div>
                        </td>
                      </tr>
                    );
                  }
                )}
              </>
            )}
              {filterPlantBasedIngredients && filterPlantBasedIngredients.length > 0
                        && (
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
                            {filterPlantBasedIngredients.map((replacement: any, index: number) => {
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
      <div className="align-items-center d-flex flex-wrap justify-content-end">
        <button
          disabled={
            replacementGroupData &&
              replacementGroupData?.formulationName?.length > 0 &&
              formulationData &&
              (Object.keys(formulationData?.additivePlantReplacementIds)
                ?.length > 0 ||
                Object.keys(formulationData?.groupIds)?.length > 0 ||
                Object.keys(formulationData?.userProductadditiveIds)?.length > 0 || 
                Object.keys(formulationData?.additiveIds)?.length > 0
                )
              ? false
              : true
          }
          type="button"
          className="btn btn-primary ms-2"
          onClick={handleSubmit}
        >
          Submit
        </button>
      </div>
    </>
  );
};

export default AddBaseProductFormulation;