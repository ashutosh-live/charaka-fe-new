/* eslint-disable jsx-a11y/scope */
import * as Images from '../../assets/images';
import _ from 'lodash';
import { FilterReplacementListData } from '../../helper';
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
} from '../../slices';

interface ReplacementGroupsProps {
  productId: number;
  encryptedProductId: string;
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

  const openAddReplacementGroupModal = (
    configSettings: object,
    editGroup: any
  ) => {
    dispatch(
      openDialog({
        config: configSettings,
        options: {
          submit: async (replacementGrpData: any) => {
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

  const handleDelete = (groupId: number, groupName: string) => {
    dispatch(
      openDialog({
        config: CONFIRMATION_BOX,
        options: {
          confirmationText: `Are you sure you want to delete ${groupName} ?`,
          submit: async () => {
            dispatch(DeletePlantReplacementGroup(productId, groupId));
          },
        },
      })
    );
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
                          <Link
                            to={`/productReplacementGroupLog/${encryptedProductId}/${grp.groupId}`}
                            className="tableBtn smallIcon cursor-pointer"
                          >
                            <img src={Images.PlusGraySvg} alt="" />
                          </Link>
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
                              onClick={() =>
                                handleDelete(grp.groupId, grp.groupName)
                              }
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
        </div>
      </div>
    </>
  );
};
