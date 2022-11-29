import { MessageAlertDiv } from '../../helper';
import React, { useState } from 'react';
import * as Images from '../../assets/images';
import Select from 'react-select';
type Props = {
  submit: (replacementGroupData: any) => void;
  close: () => void;
  title: string;
  filteredData: any;
  productId: number;
  currentEditGroup: any;
  productAdditivePicklist: [];
};

export const setGroupDataFunc = (currentEditGroup: any) => {
  const groupData: any = {};
  if (
    currentEditGroup &&
    currentEditGroup.groupData &&
    currentEditGroup.groupId > 0
  ) {
    currentEditGroup.groupData.map((grp: any) => {
      Object.assign(groupData, {
        [grp.additivesPlantReplacementId]: {
          checked: true,
          percent: grp.percentage,
        },
      });
    });
  }
  return groupData;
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

const AddReplacementGroup = (props: Props) => {
  const {
    submit,
    title,
    filteredData,
    productId,
    currentEditGroup,
    productAdditivePicklist,
  } = props;
  const [groupData, setGroupData] = useState<any>(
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

    if (groupData[groupDataId]) {
      const { [groupDataId]: removeKey, ...updatedGroupData } = groupData;
      setGroupData(updatedGroupData);
      setReplacementGroupData({
        ...replacementGroupData,
        ['groupData']: updatedGroupData,
      });
    } else {
      const updatedArray = {
        ...groupData,
        [groupDataId]: { checked: true, percent: 0 },
      };
      setGroupData(updatedArray);
      setReplacementGroupData({
        ...replacementGroupData,
        ['groupData']: updatedArray,
      });
      setActiveTabPropId([...activeTabPropId, event.currentTarget.value]);
    }
  };

  const onPercentChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    //console.log(!isNaN(+event.currentTarget.value));
    setGroupData({
      ...groupData,
      [event.currentTarget.name]: {
        checked: true,
        percent:
          !isNaN(+event.currentTarget.value) &&
          +event.currentTarget.value <= 100
            ? +event.currentTarget.value
            : groupData[event.currentTarget.name].percent,
      },
    });
    setReplacementGroupData({
      ...replacementGroupData,
      ['groupData']: {
        ...groupData,
        [event.currentTarget.name]: {
          checked: true,
          percent:
            !isNaN(+event.currentTarget.value) &&
            +event.currentTarget.value <= 100
              ? +event.currentTarget.value
              : groupData[event.currentTarget.name].percent,
        },
      },
    });
  };

  const handleSubmit = () => {
    if (
      replacementGroupData.groupName &&
      replacementGroupData.groupName != '' &&
      replacementGroupData.groupName != null
    ) {
      const updatedData = {
        ...replacementGroupData,
        ['productId']: productId,
        ['additives']: selectedAdditives,
      };
      console.log(updatedData);
      setReplacementGroupData(updatedData);
      submit(updatedData);
    } else {
      setErrorMessage('Group Name is required');
    }
  };
  const handleSelectChange = (selectedOptions: any) => {
    setSelectedAdditives(selectedOptions);
    const updatedData = {
      ...replacementGroupData,
      ['additives']: selectedOptions,
    };
    setReplacementGroupData(updatedData);
    console.log(updatedData);
  };
  console.log(replacementGroupData);
  return (
    <>
      <h4 className="d-flex align-items-center">
        <img src={Images.PlusCircleSvg} className="me-3 " alt="" /> {title}
      </h4>

      <form className="mt-4">
        <div className="form-outline mb-4 formInput">
          <label className="form-label fmtBold" htmlFor="form2Example1">
            Group Name
          </label>
          <div className="groupName">
            <input
              type="text"
              id="groupName"
              name="groupName"
              className={
                errorMessage ? ' groupField-Input error' : 'groupField-Input'
              }
              value={replacementGroupData.groupName}
              onChange={(e) => handleGroup(e)}
            />
            <MessageAlertDiv message={errorMessage} type="error" />
          </div>

          <div className="productAdditivePicklist">
            <label className="form-label fmtBold" htmlFor="form2Example2">
              Non-Replaced Ingredients
            </label>
            {
              productAdditivePicklist && productAdditivePicklist.length > 0 && (
                <Select
                  name="additives"
                  options={productAdditivePicklist}
                  isMulti
                  onChange={(selectedOption) =>
                    handleSelectChange(selectedOption)
                  }
                  value={selectedAdditives}
                />
              )
              // ingredients.map((data: IngredientInterface, KEY) => {
              //   return <div key={KEY}>{data?.additive_name}</div>;
              // })
            }
          </div>
          <div>
            <div className="table-responsive addGroupTable">
              <table className="table withoutStrips">
                <thead>
                  <tr>
                    <th scope="col">Select</th>
                    <th scope="col">Plant name</th>
                    <th scope="col">Functionalities</th>
                    <th scope="col">Percentage</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredData && filteredData.length > 0 ? (
                    <>
                      {_.map(
                        filteredData,
                        (replacement: any, index: number) => {
                          return (
                            <tr key={index}>
                              <td>
                                <input
                                  type="checkbox"
                                  id="additives_plant_replacement_ids"
                                  name="additives_plant_replacement_ids"
                                  value={
                                    replacement.additives_plant_replacement_id
                                  }
                                  checked={
                                    !!groupData[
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
                                <div className="d-flex align-items-center">
                                  <span>{replacement.functionalities}</span>
                                </div>
                              </td>

                              <td>
                                <input
                                  type="text"
                                  id={
                                    replacement.additives_plant_replacement_id
                                  }
                                  className={
                                    activeTabPropId.includes(
                                      replacement.additives_plant_replacement_id
                                    )
                                      ? 'groupField-Input  hide-Input'
                                      : 'groupField-Input'
                                  }
                                  name={
                                    replacement.additives_plant_replacement_id
                                  }
                                  readOnly={
                                    !groupData[
                                      replacement.additives_plant_replacement_id
                                    ]
                                  }
                                  value={
                                    groupData[
                                      replacement.additives_plant_replacement_id
                                    ]
                                      ? groupData[
                                          replacement
                                            .additives_plant_replacement_id
                                        ].percent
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
                  ) : (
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
          </div>
        </div>
      </form>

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

export default AddReplacementGroup;
