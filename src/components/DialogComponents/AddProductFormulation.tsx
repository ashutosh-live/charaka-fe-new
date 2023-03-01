import { MessageAlertDiv } from '../../helper';
import React, { useEffect, useState } from 'react';
import * as Images from '../../assets/images';
import { pushAlertMessage } from '../../slices';
import { useAppDispatch } from '../../hooks';
import TinyMCEEditor from '../Editor';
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
export const setGroupIdsFunc = (currentEditGroup: any) => {
  const groupIds: any = {};
  if (
    currentEditGroup &&
    currentEditGroup.formulationData &&
    currentEditGroup.formulationId > 0
  ) {
    currentEditGroup.formulationData.map((grp: any) => {
      if (grp.groupId && grp.groupId > 0) {
        Object.assign(groupIds, {
          [grp.groupId]: {
            checked: true,
            percent: grp.percentage,
          },
        });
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
        Object.assign(additivePlantReplacementIds, {
          [grp.additivePlantReplacementId]: {
            checked: true,
            percent: grp.percentage,
          },
        });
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
      if (grp.userProductAdditiveIds && grp.userProductAdditiveIds > 0) {
        Object.assign(userProductadditiveIds, {
          [grp.userProductAdditiveIds]: {
            checked: true,
            percent: grp.percentage,
          },
        });
      }
    });
  }
  return userProductadditiveIds;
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
      setAdditiveIdsFunc(currentEditGroup);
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

  const [groupIdsData, setGroupIdsData] = useState<any>(
    setGroupIdsFunc(currentEditGroup)
  );
  const [additivePlantReplacementIds, setAdditivePlantReplacementIds] =
    useState<any>(setAdditivePlantReplacementIdsFunc(currentEditGroup));

  const [userProductadditiveIds, setAdditiveIds] = useState<any>(
    setAdditiveIdsFunc(currentEditGroup)
  );

  const formulationData = {
    groupIds: groupIdsData,
    additivePlantReplacementIds: additivePlantReplacementIds,
    userProductadditiveIds: userProductadditiveIds,
  };
  const [replacementGroupData, setReplacementGroupData] = useState(
    setReplacementGroupDataFunc(currentEditGroup)
  );
  const [errorMessage, setErrorMessage] = useState<string>('');
  const [nextStep, setNextStep] = useState(false);
  const [state, setState] = useState({ comment: "", commentError: "" });

  useEffect(() => {
    if (nextStep && 
      currentEditGroup &&
      currentEditGroup.formulationData &&
      currentEditGroup.formulationId > 0
    ) {
      setState({...state, comment: currentEditGroup?.comment || "", commentError: ""});
    }
  }, [currentEditGroup, nextStep])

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
        setAdditiveIds(updatedGroupData);
        formulationData.userProductadditiveIds = updatedGroupData;
      } else {
        const updatedArray = {
          ...userProductadditiveIds,
          [groupDataId]: { checked: true, percent: 0 },
        };
        setAdditiveIds(updatedArray);
        formulationData.userProductadditiveIds = updatedArray;
      }
    }
    setReplacementGroupData({
      ...replacementGroupData,
      ['formulationData']: formulationData,
    });
  };

  const onPercentChange = (event: React.ChangeEvent<HTMLInputElement>) => {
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
        },
      };
      setGroupIdsData(updatedArray);
      formulationData.groupIds = updatedArray;
      setReplacementGroupData({
        ...replacementGroupData,
        ['formulationData']: formulationData,
      });
    } else if (event.currentTarget.id === 'additivesPlantReplacementId') {
      const updatedArray = {
        ...additivePlantReplacementIds,
        [event.currentTarget.name]: {
          checked: true,
          percent:
            !isNaN(+event.currentTarget.value) &&
            +event.currentTarget.value <= 100
              ? event.currentTarget.value
              : additivePlantReplacementIds[event.currentTarget.name].percent,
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
              ? +event.currentTarget.value
              : userProductadditiveIds[event.currentTarget.name].percent,
        },
      };
      setAdditiveIds(updatedArray);
      formulationData.userProductadditiveIds = updatedArray;
      setReplacementGroupData({
        ...replacementGroupData,
        ['formulationData']: formulationData,
      });
    }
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
      };
      setReplacementGroupData(updatedData);
      let totalPercentage = 0.0;
      //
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
              }
            });
        }
      );
      if(totalPercentage <= 0 || totalPercentage > 100){
        dispatch(
          pushAlertMessage({
            type: 'error',
            message:
              'Total percentage should be greater than 0 and less than or equal to 100. total percentage is  '+totalPercentage,
          })
        )
      } else{
        if(updatedData){
          if(state.comment && !state.commentError){
            const updatedDataWithComment = {
              ...updatedData,
              ["comment"]: state.comment
            }
              submit(updatedDataWithComment)
          } else if(!nextStep){ 
            setNextStep(!nextStep);
          } else {
            dispatch(
              pushAlertMessage({
                type: 'error',
                message:
                  'Log is required.',
              })
            )
          }
        }
      }
    } else {
      setErrorMessage('Formulation Name is required');
    }
  };
  const handleCommentChange = (comment: any) => {
    setState((prevState) => ({ ...prevState, comment: comment }));
  };
  const resetErrorMessage = () => {
    setState((prevState) => ({ ...prevState, commentError: '' }));
  };
  const checkValidationError = () => {
    let comment = state.comment;
    comment = comment.replace(/\n/g, '');
    comment = comment.split('<br>').join('');
    comment = comment.split('&nbsp;').join('');
    comment = comment.replace(/ style="[^"]*"/g, '');
    comment = comment.split('<p></p>').join('');
    comment = comment.split('<div></div>').join('');
    comment = comment.split('<pre></pre>').join('');
    comment = comment.split('<div></div>').join('');
    comment = comment.split('<h1></h1>').join('');
    comment = comment.split('<h2></h2>').join('');
    comment = comment.split('<h3></h3>').join('');
    comment = comment.split('<h4></h4>').join('');
    comment = comment.split('<h5></h5>').join('');
    comment = comment.split('<h6></h6>').join('');
    let error = false;
    if (comment.trim().length === 0) {
      setState((prevState) => ({
        ...prevState,
        commentError: 'comment.required',
      }));
      error = true;
    } else if (comment.trim().length < 100) {
      setState((prevState) => ({
        ...prevState,
        commentError: 'comment.length',
      }));
      error = true;
    }
    return error;
  };

  return (
    <>
      <div>
        <h4 className="d-flex align-items-center">
          <img src={Images.PlusCircleSvg} className="me-3 " alt="" /> {title}
        </h4>
      </div>
      {
        nextStep ?
          <div className='my-3'>
            <label className="form-label fmtBold">Add Log</label>
            <TinyMCEEditor
              value={state.comment}
              init={{
                height: 250,
                menubar: false,
                branding: false,
                setup: (editor: any) => {
                  editor.on('focus', function () {
                    const element = editor.getContainer();
                    if (element) {
                      element.style.borderColor = '#eee';
                    }
                  });
                  editor.on('blur', function () {
                    const element = editor.getContainer();
                    if (element) {
                      element.style.borderColor = 'red';
                    }
                  });
                },
              }}
              className={`error`}
              onFocus={resetErrorMessage}
              onBlur={checkValidationError}
              onEditorChange={handleCommentChange}
            />
            <MessageAlertDiv
              message={state.commentError}
              type={'error'}
            />
          </div>
          :
          <>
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
                    <th scope="col">Percentage</th>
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
                                <input
                                  type="text"
                                  id="groupId"
                                  className="groupField-Input"
                                  name={replacement.groupId}
                                  readOnly={!groupIdsData[replacement.groupId]}
                                  value={
                                    groupIdsData[replacement.groupId]
                                      ? groupIdsData[replacement.groupId].percent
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
                        <td colSpan={3}>
                          <div className="firstDiv">
                            <label htmlFor="test">Replacements</label>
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
                              <div className="d-flex align-items-center">
                                <span>{replacement.plantName}</span>
                              </div>
                            </td>
                            <td>
                              <input
                                type="text"
                                id="additivesPlantReplacementId"
                                className="groupField-Input"
                                name={replacement.additives_plant_replacement_id}
                                readOnly={
                                  !additivePlantReplacementIds[
                                  replacement.additives_plant_replacement_id
                                  ]
                                }
                                value={
                                  additivePlantReplacementIds[
                                    replacement.additives_plant_replacement_id
                                  ]
                                    ? additivePlantReplacementIds[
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
                        <td colSpan={3}>
                          <div className="firstDiv">
                            <label htmlFor="test">Non-Replaced Ingredients</label>
                          </div>
                        </td>
                      </tr>
                      {_.map(
                        productAdditivePicklist,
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
                                <input
                                  type="text"
                                  id="userProductadditiveId"
                                  className="groupField-Input"
                                  name={replacement.value}
                                  readOnly={
                                    !userProductadditiveIds[replacement.value]
                                  }
                                  value={
                                    userProductadditiveIds[replacement.value]
                                      ? userProductadditiveIds[replacement.value]
                                        .percent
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
          </>}

      <div className="d-flex flex-wrap justify-content-end">
        <button
        disabled={replacementGroupData && replacementGroupData?.formulationName?.length > 0 && formulationData && (Object.keys(formulationData?.additivePlantReplacementIds)?.length > 0 || Object.keys(formulationData?.groupIds)?.length > 0 || Object.keys(formulationData?.userProductadditiveIds)?.length > 0) ? false : true}
          type="button"
          className="btn btn-primary ms-2"
          onClick={handleSubmit}
        >
          {nextStep ? "Submit" : "Next"}
        </button>
      </div>
    </>
  );
};

export default AddProductFormulation;
