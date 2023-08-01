import * as Images from '../../assets/images';
import _ from 'lodash';
import { FilterReplacementListData, Loader } from '../../helper';
import { useAppSelector, useAppDispatch } from '../../hooks';
import { Link } from 'react-router-dom';
import React, { useEffect, useState, useRef } from 'react';
import {
  ADD_PRODUCT_FORMULATION,
  CONFIRMATION_BOX,
  EDIT_PRODUCT_FORMULATION,
  Formulation_Status
} from '../DialogComponents';
import {
  openDialog,
  closeDialog,
  DeleteProductFormulation,
  CreateProductFormulation,
  GetProductFormulations,
  UpdateProductFormulation,
  AddDuplicateProductFormulation,
  productWorkflowStatus,
  startAnimation,
  stopAnimation
} from '../../slices';
import { productTeamMemberLeadRoleId } from '../../slices/productTeamMembers';
import { Button, Tooltip } from '@mui/material';


interface ReplacementGroupsProps {
  productId: number;
  encryptedProductId: string;
}
interface IObjectKeys {
  [key: string]: any;
}

interface ProductFormationInterface extends IObjectKeys {
  productFormuationGroupIds: number[];
}

export const ProductFormuations = (props: ReplacementGroupsProps) => {
  const dispatch = useAppDispatch();
  const { productId, encryptedProductId } = props;
  const [filteredData, setFilteredData] = useState<any>(null);
  const [filterProductFormulationList, seFilterProductFormulationList] = useState<any>([])
  const [searchValue, setSearch] = useState<string>('');
  const [showAll, toggleShowAll] = useState<boolean>(false);
  const [editFormulation, setEditFormulation] = useState<any>({
    formulationData: {},
    formulationName: '',
    formulationId: '',
  });
  const [state, setState] = useState<ProductFormationInterface>({
    productFormuationGroupIds: [],
    loading: false,
  });
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [productTeamLeadId, setProductTeamLeadId] = useState<Number>(0)
  const [activeFilter, setActiveFilter] = useState<boolean>(false)


  const data = useAppSelector(
    (state) => state.searchReplacement.searchReplacementList
  );
  const userId = useAppSelector(
    (state) => state.auth?.userDetails?.id);

  const checkStatusTeamLead = productTeamLeadId && userId ? productTeamLeadId === userId : false


  useEffect(() => {
    const filteredData = FilterReplacementListData(data);
    setFilteredData(filteredData);
  }, [data])
  const productFormulationList = useAppSelector(
    (state) => state.searchReplacement.productFormulationList
  );

  const productTeamMemberList = useAppSelector(
    (state) => state.productTeamMembers.teamMemberData
  );
  const productKPIList = useAppSelector(
    (state) => state.productKpis.productKpiData
  );

  const replacementGroupList = useAppSelector(
    (state) => state.searchReplacement.replacementGroupList
  );
  const productAdditivePicklist = useAppSelector(
    (state) => state.searchReplacement.productAdditivePicklist
  );
  const productFormualtionAdditive = useAppSelector(
    (state) => state.searchReplacement.productAdditives
  );


  const filterAdditives = productFormualtionAdditive && productFormualtionAdditive.length &&
    productFormualtionAdditive.filter(({ id: id1 }) => !productAdditivePicklist.some(({ value: id2 }) => id2 === id1)).filter((obj: any) => obj?.additive_id);


  const startLoading = () => {
    setState((prevState) => ({ ...prevState, loading: true }));
  };

  const stopLoading = () => {
    setState((prevState) => ({ ...prevState, loading: false }));
  };

  useEffect(() => {
    if (productFormulationList) {
      seFilterProductFormulationList(productFormulationList)
    }
  }, [productFormulationList])

  useEffect(() => {
    if (productTeamMemberList && productTeamMemberList.length) {
      const data = [...productTeamMemberList];
      // check for the lead
      const leadIndex = data.findIndex(
        (val: any) => val.team_member_role_id === productTeamMemberLeadRoleId
      );
      if (leadIndex !== -1) {
        const [lead] = data.splice(leadIndex, 1);
        setProductTeamLeadId(lead.user_id)
      }
    }
  }, [productTeamMemberList])
  useEffect(() => {
    if (productFormulationList.length > 0) {
      let filteredList = [...productFormulationList];

      if (searchValue) {
        filteredList = filteredList.filter(item =>
          item.formulationName.toLowerCase().includes(searchValue.toLowerCase())
        );
      }

      if (startDate && endDate) {
        const filteredByDate = filteredList.filter(item => {
          const productDate = new Date(item.createAt.substring(0, 10))
          return productDate >= new Date(startDate) && productDate <= new Date(endDate)
        });
        filteredList = filteredByDate;
      }

      seFilterProductFormulationList(filteredList);
    }
  }, [productFormulationList, searchValue, startDate, endDate]);

  const openAddProductFormulationModal = (
    configSettings: any,
    editGroup: any
  ) => {
    dispatch(
      openDialog({
        config: configSettings,
        options: {
          submit: async (formulationData: any) => {
            await dispatch(startAnimation());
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
            await dispatch(stopAnimation());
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
          productAdditve: filterAdditives,
          productTeamMemberList,
          productKPIList,
          formulationDataForKPI: Array.isArray(editGroup.formulationData) ? editGroup.formulationData[0] : {
            preparedByUserId: 0,
            conductedByUserId: 0,
            preparationSteps: '',
            approvedByUserId: 0,
            formulationResult: 0,
          },
          isEdit: configSettings['title'] === EDIT_PRODUCT_FORMULATION.title
        },
      })
    );
  };
  const handleProduct = (formulationId: number) => {
    const { productFormuationGroupIds } = state;
    const included = productFormuationGroupIds.includes(formulationId);
    setState((prevState) => ({
      ...prevState,
      productFormuationGroupIds: included
        ? productFormuationGroupIds.filter((obj) => obj != formulationId)
        : [...productFormuationGroupIds, formulationId],
    }));
  };
  const handleAllProduct = () => {
    const allIds = productFormulationList.map((el: any) => el.formulationId);
    const productFormuationGroupIds =
      state.productFormuationGroupIds.length ===
        productFormulationList.filter((el: any) => el.formulationId).length
        ? []
        : allIds;

    setState((prevState) => ({
      ...prevState,
      productFormuationGroupIds,
    }));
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
  const handleDuplicateGroup = async () => {
    const formulationIds = [...state.productFormuationGroupIds];
    startLoading();
    if (formulationIds.length) {
      await dispatch(
        AddDuplicateProductFormulation(
          productId,
          formulationIds,
          (response: any) => {
            if (!!response.status) {
              dispatch(GetProductFormulations(productId));
              setState({ productFormuationGroupIds: [] });
              stopLoading();
            }
          }
        )
      );
    }
  };

  const searchData = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { value } = e.target;
    setSearch(value)

  };

  const handleDelete = (formulationId: number, formulationName: string) => {
    dispatch(
      openDialog({
        config: CONFIRMATION_BOX,
        options: {
          confirmationText: `Are you sure you want to delete ${formulationName} ?`,
          submit: async () => {
            await dispatch(startAnimation());
            await dispatch(DeleteProductFormulation(productId, formulationId));
            await dispatch(stopAnimation());
          },
        },
      })
    );
  };
  const closeDialogBox = () => {
    dispatch(closeDialog());
  };

  const handleDraft = (product_formulation_id: number) => {

    dispatch(
      openDialog({
        config: Formulation_Status,
        options: {
          submit: async (data: any) => {
            await dispatch(startAnimation());
            await dispatch(productWorkflowStatus(productId, product_formulation_id, data, (response: any) => {
              if (!!response) {
                dispatch(GetProductFormulations(productId));
                closeDialogBox();
              }
            }))
            await dispatch(stopAnimation());
          }
        },
      })
    );
  }

  const handleDateChangeValue = (event: any) => {

    const { name, value } = event.target;

    if (name === 'startDate') {
      if (value > endDate) {

        setEndDate('');
      }
      setStartDate(value);
    } else if (name === 'endDate') {
      if (value < startDate) {

        setStartDate('');
      }
      setEndDate(value);
    }
  };
  const handleClear = () => {
    setStartDate('')
    setEndDate('')
    setSearch('')
    seFilterProductFormulationList(productFormulationList)
  }
  return (
    <>
      <h4 className="mt-4">Product Formulations
      </h4>
      <div className="addTables">
        <div className='form-outer'>
          <button className='filter-icon' onClick={() => { setActiveFilter(!activeFilter) }}><i className="fa-solid fa-filter"></i>  Filter</button>
          <div className='wk-button'>
            <button
              className={`custom-group-btn p-0 bg-none ${state.productFormuationGroupIds?.length ? 'duplicateFormulation' : ''}`}
              disabled={!state.productFormuationGroupIds?.length}
              onClick={handleDuplicateGroup}
            >
              {state.productFormuationGroupIds?.length ? (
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
              Add Duplicate Formulation
            </button>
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
          </div>
          <div className={`date-picker-tags ${activeFilter ? 'active' : ''}`} >
            From
            <input type='date' name="startDate" value={startDate}
              onChange={handleDateChangeValue}></input>
            To
            <input type='date' name="endDate" value={endDate} onChange={handleDateChangeValue}></input>
            <input
              type="text"
              name="search"
              value={searchValue}
              onChange={searchData}
              placeholder="Keyword Search"
            />
            <button className="btn btn-primary" onClick={handleClear}>Clear</button>
          </div>
        </div>
        <div className="table-responsive">
          {state.loading ? (
            <Loader loading={state.loading} />
          ) : (
            <>
              <table className="table withoutStrips">
                <thead>
                  <tr>
                    <th>
                      <div className='className="form-check"'>
                        <input
                          className="form-check-input cursor-pointer"
                          type="checkbox"
                          id="allProductFormulation"
                          onChange={() => handleAllProduct()}
                        />
                        <label
                          className="form-check-label"
                          htmlFor="allProductFormulation"
                        >
                          Formulation Name
                        </label>
                      </div>
                    </th>
                    <th >Replacements
                    </th>
                    {checkStatusTeamLead && <th >
                      Status
                    </th>}
                    <th className='text-end pe-4'>
                      Created At
                    </th>
                    <th className='text-end pe-4'>
                      Actions
                    </th>

                  </tr>
                </thead>
                <tbody>
                  {filterProductFormulationList &&
                    filterProductFormulationList.length > 0 ? (
                    _.map(
                      filterProductFormulationList,
                      (grp: any, index: number) => {
                        if (!showAll && index > 9) {
                          return null;
                        }
                        return (
                          <tr key={index}>
                            <Tooltip title={grp.formulationName}>
                              <td>
                                <div className="form-check">
                                  <div className="d-flex align-items-center">
                                    <input
                                      className="form-check-input cursor-pointer"
                                      type="checkbox"
                                      id="productReplacement"
                                      onChange={() =>
                                        handleProduct(grp.formulationId)
                                      }
                                      checked={state.productFormuationGroupIds.includes(
                                        grp.formulationId
                                      )}
                                    />
                                    <label
                                      className="form-check-label"
                                      htmlFor="productReplacements"
                                    >
                                      <span className="productGroupOne">
                                        {grp.formulationName}
                                      </span>
                                    </label>
                                  </div>
                                </div>
                              </td>
                            </Tooltip>
                            <Tooltip title={grp.replacement}>
                              <td scope="col">
                                <span className="productGroup-new cursor-pointer">
                                  {grp.replacement}
                                </span>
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
                            </Tooltip>
                            {checkStatusTeamLead &&
                              <td>
                                <button
                                  className={`${grp.worksFlowStatus === 'Approve' ? 'approvedWorkFlow' :
                                    grp.worksFlowStatus === 'Reject' ? 'rejectWorkFlow' : 'workflowStatus'
                                    } 
                           `}
                                  disabled={grp.worksFlowStatus === 'Approve' || grp.worksFlowStatus == 'Reject' ? true : false}
                                  onClick={() => handleDraft(grp.formulationId)}  >
                                  {grp.worksFlowStatus === 'Approve' || grp.worksFlowStatus === 'Reject' ? grp.worksFlowStatus : `In Draft`}</button>

                              </td>
                            }
                            <td className="tableWorkflow">
                             {new Date(grp.createAt).toISOString().substring(0, 10)}
                            </td>
                            <td className="text-end tableWorkflow">
                            <Link
                                to={`/productFormulationLog/${encryptedProductId}/${grp.formulationId}`}
                                className="tableBtn smallIcon cursor-pointer"
                              >
                                <img src={Images.PlusGraySvg} alt="" />
                              </Link>
                              <Link
                                className="tableBtn cursor-pointer"
                                to={''}
                              >
                                <img
                                  src={Images.EditSvg}
                                  alt={Images.EditSvg}
                                  aria-hidden={true}
                                  onClick={() => handleEdit(grp)}
                                />
                              </Link>
                              <Link
                                className="tableBtn cursor-pointer"
                                to={''}
                              >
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
                      }
                    )
                  ) : (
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
            </>
          )}
        </div>
      </div>
    </>
  );
};
