import * as Images from '../../assets/images';
import _ from 'lodash';
import { FilterReplacementListData, Loader } from '../../helper';
import { useAppSelector, useAppDispatch } from '../../hooks';
import { Link, useNavigate } from 'react-router-dom';
import React, { useEffect, useState, useRef } from 'react';
import {
  ADD_BASE_PRODUCT_FORMULATION,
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
  CreateBaseProductFormulation,
  AddDuplicateProductFormulation,
  productWorkflowStatus,
  startAnimation,
  stopAnimation,
  getProductFormulationFilter,
  pushAlertMessage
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
interface CheckboxState {
  [checkboxName: string]: null | string;
}

export const ProductFormuations = (props: ReplacementGroupsProps) => {
  const dispatch = useAppDispatch();
   const navigate= useNavigate()
  const { productId, encryptedProductId } = props;
  const [filteredData, setFilteredData] = useState<any>(null);
  const [filterProductFormulationList, seFilterProductFormulationList] = useState<any>([])
  const [searchValue, setSearch] = useState<string>('');
  const [showAll, toggleShowAll] = useState<boolean>(false);
  const [tagSearch, setTagSearch] = useState<any>([]);
  const [tageSearchOption, setTagSearchOption] = useState<any>([]);
  const [formulationResult, setFormulationResult] = useState<number | null>(null);
  const [alertShow, setAlertShow] = useState<boolean>(true);
  const [kpiNameOptions, setKpiNameOptions] = useState<any>([]);
  const [kpiName, setKpiName] = useState<any>([])
  const [kpiResultOpen, setKpiResultOpen] = useState(false)
  const [kpiResult, setKpiResult] = useState<number | null>(null);
  const [faFaIcon, setFaFaIcon] = useState<boolean>(true)
  const [formulationIcon, setFormulationIcon] = useState<boolean>(true)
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
  const [filters, setFilters] = useState<getProductFormulationFilter>({});
  const [searchValueFilter, setSearchValueFilter] = useState<any>({});
  const initialCheckboxes: CheckboxState = {
    ingredient_amount: null,
    weight: null,
    percentage: null,
    kpi: null,
    images: null,
    videos: null,
  };
  const [comparisonFormulation, setComparison] = useState(false);

  const [checkboxes, setCheckboxes] = useState<CheckboxState>(initialCheckboxes);

  const [productTeamLeadId, setProductTeamLeadId] = useState<number>(0);
  const userId = useAppSelector(
    (state) => state.auth?.userDetails?.id);

  const data = useAppSelector(
    (state) => state.searchReplacement.searchReplacementList
  );
  const baseFormulation = useAppSelector(
    (state) => state.searchReplacement.productFormulationList
  );
  const filterBaseFormultion = baseFormulation.filter((el: any) => el.isBaseformulation == 1
  )
  const findTeamLeadStatus = productTeamLeadId && userId ? productTeamLeadId === userId : false

  useEffect(() => {
    async function setFilters() {
      if (filters && Object.keys(filters).length > 0) {
        await dispatch(startAnimation());
        await dispatch(GetProductFormulations(productId, filters))
        await dispatch(stopAnimation())
      }
    }
    setFilters()

  }, [filters, productId])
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

  const { alerts } = useAppSelector((state: any) => state.alerts);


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
      const tagsArray: any = [];
      const kpiNamesArray: any = [];
      productFormulationList.forEach((item: any) => {

        if (item?.tags) {
          const trimTags = item.tags.map((obj: any) => obj?.replace(/^\s+/g, ''))
          tagsArray.push(...trimTags);
        }
        if (item?.kpi_names) {
          kpiNamesArray.push(...item?.kpi_names)
        }
      });
      const uniqueData = Array.from(new Set(kpiNamesArray));
      if (uniqueData.length) {
        setKpiNameOptions(uniqueData)
      }
      if (tagsArray.length) {
        setTagSearchOption(tagsArray)
      }
      seFilterProductFormulationList(filteredList);
    }
  }, [productFormulationList, tagSearch]);

  useEffect(() => {
    const isLength = alerts.filter((obj: any) => obj.type === 'error').length > 0
    if (isLength) {
      setAlertShow(false);
    } else {
      setAlertShow(true);
    }

  }, [alerts.length])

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
          filterBaseFormultion: filterBaseFormultion,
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
  const openBaseAddProductFormulationModal = (
    configSettings: any,
    editGroup: any
  ) => {
    dispatch(
      openDialog({
        config: configSettings,
        options: {
          submit: async (formulationData: any) => {
            await dispatch(startAnimation());
            await dispatch(
              CreateBaseProductFormulation(productId, formulationData)
            )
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
    setComparison(false)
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
  const handleBaseProductFormulation = () => {
    const clickedGroup = {
      formulationData: {},
      formulationName: '',
      formulationId: '',
    };
    setEditFormulation(clickedGroup);
    openBaseAddProductFormulationModal(ADD_BASE_PRODUCT_FORMULATION, clickedGroup);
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
    const { name, value } = e.target;
    setSearch(value)
    setSearchValueFilter({ ...searchValueFilter, formulation_name: value });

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

  const handleDraft = (product_formulation_id: number, user_id: number | undefined, createdBy: number, worksFlowStatus: string) => {
    let disableButton = false;
    if (!findTeamLeadStatus) {
      if (
        (['Draft', 'trial_complete'].includes(worksFlowStatus)) ||
        (userId !== createdBy && worksFlowStatus !== 'Approved') ||
        (userId === createdBy && worksFlowStatus === 'documentation_complete') ||
        (userId !== createdBy && findTeamLeadStatus && worksFlowStatus === 'Rejected')
      ) {
        disableButton = true;
      }
    }

    if (disableButton || worksFlowStatus === 'trial_complete') {
      return;
    }

    dispatch(
      openDialog({
        config: Formulation_Status,
        options: {
          findTeamLeadStatus,
          user_id,
          worksFlowStatus,
          formulationCreatedBy: createdBy,
          submit: async (data: any) => {
            try {
              dispatch(startAnimation());
              await dispatch(productWorkflowStatus(productId, product_formulation_id, data, async (response: any) => {
                if (!!response) {
                  dispatch(closeDialog());
                  await dispatch(GetProductFormulations(productId));
                }
                dispatch(stopAnimation());
              }))
            } catch (error) {
              dispatch(stopAnimation());
            }
          }
        },
      })
    );
  }

  const handleDateChangeValue = (event: any) => {

    const { name, value } = event.target;

    if (name === 'startDate') {
      if (value > endDate || value == endDate) {

        setEndDate('');
      }
      setStartDate(value);
    } else if (name === 'endDate') {
      if (value < startDate || value == startDate) {
        if (alertShow) {
          dispatch(pushAlertMessage({
            type: 'error',
            message: 'Start Date and End Date can not be same or less',
          }));
          setEndDate('')
        }
      } else {
        setEndDate(value);
        setSearchValueFilter({ ...searchValueFilter, start_date: startDate, end_date: value });
      }
    }
  };
  const handleClear = async () => {
    setStartDate('')
    setEndDate('')
    setSearch('')
    setKpiResultOpen(false)
    setKpiName([])
    setKpiResult(null)
    setFaFaIcon(true)
    setFormulationIcon(true)
    setFormulationResult(null)
    setTagSearch([])
    if (filters && Object.keys(filters).length > 0) {
      await dispatch(startAnimation());
      await dispatch(GetProductFormulations(productId))
      setFilters({})
      setSearchValueFilter({})
      await dispatch(stopAnimation())
    }
  }

  const handleSelect = async (e: ReactMultiSelectInterface) => {
    const { name, value } = e.target;
    setTagSearch(value)
    if (value) {
      const tags = value.map((obj: any) => obj.value).join(",")
      setSearchValueFilter({ ...searchValueFilter, tags });
    }
  };

  const handleFormulation = async (e: ProductReactMultiSelectInterface) => {
    const { name, value } = e.target;
    setFormulationResult(value)
    setSearchValueFilter({ ...searchValueFilter, formulation_result: value });
  };
  const handleKpiFilter = async (e: ReactMultiSelectInterface) => {
    const { value } = e.target;
    if ((value && value.length > 0)) {
      const kpiNames = value.map((obj: any) => obj.value).join(",");
      setKpiName(value)
      setKpiResultOpen(true)
      setSearchValueFilter({ ...searchValueFilter, kpiName: kpiNames });
    } else {
      setKpiName([]);
      setKpiResult(null);
      setKpiResultOpen(false)
      setSearchValueFilter({ ...searchValueFilter, kpiName: '', kpiResult: '' });
    }
  };

  const handleKpiResult = async (e: ProductReactMultiSelectInterface) => {
    const { name, value } = e.target;
    setKpiResult(value)
    setSearchValueFilter({ ...searchValueFilter, kpiResult: value });
  };
  const handleSort = () => {
    setFaFaIcon(!faFaIcon)
    if (faFaIcon) {
      setFilters({ ...filters, sortOrder: 'ASC', sortKey: 'created_at' })
    } else {
      setFilters({ ...filters, sortOrder: 'DESC', sortKey: 'created_at' })
    }
  }
  const handleFormulationName = () => {
    setFormulationIcon(!formulationIcon)
    if (formulationIcon) {
      setFilters({ ...filters, sortOrder: 'ASC', sortKey: 'formulation_name' })
    } else {
      setFilters({ ...filters, sortOrder: 'DESC', sortKey: 'formulation_name' })
    }
  }

  const getWorkflowStatus = (grp: any) => {
    if (grp.worksFlowStatus === 'Approved' || grp.worksFlowStatus === 'Rejected') {
      return grp.worksFlowStatus;
    } else if (grp.worksFlowStatus == 'documentation_complete') {
      return 'Documentation Complete';
    } else if (grp.worksFlowStatus == 'trial_complete') {
      return 'Trial Complete';
    } else {
      return 'In Draft';
    }
  };
  const searchHandle = () => {
    setFilters({ ...filters, ...searchValueFilter })
  }
  const disableDatePickerAfterToday = new Date().toISOString().split('T')[0];

  
  const handleChange = (key:string) => {
    setCheckboxes((prevCheckboxes) => {
      const updatedCheckboxes = { ...prevCheckboxes };
      updatedCheckboxes[key] = updatedCheckboxes[key] === key ? null : key;
      if (key === 'weight' && updatedCheckboxes['weight'] === key) {
        updatedCheckboxes['percentage'] = null;
      } else if (key === 'percentage' && updatedCheckboxes['percentage'] === key) {
        updatedCheckboxes['weight'] = null;
      }
  
      return updatedCheckboxes;
    });
  };

  const handleCompare=()=>{
    const keysWithValues =  Object.keys(checkboxes).filter((key:any) => checkboxes[key] !== null);
    navigate(`/comparedFormulation`,{ state: {productId:productId,parameters: keysWithValues, formulation :state.productFormuationGroupIds,checkboxes:checkboxes } })
  }
  const handleCheckbox =()=>{
    const initialCheckboxes: CheckboxState = {
      ingredient_amount: null,
      weight: null,
      percentage: null,
      kpi: null,
      images: null,
      videos: null,
    };
    setCheckboxes(initialCheckboxes)
    setComparison(!comparisonFormulation)
  }
  const checkValues =  Object.keys(checkboxes).filter((key:any) => checkboxes[key] !== null);
  return (
    <>
      <h4 className="mt-0">Product Formulations
      </h4>
      <div className="addTables">
        <div className='form-outer'>
          <button className='filter-icon' onClick={() => { setActiveFilter(!activeFilter) }}><i className="fa-solid fa-filter"></i>  Filter</button>
          <div className='wk-button'>
            <div className="compare-formulation">
              {
                state.productFormuationGroupIds?.length ===2?
                     <button className={`btn ${comparisonFormulation ? 'active' : 'inactive'}`} type='button' onClick={handleCheckbox}
                   >compare formulations
                       <img src={Images.DownArrow} /></button>
                  :
                  <button className={`btn inactive comparebutton`} type='button' 
                  disabled={state.productFormuationGroupIds?.length ==1}>compare formulations
                    <img src={Images.DownArrowGray} /></button>
              }
             
              <div className="formulation-list">
                <ul>
                  <li>
                    <div className="inner-box">
                      <input type="checkbox" name="ingredient_amount" checked={checkboxes['ingredient_amount'] !== null}
                        onChange={() => handleChange('ingredient_amount')} />
                      <span><img src={Images.WhiteTickArrow} alt="" /></span>
                      <label>ingredient amount</label>
                    </div>
                    <ul>
                      <li>
                        <div className="inner-box">
                          <input type="checkbox" name="weight"  checked={checkboxes['weight'] !== null}
                            onChange={() => handleChange('weight')} />
                          <span><img src={Images.WhiteTickArrow} alt="" /></span>
                          <label>weight</label>
                        </div>
                      </li>
                      <li>
                        <div className="inner-box">
                          <input type="checkbox" name="percentage"  checked={checkboxes['percentage'] !== null}
                            onChange={() => handleChange('percentage')} />
                          <span><img src={Images.WhiteTickArrow} alt="" /></span>
                          <label>percentage</label>
                        </div>
                      </li>
                    </ul>
                  </li>
                  <li>
                    <div className="inner-box">
                      <input type="checkbox" name="kpi" checked={checkboxes['kpi'] !== null}
                        onChange={() => handleChange('kpi')} />
                      <span><img src={Images.WhiteTickArrow} alt="" /></span>
                      <label>KPI</label>
                    </div>
                  </li>
                  <li>
                    <div className="inner-box">
                      <input type="checkbox" name="images" checked={checkboxes['images'] !== null}
                        onChange={() => handleChange('images')} />
                      <span><img src={Images.WhiteTickArrow} alt="" /></span>
                      <label>images</label>
                    </div>
                  </li>
                  <li>
                    <div className="inner-box">
                      <input type="checkbox" name="videos" checked={checkboxes['videos'] !== null}
                        onChange={() => handleChange('videos')} />
                      <span><img src={Images.WhiteTickArrow} alt="" /></span>
                      <label>videos</label>
                    </div>
                  </li>
                </ul>
                <button className='btn' onClick={handleCompare} disabled={!checkValues.length}>Compare</button>
              </div>
            </div>
            <button
              className={`custom-group-btn p-0 bg-none addADDItive ${state.productFormuationGroupIds?.length ? 'duplicateFormulation' : ''}`}
              onClick={handleBaseProductFormulation}
            >
              <img
                className="me-2"
                src={Images.PlusGreenSvg}
                alt={Images.PlusGreenSvg}
                aria-hidden={true}
                onClick={handleBaseProductFormulation}
              />
              Base Formulation
            </button>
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
              <div className='col-sm-3'>
                <label>From</label>
                <input type='date' name="startDate" max={disableDatePickerAfterToday} value={startDate}
                  onChange={handleDateChangeValue}></input>
              </div>
              <div className='col-sm-3'>
                <label>To</label>
                <input type='date' name="endDate" value={endDate} max={disableDatePickerAfterToday} onChange={handleDateChangeValue}></input>
              </div>
              <div className='col-sm-3'>
                <label>Search</label>
                <input
                  type="text"
                  name="search"
                  value={searchValue}
                  onChange={searchData}
                  placeholder="Formulation name"
                />
              </div>
              <div className='col-sm-3'>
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
              <div className='col-sm-3'>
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
              <div className='col-sm-3'>
                <label>KPI Name</label>
                <MultiSelectOption
                  selected={kpiName}
                  placeholder={'Search one or more KPI Name'}
                  name="kpiNameOptions"
                  onChange={handleKpiFilter}
                  options={kpiNameOptions || []}
                  className={`multi-form-select wkSelect`}
                  classManage={true}
                />
              </div>
              {
                kpiResultOpen ?
                  <div className='col-sm-3'>
                    <label>KPI Result</label>
                    <Select
                      value={kpiResult}
                      placeholder={'Select KPI Result'}
                      name="kpiResult"
                      required={true}
                      // disabled={state.loading}
                      onChange={handleKpiResult}
                      options={[{ label: 'Pass', value: 1 }, { label: 'Fail', value: 0 }]}
                      className={`single-form-select wkSelect`}
                    />
                  </div> : ''
              }
              <div className='col-sm-3 mt-4'>
                <button className="btn btn-primary" disabled={!startDate && !endDate && !searchValue && !kpiResultOpen && !kpiName.length && !kpiResult && faFaIcon && formulationIcon && !formulationResult && !tagSearch.length} onClick={searchHandle}>Search</button>{' '}
                <button className="btn btn-primary" onClick={handleClear}>Clear</button>

              </div>

            </div>
          </div>

        </div>
        <div className="table-responsive productFormulationRows">
          {state.loading ? (
            <Loader loading={state.loading} />
          ) : (
            <>
              <table className="table withoutStrips">
                <thead>
                  <tr>
                    <th>
                      <div className='form-check d-flex align-items-center'>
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
                        {
                          formulationIcon ?
                            <i className="fa fa-angle-up cursor-pointer ms-2" onClick={handleFormulationName}></i>
                            :
                            <i className="fa fa-angle-down cursor-pointer ms-2" onClick={handleFormulationName}></i>
                        }
                      </div>
                    </th>
                    <th >Objective
                    </th>
                    <th >
                      Status
                    </th>
                    <th>
                      Created At{' '}
                      {
                        faFaIcon ?
                          <i className="fa fa-angle-up cursor-pointer" onClick={handleSort}></i>
                          :
                          <i className="fa fa-angle-down cursor-pointer" onClick={handleSort}></i>
                      }

                    </th>
                    <th className='text-end pe-4'>
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {filterProductFormulationList &&
                    filterProductFormulationList.length > 0 ? (
                    _.filter(filterProductFormulationList,
                      (grp: any) => !grp.isBaseformulation).map(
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
                                        onClick={() => handleDraft(grp.formulationId, userId, grp.createdBy, grp?.worksFlowStatus)}
                                      >
                                        <span className="productGroupOne">
                                          {grp?.formulationName}
                                        </span>
                                      </label>
                                    </div>
                                  </div>
                                </td>
                              </Tooltip>
                              {grp?.objective && grp?.objective?.length ? (<>
                                <Tooltip title={grp?.objective}>
                                  <td scope="col" onClick={() => handleDraft(grp.formulationId, userId, grp.createdBy, grp?.worksFlowStatus)}  >
                                    <span className="objective cursor-pointer">
                                      {grp?.objective}
                                    </span>
                                  </td>
                                </Tooltip>
                              </>) : (<>
                                <td >
                                  <div>
                                    -
                                  </div>
                                </td>
                              </>)}
                              <td onClick={() => handleDraft(grp.formulationId, userId, grp.createdBy, grp?.worksFlowStatus)}>
                                <button
                                  className={`${grp?.worksFlowStatus === 'Approved'
                                    || grp?.worksFlowStatus === 'documentation_complete' ||
                                    grp?.worksFlowStatus === 'trial_complete' ? 'approvedWorkFlow' :
                                    grp?.worksFlowStatus === 'Rejected' ? 'rejectWorkFlow' : 'workflowStatus'
                                    } 
                           `}
                                >
                                  {getWorkflowStatus(grp)}
                                </button>

                              </td>

                              <td className="tableWorkflow" onClick={() => handleDraft(grp.formulationId, userId, grp.createdBy, grp?.worksFlowStatus)} >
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
  options: number[] | string[];
  className?: string;
  selected: any;
  placeholder?: string;
  name: string;
  classManage?: boolean;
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