/* eslint-disable jsx-a11y/scope */
import * as Images from '../../assets/images';
import _ from 'lodash';
import { FilterReplacementListData } from '../../helper';
import { useAppSelector, useAppDispatch } from '../../hooks';
import { Link } from 'react-router-dom';
import React, { useEffect, useState } from 'react';
import { Tooltip } from '@mui/material';
import { ADD_REPLACEMENT_GROUP } from '../DialogComponents';
import {
  openDialog,
  closeDialog,
  CreateReplacementGroup,
  GetPlantReplacementGroups,
  DeletePlantReplacementGroup,
} from '../../slices';

interface ReplacementGroupsProps {
  productId: number;
}

export const ReplacementGroups = (props: ReplacementGroupsProps) => {
  const dispatch = useAppDispatch();
  const { productId } = props;
  const [filteredData, setFilteredData] = useState<any>(null);
  const [showAll, toggleShowAll] = useState<boolean>(false);
  const [currentEditGroup, setCurrentEditGroup] = useState<any>(null);
  const data = useAppSelector(
    (state) => state.searchReplacement.searchReplacementList
  );

  const replacementGroupList = useAppSelector(
    (state) => state.searchReplacement.replacementGroupList
  );

  useEffect(() => {
    const filteredData = FilterReplacementListData(data);
    setFilteredData(filteredData);
  }, [data]);

  const openAddReplacementGroupModal = () => {
    dispatch(
      openDialog({
        config: ADD_REPLACEMENT_GROUP,
        options: {
          submit: async (replacementGrpData: any) => {
            if (replacementGrpData) {
              console.log(replacementGrpData);
              await dispatch(
                CreateReplacementGroup(productId, replacementGrpData)
              );
              await dispatch(GetPlantReplacementGroups(productId));
              closeDialogBox();
            }
          },
          defaultTags: [],
          existingTags: [],
          filteredData: filteredData,
          productId: productId,
          currentEditGroup: currentEditGroup,
        },
      })
    );
  };
  const closeDialogBox = () => {
    dispatch(closeDialog());
  };

  const handleEdit = (groupData: any) => {
    const clickedGroup = groupData;
    setCurrentEditGroup(clickedGroup);
    openAddReplacementGroupModal();
  };

  const handleDelete = (groupId: number) => {
    console.log(groupId);
    dispatch(DeletePlantReplacementGroup(productId, groupId));
  };
  return (
    <>
      <h4 className="mt-4">Replacement Groups</h4>
      <div className="addTables">
        <div className="table-responsive">
          <table className="table withoutStrips">
            <thead>
              <tr>
                <th scope="col">Group Name</th>
                <th scope="col">Replacements</th>
                <th scope="col" className="text-end mw-170px">
                  <Tooltip title="Add More Ingredients">
                    <Link
                      className="addADDItive cursor-pointer"
                      onClick={() => openAddReplacementGroupModal()}
                      to={''}
                    >
                      <img className="me-2" src={Images.PlusGreenSvg} alt="" />
                      Add Group
                    </Link>
                  </Tooltip>
                </th>
              </tr>
            </thead>
            <tbody>
              {replacementGroupList && replacementGroupList.length > 0 ? (
                <>
                  {_.map(replacementGroupList, (grp: any, index: number) => {
                    if (!showAll && index > 9) {
                      return null;
                    }
                    return (
                      <tr key={index}>
                        <td scope="col">
                          <div className="d-flex align-items-center">
                            <span>{grp.groupName}</span>
                          </div>
                        </td>
                        <td scope="col">{grp.replacement}</td>

                        <td colSpan={2} scope="col" className="text-end">
                          <Link className="tableBtn cursor-pointer" to={''}>
                            <img
                              src={Images.EditSvg}
                              alt={Images.EditSvg}
                              aria-hidden={true}
                              onClick={() => handleEdit(grp)}
                            />
                          </Link>

                          <Link className="tableBtn cursor-pointer" to={''}>
                            <img
                              src={Images.DeleteBlackSvg}
                              alt={Images.DeleteBlackSvg}
                              aria-hidden={true}
                              onClick={() => handleDelete(grp.groupId)}
                            />
                          </Link>
                        </td>
                      </tr>
                    );
                  })}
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
          {filteredData && filteredData.length > 9 && (
            <div className="d-flex mt-2 d-flex justify-content-end align-items-center flex-wrap">
              <button
                className="btn-primary ms-3 mb-2"
                onClick={() => toggleShowAll(!showAll)}
              >
                {showAll ? 'Show Less' : 'Show More'}
              </button>
            </div>
          )}
        </div>
      </div>
    </>
  );
};
