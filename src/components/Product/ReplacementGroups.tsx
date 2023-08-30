/* eslint-disable jsx-a11y/scope */
import * as Images from '../../assets/images';
import _ from 'lodash';
import { FilterReplacementListData, Loader } from '../../helper';
import { useAppSelector, useAppDispatch } from '../../hooks';
import { Link } from 'react-router-dom';
import React, { useEffect, useState } from 'react';
import {
  ADD_REPLACEMENT_GROUP,
  CONFIRMATION_BOX,
  EDIT_REPLACEMENT_GROUP,
} from '../DialogComponents';
import {
  openDialog,
  CreateReplacementGroup,
  GetPlantReplacementGroups,
  DeletePlantReplacementGroup,
  UpdateReplacementGroup,
  AddDuplicateReplacementGroups,
  startAnimation,
  stopAnimation,
} from '../../slices';
import { Button, Tooltip } from '@mui/material';

interface ReplacementGroupsProps {
  productId: number;
  encryptedProductId: string;
}
interface IObjectKeys {
  [key: string]: any;
}

interface ReplacementGroupInterface extends IObjectKeys {
  replacementGroupIds: number[];
}

export const ReplacementGroups = (props: ReplacementGroupsProps) => {
  const dispatch = useAppDispatch();
  const { productId, encryptedProductId } = props;
  const [filteredData, setFilteredData] = useState<any>(null);
  const [showAll, toggleShowAll] = useState<boolean>(false);
  const [currentEditGroup, setCurrentEditGroup] = useState<any>({
    groupData: {},
    groupName: '',
    groupId: '',
  });
  const [state, setState] = useState<ReplacementGroupInterface>({
    replacementGroupIds: [],
    loading: false,
  });

  const data = useAppSelector(
    (state) => state.searchReplacement.searchReplacementList
  );

  const replacementGroupList = useAppSelector(
    (state) => state.searchReplacement.replacementGroupList
  );

  const productAdditivePicklist = useAppSelector(
    (state) => state.searchReplacement.productAdditivePicklist
  );

  useEffect(() => {
    const filteredData = FilterReplacementListData(data);
    setFilteredData(filteredData);
  }, [data]);

  const startLoading = () => {
    setState((prevState) => ({ ...prevState, loading: true }));
  };

  const stopLoading = () => {
    setState((prevState) => ({ ...prevState, loading: false }));
  };

  const openAddReplacementGroupModal = (
    configSettings: object,
    editGroup: any
  ) => {
    dispatch(
      openDialog({
        config: configSettings,
        options: {
          submit: async (replacementGrpData: any) => {
            await dispatch(startAnimation());
            replacementGrpData && editGroup.groupId
              ? await dispatch(
                  UpdateReplacementGroup(
                    productId,
                    editGroup.groupId,
                    replacementGrpData
                  )
                )
              : await dispatch(
                  CreateReplacementGroup(productId, replacementGrpData)
                );
            await dispatch(GetPlantReplacementGroups(productId));
            await dispatch(stopAnimation());
            setCurrentEditGroup({
              groupData: {},
              groupName: '',
              groupId: '',
            });
          },
          defaultTags: [],
          existingTags: [],
          filteredData: filteredData,
          productId: productId,
          currentEditGroup: editGroup,
          productAdditivePicklist: productAdditivePicklist,
        },
      })
    );
  };
  const handleAddReplacement = () => {
    const allIds = replacementGroupList.map((el: any) => el.groupId);
    const replacementGroupIds =
      state.replacementGroupIds.length ===
      replacementGroupList.filter((el: any) => el.groupId).length
        ? []
        : allIds;

    setState((prevState) => ({
      ...prevState,
      replacementGroupIds,
    }));
  };
  const handleEdit = (groupData: any) => {
    const clickedGroup = groupData;
    setCurrentEditGroup(clickedGroup);
    openAddReplacementGroupModal(EDIT_REPLACEMENT_GROUP, clickedGroup);
  };

  const handleAdd = () => {
    const clickedGroup = {
      groupData: {},
      groupName: '',
      groupId: '',
    };
    setCurrentEditGroup(clickedGroup);
    openAddReplacementGroupModal(ADD_REPLACEMENT_GROUP, clickedGroup);
  };
  const handleReplacementAdd = (groupId: number) => {
    const { replacementGroupIds } = state;
    const included = replacementGroupIds.includes(groupId);

    setState((prevState) => ({
      ...prevState,
      replacementGroupIds: included
        ? replacementGroupIds.filter((obj) => obj != groupId)
        : [...replacementGroupIds, groupId],
    }));
  };

  const handleAddDuplicateGroup = async () => {
    const groupIds = [...state.replacementGroupIds];
    startLoading();
    if (groupIds.length) {
      await dispatch(
        AddDuplicateReplacementGroups(productId, groupIds, (response: any) => {
          if (!!response.status) {
            dispatch(GetPlantReplacementGroups(productId))
            stopLoading();
             setState({replacementGroupIds:[]})
          }
        })
      );
    }
  };

  const handleDelete = (groupId: number, groupName: string) => {
    dispatch(
      openDialog({
        config: CONFIRMATION_BOX,
        options: {
          confirmationText: `Are you sure you want to delete ${groupName} ?`,
          submit: async () => {
            await dispatch(startAnimation());
            await dispatch(DeletePlantReplacementGroup(productId, groupId));
            await dispatch(stopAnimation());
          },
        },
      })
    );
  };
  return (
    <>
      <h4 className="mt-0">Replacement Groups</h4>
      <div className="addTables">
        <div className="table-responsive">
          {state.loading ? (
            <Loader loading={state.loading} />
          ) : (
            <>
              <table className="table withoutStrips">
                <thead>
                  <tr>
                    <th scope="col">
                      <div className='form-check d-flex align-items-center'>
                        <input
                          className="form-check-input cursor-pointer"
                          type="checkbox"
                          id="allReplacement"
                          onChange={() => handleAddReplacement()}
                        />
                        <label
                          className="form-check-label"
                          htmlFor="allReplacement"
                        >
                          Group Name
                        </label>
                      </div>
                    </th>
                    <th scope="col">Replacements
                    <Button
                            className="custom-group-btn p-0 bg-none float-end"
                            disabled={!state.replacementGroupIds?.length}
                            onClick={handleAddDuplicateGroup}
                          >
                            {state.replacementGroupIds?.length ? (
                              <img
                                className="me-2"
                                src={Images.PlusGreenSvg}
                                alt={Images.PlusGreenSvg}
                                aria-hidden={true}
                              />
                            ) : (
                              <img
                                className="me-2"
                                width={'13px'}
                                src={Images.PlusGrayGreen}
                                alt={Images.PlusGrayGreen}
                                aria-hidden={true}
                              />
                            )}
                            Add Duplicate Group
                          </Button>
                    </th>
                    <th scope="col" className="text-end mw-170px">
                      <div className="d-flex justify-content-between align-items-end">
                        
                        <Link
                          className="addADDItive cursor-pointer"
                          to={''}
                          onClick={handleAdd}
                        >
                          <img
                            className="me-2"
                            src={Images.PlusGreenSvg}
                            alt={Images.PlusGreenSvg}
                            aria-hidden={true}
                            onClick={handleAdd}
                          />
                          Add Group
                        </Link>
                      </div>
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {replacementGroupList && replacementGroupList.length > 0 ? (
                    <>
                      {_.map(
                        replacementGroupList,
                        (grp: any, index: number) => {
                          if (!showAll && index > 9) {
                            return null;
                          }
                          return (
                            <tr key={index}>
                                       <Tooltip title={grp.groupName}>
                              <td scope="col">
                                <div className="form-check">
                                  <div className="d-flex align-items-center">
                                    <input
                                      className="form-check-input cursor-pointer"
                                      type="checkbox"
                                      id="groupReplacement"
                                      onChange={() => {
                                        handleReplacementAdd(grp.groupId);
                                      }}
                                      checked={state.replacementGroupIds.includes(
                                        grp.groupId
                                      )}
                                    />
                                    <label
                                      className="form-check-label"
                                      htmlFor="groupReplacements"
                                    >
                                      <span className="productGroupOne">{grp.groupName}</span>
                                    </label>
                                  </div>
                                </div>
                              </td>
                              </Tooltip>

                              <Tooltip title={grp.replacement}>
                              <td scope="col"><span className="productGroup-new cursor-pointer">{grp.replacement}</span></td>
                              </Tooltip>
                              <td colSpan={2} scope="col" className="text-end">
                                <Link
                                  to={`/productReplacementGroupLog/${encryptedProductId}/${grp.groupId}`}
                                  className="tableBtn smallIcon cursor-pointer"
                                >
                                  <img src={Images.PlusGraySvg} alt="" />
                                </Link>
                                {!(grp && grp?.is_from_FA) ? <Link
                                  className="tableBtn cursor-pointer"
                                  to={''}
                                >
                                  <img
                                    src={Images.EditSvg}
                                    alt={Images.EditSvg}
                                    aria-hidden={true}
                                    onClick={() => handleEdit(grp)}
                                  />
                                </Link>:''}

                                <Link
                                  className="tableBtn cursor-pointer"
                                  to={''}
                                >
                                  <img
                                    src={Images.DeleteBlackSvg}
                                    alt={Images.DeleteBlackSvg}
                                    aria-hidden={true}
                                    onClick={() =>
                                      handleDelete(grp.groupId, grp.groupName)
                                    }
                                  />
                                </Link>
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
              {replacementGroupList && replacementGroupList.length > 9 && (
            <div className="d-flex mt-2 d-flex justify-content-end align-items-center flex-wrap">
              <button
                className="btn-primary ms-3 mb-2"
                onClick={() => toggleShowAll(!showAll)}
              >
                {showAll ? 'Show Less' : 'Show More'}
              </button>
            </div>
          )}
            </>
          )}
        </div>
      </div>
    </>
  );
};
