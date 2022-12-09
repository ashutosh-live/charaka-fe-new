/* eslint-disable jsx-a11y/scope */
import * as Images from '../../assets/images';
import _ from 'lodash';
import { FilterReplacementListData } from '../../helper';
import { useAppSelector, useAppDispatch } from '../../hooks';
import { Link } from 'react-router-dom';
import React, { useEffect, useState } from 'react';
import {
  ADD_PRODUCT_FORMULATION,
  CONFIRMATION_BOX,
  EDIT_PRODUCT_FORMULATION,
} from '../DialogComponents';
import {
  openDialog,
  DeleteProductFormulation,
  CreateProductFormulation,
  GetProductFormulations,
  UpdateProductFormulation,
} from '../../slices';

interface ReplacementGroupsProps {
  productId: number;
  encryptedProductId: string;
}

export const ProductFormuations = (props: ReplacementGroupsProps) => {
  const dispatch = useAppDispatch();
  const { productId, encryptedProductId } = props;
  const [filteredData, setFilteredData] = useState<any>(null);
  const [showAll, toggleShowAll] = useState<boolean>(false);
  const [editFormulation, setEditFormulation] = useState<any>({
    formulationData: {},
    formulationName: '',
    formulationId: '',
  });

  const data = useAppSelector(
    (state) => state.searchReplacement.searchReplacementList
  );

  const productFormulationList = useAppSelector(
    (state) => state.searchReplacement.productFormulationList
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

  const openAddProductFormulationModal = (
    configSettings: object,
    editGroup: any
  ) => {
    dispatch(
      openDialog({
        config: configSettings,
        options: {
          submit: async (formulationData: any) => {
            formulationData && editGroup.formulationId
              ? await dispatch(
                  UpdateProductFormulation(
                    productId,
                    editGroup.formulationId,
                    formulationData
                  )
                )
              : await dispatch(
                  CreateProductFormulation(productId, formulationData)
                );
            await dispatch(GetProductFormulations(productId));

            setEditFormulation({
              formulationData: {},
              formulationName: '',
              formulationId: '',
            });
          },
          defaultTags: [],
          existingTags: [],
          filteredData: filteredData,
          productId: productId,
          currentEditGroup: editGroup,
          productAdditivePicklist: productAdditivePicklist,
          replacementGroupList: replacementGroupList,
        },
      })
    );
  };

  const handleEdit = (formulationData: any) => {
    const clickedGroup = formulationData;
    setEditFormulation(clickedGroup);
    openAddProductFormulationModal(EDIT_PRODUCT_FORMULATION, clickedGroup);
  };

  const handleAdd = () => {
    const clickedGroup = {
      formulationData: {},
      formulationName: '',
      formulationId: '',
    };
    setEditFormulation(clickedGroup);
    openAddProductFormulationModal(ADD_PRODUCT_FORMULATION, clickedGroup);
  };

  const handleDelete = (formulationId: number, formulationName: string) => {
    dispatch(
      openDialog({
        config: CONFIRMATION_BOX,
        options: {
          confirmationText: `Are you sure you want to delete ${formulationName} ?`,
          submit: async () => {
            dispatch(DeleteProductFormulation(productId, formulationId));
          },
        },
      })
    );
  };
  return (
    <>
      <h4 className="mt-4">Product Formulations</h4>
      <div className="addTables">
        <div className="table-responsive">
          <table className="table withoutStrips">
            <thead>
              <tr>
                <th scope="col">Formulation Name</th>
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
                    Add Formulation
                  </Link>
                </th>
              </tr>
            </thead>
            <tbody>
              {productFormulationList && productFormulationList.length > 0 ? (
                <>
                  {_.map(productFormulationList, (grp: any, index: number) => {
                    if (!showAll && index > 9) {
                      return null;
                    }
                    return (
                      <tr key={index}>
                        <td scope="col">
                          <div className="d-flex align-items-center">
                            <span>{grp.formulationName}</span>
                          </div>
                        </td>
                        <td scope="col">
                          {grp.replacement}
                          {/* {grp.formulationData.map((data, key) => {
                            if (
                              data.replacementGroupName != '' &&
                              data.replacementGroupName != null
                            ) {
                              return (
                                <div className="firstDiv">
                                  <label htmlFor="replacementGrp">
                                    Replacement Groups:
                                  </label>
                                  <span>{data.replacementGroupName}</span>
                                </div>
                              );
                            } else if (
                              data.replacementGroupName != '' &&
                              data.replacementGroupName != null
                            ) {
                              return (
                                <div className="firstDiv">
                                  <label htmlFor="replacementGrp">
                                    Replacements:
                                  </label>
                                  <span>{data.plantReplacementName}</span>
                                </div>
                              );
                            } else if (
                              data.additiveName != '' &&
                              data.additiveName != null
                            ) {
                              return (
                                <div className="firstDiv">
                                  <label htmlFor="replacementGrp">
                                    Non-replacement Additives:
                                  </label>
                                  <span>{data.additiveName}</span>
                                </div>
                              );
                            }
                          })} */}
                          {/* <div className="firstDiv">
                            <label htmlFor="replacementGrp">
                              Replacement Groups:
                            </label>
                            <span>{grp.replacement}</span>
                          </div>
                          <div className="firstDiv">
                            <label htmlFor="replacementGrp">
                              Additive Plant Replacements:
                            </label>
                            <span>{grp.replacement}</span>
                          </div>
                          <div className="firstDiv">
                            <label htmlFor="replacementGrp">
                              Non-replacement Additives:
                            </label>
                            <span>{grp.replacement}</span>
                          </div> */}
                        </td>

                        <td colSpan={2} scope="col" className="text-end">
                          <Link
                            to={`/productFormulationLog/${encryptedProductId}/${grp.formulationId}`}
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
                                handleDelete(
                                  grp.formulationId,
                                  grp.formulationName
                                )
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
          {productFormulationList && productFormulationList.length > 9 && (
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
