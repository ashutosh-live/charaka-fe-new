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
import Select, { MultipleSelect, ProductReactMultiSelectInterface, ReactMultiSelectInterface } from '../Select';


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
  const [tagSearch, setTagSearch] = useState<any>([]);
  const [tageSearchOption, setTagSearchOption] = useState<any>([]);
  const [formulationResult, setFormulationResult] = useState<number | null>(null)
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
  const [activeFilter, setActiveFilter] = useState<boolean>(false)


  const data = useAppSelector(
    (state) => state.searchReplacement.searchReplacementList
  );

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
    if (productFormulationList.length > 0) {
      let filteredList = [...productFormulationList];

      const tagsArray: any = [];
  
        productFormulationList.forEach((item: any) => {

          if (item?.tags) {
            const trimTags = item.tags.map((obj: any) => obj?.replace(/^\s+/g, ''))
            tagsArray.push(...trimTags);
          }
        });
     
      if(tagsArray.length)
       {
        setTagSearchOption(tagsArray)
       }
   

      if (searchValue) {
        filteredList = filteredList.filter((item: any) =>
          item.formulationName.toLowerCase().includes(searchValue.toLowerCase())
        );
      }

      if (startDate && endDate) {
        const filteredByDate = filteredList.filter((item: any) => {
          const productDate = new Date(item.createAt.substring(0, 10))
          return productDate >= new Date(startDate) && productDate <= new Date(endDate)
        });
        filteredList = filteredByDate;
      }

      seFilterProductFormulationList(filteredList);
    }
  }, [productFormulationList, searchValue, startDate, endDate, tagSearch]);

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

  const handleDateChangeValue =(event: any) => {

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
  const handleClear = async () => {
    setStartDate('')
    setEndDate('')
    setSearch('')
    seFilterProductFormulationList(productFormulationList)
    if (tagSearch.length ||  (formulationResult !== null && formulationResult !== undefined)) {
      await dispatch(startAnimation());
      await dispatch(GetProductFormulations(productId, null, null))
      await dispatch(stopAnimation())
      setFormulationResult(null);
      setTagSearch([])
    }
  }

  const handleSelect = async (e: ReactMultiSelectInterface) => {
    const {  value } = e.target;
    setTagSearch(value)
    if (value) {
      const newArr = value.map((obj: any) => obj.value).join(",")
      await dispatch(startAnimation());
      await dispatch(GetProductFormulations(productId, null, newArr))
      await dispatch(stopAnimation())
    }
   if(formulationResult)
    {
      await dispatch(startAnimation());
      await dispatch(GetProductFormulations(productId, formulationResult,null))
      await dispatch(stopAnimation())
    }
   
  };

  const handleFormulation = async (e: ProductReactMultiSelectInterface) => {
    const { name, value } = e.target; 
      setFormulationResult(value)
    if ((value === 0 || !tagSearch.length  )|| ( value === 1 && !tagSearch.length )) {

      await dispatch(startAnimation());
      await dispatch(GetProductFormulations(productId, value))
      await dispatch(stopAnimation())
    }
   else if(value ===1 && tagSearch.length)
  {
    const newArr = tagSearch.map((obj: any) => obj.value).join(",")
    await dispatch(startAnimation());
    await dispatch(GetProductFormulations(productId, value,newArr))
    await dispatch(stopAnimation())
  }else if(value ===0 && tagSearch.length)
  {
    const newArr = tagSearch.map((obj: any) => obj.value).join(",")
    await dispatch(startAnimation());
    await dispatch(GetProductFormulations(productId, value,newArr))
    await dispatch(stopAnimation())
  }
  };
  const getWorkflowStatus = (grp: any) => {
    if (grp.worksFlowStatus === 'Approve' || grp.worksFlowStatus === 'Reject') {
      return grp.worksFlowStatus;
    } else if (grp.worksFlowStatus == 'documentation_complete') {
      return 'Document Complete';
    } else if (grp.worksFlowStatus == 'trial_complete') {
      return 'Trial Complete';
    } else {
      return 'In Draft';
    }
  };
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
          <div className={`date-picker-tags filterDropdown ${activeFilter ? 'active' : ''}`} >
            <div className='row'>
              <div className='col-sm-4'>
                <label>From</label>
                <input type='date' name="startDate" value={startDate}
                  onChange={handleDateChangeValue}></input>
              </div>
              <div className='col-sm-4'>
                <label>To</label>
                <input type='date' name="endDate" value={endDate} onChange={handleDateChangeValue}></input>
              </div>
              <div className='col-sm-4'>
                <label>Search</label>
                <input
                  type="text"
                  name="search"
                  value={searchValue}
                  onChange={searchData}
                  placeholder="Keyword Search"
                />
              </div>
              <div className='col-sm-4'>
                <label>Tags</label>
                <MultiSelectOption
                  selected={tagSearch}
                  placeholder={'Search one or more tags'}
                  name="tagSearch"
                  onChange={handleSelect}
                  options={tageSearchOption || []}
                  className={`multi-form-select wkSelect`}
                  classManage={true}
                /> 

              </div>
              <div className='col-sm-4'>
                <label>Formulation Result</label>
                <Select
                  value={formulationResult}
                  placeholder={'Select formulation result'}
                  name="formulationResult"
                  required={true}
                  // disabled={state.loading}
                  onChange={handleFormulation}
                  options={[{ label: 'Pass', value: 1 }, { label: 'Fail', value: 0 }]}
                  className={`single-form-select wkSelect`}
                />
              </div>
              <div className='col-sm-4'>  <button className="btn btn-primary" onClick={handleClear}>Clear</button></div>
            </div>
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
                    <th >Objective
                    </th>
                    <th >
                      Status
                    </th>
                    <th>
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
                            <Tooltip title={grp?.formulationName}>
                              <td>
                                <div className="form-check">
                                  <div className="d-flex align-items-center">
                                    <input
                                      className="form-check-input cursor-pointer"
                                      type="checkbox"
                                      id="productReplacement"
                                      onChange={() =>
                                        handleProduct(grp?.formulationId)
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
                                        {grp?.formulationName}
                                      </span>
                                    </label>
                                  </div>
                                </div>
                              </td>
                            </Tooltip>
                             {grp?.objective && grp?.objective?.length ?(<>
                              <Tooltip title={grp?.objective}>
                              <td scope="col">
                                <span className="objective cursor-pointer">
                                  {grp?.objective}
                                </span>
                              </td>
                            </Tooltip>
                             </>):(<>
                             <td>
                             <div>
                              -
                             </div>
                             </td>
                             </>)}
                            
                            <td>
                              <button
                                className={`${grp?.worksFlowStatus === 'Approve'
                                  || grp?.worksFlowStatus === 'documentation_complete' ||
                                  grp?.worksFlowStatus === 'trial_complete' ? 'approvedWorkFlow' :
                                  grp?.worksFlowStatus === 'Reject' ? 'rejectWorkFlow' : 'workflowStatus'
                                  } 
                           `}
                                disabled={grp?.worksFlowStatus === 'documentation_complete' ||
                                  grp?.worksFlowStatus === 'Approve' ||
                                  grp?.worksFlowStatus === 'Reject' ||
                                  grp?.worksFlowStatus === 'trial_complete'
                                  ? true : false}
                                onClick={() => handleDraft(grp.formulationId)}  >

                                {getWorkflowStatus(grp)}
                              </button>

                            </td>

                            <td className="tableWorkflow">
                              {new Date(grp.createAt).toISOString().substring(0, 10)}
                            </td>
                            <td className="text-end tableWorkflow">
                              <Link
                                to={`/productFormulationLog/${encryptedProductId}/${grp?.formulationId}`}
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

interface MultiOptionProps {
  // value: number[] | string[] | null;
  options: number[] | string[] ;
  className?: string;
  selected: any;
  placeholder?: string;
  name: string;
  classManage?:boolean;
  onChange: (event: ReactMultiSelectInterface) => void;
}

const MultiSelectOption = (props: MultiOptionProps) => {
  const { options, ...otherProps } = props;
  return (
    <>
      <div className="form-outline formInput">
        <MultipleSelect {...otherProps} options={options} />
      </div>
    </>
  );
};