import { MessageAlertDiv } from '../../helper';
import React, { useState } from 'react';
import * as Images from '../../assets/images';
import { pushAlertMessage } from '../../slices';
import { useAppDispatch } from '../../hooks';
type Props = {
  submit: (replacementGroupData: any) => void;
  close: () => void;
  title: string;
  filteredData: any;
  productId: number;
  currentEditGroup: any;
  productAdditivePicklist: [];
  replacementGroupList: [];
};

export const setGroupDataFunc = (currentEditGroup: any) => {
  const formulationData: any = {};
  console.log(currentEditGroup);
  if (
    currentEditGroup &&
    currentEditGroup.formulationData &&
    currentEditGroup.formulationId > 0
  ) {
    currentEditGroup.formulationData.map((grp: any) => {
      Object.assign(formulationData, {
        [grp.additivesPlantReplacementId]: {
          checked: true,
          percent: grp.percentage,
        },
      });
    });
  }
  return formulationData;
};

export const setReplacementGroupDataFunc = (
  currentEditGroup: any,
  productAdditivePicklist: any
) => {
  const replacementGroupData: any = {};
  if (
    currentEditGroup &&
    currentEditGroup.groupData &&
    currentEditGroup.groupId > 0
  ) {
    replacementGroupData.groupId = currentEditGroup.groupId;
    replacementGroupData.groupName = currentEditGroup.groupName;
    replacementGroupData.groupData = setGroupDataFunc(currentEditGroup);
    replacementGroupData.additives = [];
    currentEditGroup.additives.length > 0 &&
      currentEditGroup.additives.forEach((element: any) => {
        const productAdditivePicklistIndex =
          productAdditivePicklist &&
          productAdditivePicklist.findIndex(
            (item: any) => item.value === element
          );
        replacementGroupData.additives.push(
          productAdditivePicklist[productAdditivePicklistIndex]
        );
      });
  }
  return replacementGroupData;
};

const AddProductFormulation = (props: Props) => {
  const dispatch = useAppDispatch();
  const {
    submit,
    title,
    filteredData,
    productId,
    currentEditGroup,
    productAdditivePicklist,
    replacementGroupList,
  } = props;
  const [formulationData, setFormulationData] = useState<any>(
    setGroupDataFunc(currentEditGroup)
  );
  const [replacementGroupData, setReplacementGroupData] = useState(
    setReplacementGroupDataFunc(currentEditGroup, productAdditivePicklist)
  );
  const [errorMessage, setErrorMessage] = useState<string>('');
  const [activeTabPropId, setActiveTabPropId] = useState([]);
  const [selectedAdditives, setSelectedAdditives] = useState(
    replacementGroupData.additives
  );

  const handleGroup = (
    event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    setReplacementGroupData({
      ...replacementGroupData,
      [event.currentTarget.name]: event.currentTarget.value,
    });
  };

  const onChangeCheckBox = (event: React.ChangeEvent<HTMLInputElement>) => {
    const { value: groupDataId } = event.currentTarget;

    if (formulationData[groupDataId]) {
      const { [groupDataId]: removeKey, ...updatedGroupData } = formulationData;
      setFormulationData(updatedGroupData);
      setReplacementGroupData({
        ...replacementGroupData,
        ['formulationData']: updatedGroupData,
      });
    } else {
      const updatedArray = {
        ...formulationData,
        [groupDataId]: { checked: true, percent: 0 },
      };
      setFormulationData(updatedArray);
      setReplacementGroupData({
        ...replacementGroupData,
        ['formulationData']: updatedArray,
      });
      setActiveTabPropId([...activeTabPropId, event.currentTarget.value]);
    }
  };

  const onPercentChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    console.log(event.currentTarget.id);
    setFormulationData({
      ...formulationData,
      [event.currentTarget.name]: {
        [event.currentTarget.id]: +event.currentTarget.name,
        checked: true,
        percent:
          !isNaN(+event.currentTarget.value) &&
          +event.currentTarget.value <= 100
            ? +event.currentTarget.value
            : formulationData[event.currentTarget.name].percent,
      },
    });
    setReplacementGroupData({
      ...replacementGroupData,
      ['formulationData']: {
        ...formulationData,
        [event.currentTarget.name]: {
          [event.currentTarget.id]: +event.currentTarget.name,
          checked: true,
          percent:
            !isNaN(+event.currentTarget.value) &&
            +event.currentTarget.value <= 100
              ? +event.currentTarget.value
              : formulationData[event.currentTarget.name].percent,
        },
      },
    });
  };

  const handleSubmit = () => {
    if (
      replacementGroupData.formulationName &&
      replacementGroupData.formulationName != '' &&
      replacementGroupData.formulationName != null
    ) {
      const updatedData = {
        ...replacementGroupData,
        ['productId']: productId,
        ['additives']: selectedAdditives,
      };
      console.log(updatedData);
      setReplacementGroupData(updatedData);
      let totalPercentage = 0;
      Object.entries(updatedData.formulationData).forEach(
        ([key, value]: any) => {
          totalPercentage = totalPercentage + value.percent;
        }
      );
      totalPercentage > 100
        ? dispatch(
            pushAlertMessage({
              type: 'error',
              message: 'Total percentage should be less than or equal to 100',
            })
          )
        : submit(updatedData);
    } else {
      setErrorMessage('Group Name is required');
    }
  };
  return (
    <>
      <div>
        <h4 className="d-flex align-items-center">
          <img src={Images.PlusCircleSvg} className="me-3 " alt="" /> {title}
        </h4>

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
              <th scope="col">Percentage</th>
            </tr>
          </thead>
          <tbody>
            {replacementGroupList && replacementGroupList.length > 0 && (
              <>
                <tr>
                  <td></td>
                  <td colSpan={2}>Replacement Groups</td>
                </tr>
                {_.map(
                  replacementGroupList,
                  (replacement: any, index: number) => {
                    return (
                      <tr key={index}>
                        <td>
                          <input
                            type="checkbox"
                            id="replacement_group_ids"
                            name="replacement_group_ids"
                            value={replacement.groupId}
                            checked={!!formulationData[replacement.groupId]}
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
                          <input
                            type="text"
                            key="groupId"
                            //id={replacement.groupId}
                            id="groupId"
                            className={
                              activeTabPropId.includes(replacement.groupId)
                                ? 'groupField-Input  hide-Input'
                                : 'groupField-Input'
                            }
                            name={replacement.groupId}
                            readOnly={!formulationData[replacement.groupId]}
                            value={
                              formulationData[replacement.groupId]
                                ? formulationData[replacement.groupId].percent
                                : ''
                            }
                            onChange={onPercentChange}
                          />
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
                  <td></td>
                  <td colSpan={2}>Replacements</td>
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
                            !!formulationData[
                              replacement.additives_plant_replacement_id
                            ]
                          }
                          onChange={onChangeCheckBox}
                        />
                      </td>
                      <td>
                        <div className="d-flex align-items-center">
                          <span>{replacement.plantName}</span>
                        </div>
                      </td>
                      <td>
                        <input
                          type="text"
                          id="additivesPlantReplacementId"
                          //id={replacement.additives_plant_replacement_id}
                          className={
                            activeTabPropId.includes(
                              replacement.additives_plant_replacement_id
                            )
                              ? 'groupField-Input  hide-Input'
                              : 'groupField-Input'
                          }
                          name={replacement.additives_plant_replacement_id}
                          readOnly={
                            !formulationData[
                              replacement.additives_plant_replacement_id
                            ]
                          }
                          value={
                            formulationData[
                              replacement.additives_plant_replacement_id
                            ]
                              ? formulationData[
                                  replacement.additives_plant_replacement_id
                                ].percent
                              : ''
                          }
                          onChange={onPercentChange}
                        />
                      </td>
                    </tr>
                  );
                })}
              </>
            )}
            {productAdditivePicklist && productAdditivePicklist.length > 0 && (
              <>
                <tr>
                  <td></td>
                  <td colSpan={2}>Non-Replaced Ingredients</td>
                </tr>
                {_.map(
                  productAdditivePicklist,
                  (replacement: any, index: number) => {
                    return (
                      <tr key={index}>
                        <td>
                          <input
                            type="checkbox"
                            id="additives_ids"
                            name="additives_ids"
                            value={replacement.value}
                            checked={!!formulationData[replacement.value]}
                            onChange={onChangeCheckBox}
                          />
                        </td>
                        <td>
                          <div className="d-flex align-items-center">
                            <span>{replacement.label}</span>
                          </div>
                        </td>
                        <td>
                          <input
                            type="text"
                            id="additiveId"
                            //id={replacement.additives_ids}
                            className={
                              activeTabPropId.includes(replacement.value)
                                ? 'groupField-Input  hide-Input'
                                : 'groupField-Input'
                            }
                            name={replacement.value}
                            readOnly={!formulationData[replacement.value]}
                            value={
                              formulationData[replacement.value]
                                ? formulationData[replacement.value].percent
                                : ''
                            }
                            onChange={onPercentChange}
                          />
                        </td>
                      </tr>
                    );
                  }
                )}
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

      <div className="d-flex flex-wrap justify-content-end">
        <button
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

export default AddProductFormulation;
