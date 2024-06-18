import { useEffect, useState } from 'react';
// import PlotGraph from '../Charts/ProjectReportScatterChart';
import { Tooltip } from '@mui/material';
import {
    GetProductFormulations,
    closeDialog,
    formulationWorkflowStatus,
    formulationWorkflowStatusInterface,
    getProductFormulationFilter,
    openDialog,
    pushAlertMessage,
    startAnimation,
    stopAnimation,
} from '../../slices';
import { useAppDispatch, useAppSelector } from '../../hooks';
import { FormulationInterface } from '../DialogComponents/AddFormulationStatus';
import { Formulation_Status } from '../DialogComponents';
import { addNotification } from '../../slices/notifications';
import { Camelize } from '../../helper';
import { useNavigate } from 'react-router-dom';
import moment from 'moment';
import React from 'react';
import { getSensoryEvaluationKPIByProductId } from '../../slices/productKpis';
import { MultipleSelect } from '../Select';

interface IObjectKeys {
    [key: string]: any;
}

interface ProductFormationInterface extends IObjectKeys {
    productFormuationGroupIds: number[];
}


export const ProjectReport = (props: {
    productId: number;
    searchProductFormulationList: Array<any>;
    productKpiData: Array<any>;
    productVersion: Array<any>;
}) => {
    const dispatch = useAppDispatch();
    const [activeFilter, setActiveFilter] = useState<boolean>(false);
    const [startDate, setStartDate] = useState('');
    const [endDate, setEndDate] = useState('');
    const [alertShow, setAlertShow] = useState<boolean>(true);
    const [searchValueFilter, setSearchValueFilter] = useState<any>({});
    const disableDatePickerAfterToday = new Date().toISOString().split('T')[0];
    const [filters, setFilters] = useState<getProductFormulationFilter>({});
    const [filterProductFormulationList, seFilterProductFormulationList] =
        useState<any>([]);
    const [showAll, toggleShowAll] = useState<boolean>(false);
    const [KPICreationDate, setKPICreationDate] = useState<Array<any>>([]);
    const [graphDetails, setGraphDetails] = useState<any>({});
    const [kpiNames, setKpiNames] =  useState<any>([]);
    const [sensoryKpis, setSensoryKpis] = useState<any>([]);
    const [selectedKpis, setSelectedKpis] = useState<any>([]);
    const [kpiOptions, setKpiOptions] = useState<any>([]);
    const sensoryKpiLisitng = useAppSelector((state) => state.productKpis.sensoryKPIData);



    //   -----------

    const navigate = useNavigate()
    const [state, setState] = useState<ProductFormationInterface>({
        productFormuationGroupIds: [],
        loading: false,
    });

    const userId = useAppSelector(
        (state) => state.auth?.userDetails?.id);

    const productTeamLeadId = useAppSelector(
        (state) => state.productTeamMembers.productTeamLeadId
    );

    const productTeamMemberList = useAppSelector(
        (state) => state.productTeamMembers.teamMemberData
    );

    const [comparisonFormulation, setComparison] = useState(false);
   
    const { productId, searchProductFormulationList, productKpiData, productVersion } = props;

    // const kpiNames = productKPIs.map((kpi: any) => kpi.name);
    
    useEffect(()=>{
        const AllsensoryKpis = sensoryKpiLisitng?.map((ele:any)=> ele?.sensory_evaluation_kpi)
        setSensoryKpis([...AllsensoryKpis]);
        
        getkpisNames(AllsensoryKpis)

    },[productKpiData, sensoryKpiLisitng])
    // const productKpiNames = productKpiData.map((kpi: any) => kpi.productKPIDetails.name);

    const productKpiNames = Array.from(new Set(
        filterProductFormulationList?.map((ele: any) => ele?.kpi_names)
        .flat() // Flatten the array if kpi_names is nested
        .filter((kpiName: any) => kpiName) // Remove falsy values
    ));
    
    
    
    // function getkpisNames (AllsensoryKpis:any){
    //     const AllkpiNames:any[] = [];
    //     if (AllsensoryKpis?.length){
    //         for(let kpi of productKpiData){
    //             if(!AllsensoryKpis?.includes(kpi?.productKPIDetails?.name) && productKpiNames?.includes(kpi?.productKPIDetails?.name)){
    //                 AllkpiNames.push({label : kpi?.productKPIDetails?.name, value: kpi?.productKPIDetails?.id})
    //             }
    //         }
    //     } else {
    //         for(let kpi of productKpiData){
    //             if (productKpiNames?.includes(kpi?.productKPIDetails?.name)) {
    //                 AllkpiNames.push({label : kpi?.productKPIDetails?.name, value: kpi?.productKPIDetails?.id})
    //             }
    //         }
    //     }
    //     if (AllkpiNames?.length){
    //         setKpiNames(AllkpiNames);
    //         setKpiOptions(AllkpiNames);
    //     }
    // }

    function getkpisNames(AllsensoryKpis: any) {
        const uniqueNamesSet = new Set<string>();
        const AllkpiNames: { label: string; value: number }[] = [];
    
        for (let kpi of productKpiData) {
            const kpiName = kpi?.productKPIDetails?.name;
            if (kpiName && productKpiNames?.includes(kpiName) && !AllsensoryKpis?.includes(kpiName) && !uniqueNamesSet.has(kpiName)) {
                AllkpiNames.push({ label: kpiName, value: kpi?.productKPIDetails?.id });
                uniqueNamesSet.add(kpiName);
            }
        }
        
        if (AllkpiNames.length) {
            setKpiNames(productKpiNames);
            setKpiOptions(productKpiNames);
        }
    }
    

    const findTeamLeadStatus = productTeamLeadId && userId ? productTeamLeadId === userId : false
    useEffect(()=>{
        async function GetData(){
            await dispatch(getSensoryEvaluationKPIByProductId(productId));
        }
        GetData()
    },[])

    useEffect(() => {
        if (searchProductFormulationList) {
            seFilterProductFormulationList(searchProductFormulationList);
        }
    }, [searchProductFormulationList]);

    useEffect(() => {
        async function setFilters() {
            if (filters && Object.keys(filters).length > 0) {
                await dispatch(startAnimation());
                await dispatch(GetProductFormulations(productId, filters))
                await dispatch(stopAnimation())
            }
        }
        setFilters()


    }, [filters])

    useEffect(() => {

        getKPICreationDate()


    }, [filterProductFormulationList])


    useEffect(() => {
        if (KPICreationDate?.length) {

            GetFormulationDateBasedKPIDetails()
        }

    }, [KPICreationDate, filterProductFormulationList])

    // useEffect(() => {
    //   if (searchProductFormulationList.length > 0) {
    //     let filteredList = [...searchProductFormulationList];
    // const tagsArray: any = [];
    // const kpiNamesArray: any = [];
    // searchProductFormulationList.forEach((item: any) => {

    //   if (item?.tags) {
    //     const trimTags = item.tags.map((obj: any) => obj?.replace(/^\s+/g, ''))
    //     tagsArray.push(...trimTags);
    //   }
    //   if (item?.kpi_names) {
    //     kpiNamesArray.push(...item?.kpi_names)
    //   }
    // });
    // const uniqueData = Array.from(new Set(kpiNamesArray));
    // if (uniqueData.length) {
    //   setKpiNameOptions(uniqueData)
    // }
    // if (tagsArray.length) {
    //   setTagSearchOption(tagsArray)
    // }
    //     seFilterProductFormulationList(filteredList);
    //   }
    // }, [searchProductFormulationList, tagSearch]);

    // Create a map to efficiently find kpiData by formulation name
    const formulationDataMap = new Map();
    searchProductFormulationList.forEach((formulation: any) => {
        const data = new Map();
        formulation.kpiData.forEach((kpi: any) => {
            data.set(kpi.name, kpi.user_product_kpi_lookup_result);
        });
        formulationDataMap.set(formulation.formulationName, data);
    });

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
                    dispatch(
                        pushAlertMessage({
                            type: 'error',
                            message: 'Start Date and End Date can not be same or less',
                        })
                    );
                    setEndDate('');
                }
            } else {
                setEndDate(value);
                setSearchValueFilter({
                    ...searchValueFilter,
                    start_date: startDate,
                    end_date: value,
                });
            }
        }
    };

    const searchHandle = () => {
        setFilters({ ...filters, ...searchValueFilter });
        // getKPICreationDate()
    };

    const handleClear = async () => {
        setKPICreationDate([])
        setStartDate('');
        setEndDate('');
        // setSearch('')
        // setKpiResultOpen(false)
        // setKpiName([])
        // setKpiResult(null)
        // setFaFaIcon(true)
        // setFormulationIcon(true)
        // setFormulationResult(null)
        // setWorkFlowStatus('')
        // setTagSearch([])
        if (filters && Object.keys(filters).length > 0) {
            await dispatch(startAnimation());
            await dispatch(GetProductFormulations(productId))
            setFilters({});
            setSearchValueFilter({});
            await dispatch(stopAnimation());
        }
    };

    // --------------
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


    const handleDraft = (user_id: number | undefined, productTeamLeadId: number, grp: FormulationInterface) => {

        const { formulationId, createdBy, worksFlowStatus } = grp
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
        if (findTeamLeadStatus) {
            if (userId !== createdBy && findTeamLeadStatus && worksFlowStatus === 'Rejected') {
                disableButton = true;
            }
        }
        if (disableButton || worksFlowStatus === 'trial_complete') {
            return;
        }
        const findTeamMemberIds = productTeamMemberList
            .filter((el, index, arr) =>
                arr.findIndex((t) => t.user_id === el.user_id) === index
            )
            .map((el) => el.user_id);
        dispatch(
            openDialog({
                config: Formulation_Status,
                options: {
                    findTeamLeadStatus,
                    user_id,
                    worksFlowStatus,
                    formulationCreatedBy: createdBy,
                    formulationData: grp,
                    submit: async (data: formulationWorkflowStatusInterface) => {
                        try {
                            await dispatch(startAnimation());
                            await dispatch(formulationWorkflowStatus(productId, formulationId, data, async (response: any) => {
                                const { status, data } = response
                                if (!!status) {
                                    dispatch(closeDialog());
                                    const workFlowStatus = data.workflow_status === 'documentation_complete' ? 'Documentation Completed' : data.workflow_status === 'trial_complete' ? 'Trial Completed' : data.workflow_status;
                                    const notificationMessage = `The Status of this Formulation <a href='productFormulationLog/${productId}/${formulationId}'> ${Camelize(data.formulationName)} </a> has been updated to ${workFlowStatus} under the <a href='/productDetail/${productId}'> ${Camelize(data.productName)}</a> Product.`;
                                    const notificationComment = data.comment || ""
                                    if (data.workflow_status === 'Rejected') {
                                        await dispatch(addNotification(notificationMessage,notificationComment, [createdBy]));
                                    } else if (data.workflow_status === 'Approved' || data.workflow_status === 'trial_complete') {
                                        await dispatch(addNotification(notificationMessage, notificationComment,  findTeamMemberIds));
                                    } else if (data.workflow_status === 'documentation_complete') {
                                        await dispatch(addNotification(notificationMessage, notificationComment, [productTeamLeadId]));
                                    } else if (data.workflow_status === 'Draft') {
                                        await dispatch(addNotification(notificationMessage, notificationComment, [productTeamLeadId]));
                                    }

                                    await dispatch(GetProductFormulations(productId));
                                    await dispatch(stopAnimation());
                                }
                                if (!status) {
                                    dispatch(closeDialog());
                                    await dispatch(stopAnimation());
                                }
                            }))
                        } catch (error) {
                            dispatch(stopAnimation());
                        }
                    }
                },
            })
        );
    }


    const handleCompare = () => {

        navigate(`/comparedFormulation`, { state: { productId: productId, formulation: state.productFormuationGroupIds } })
    }


    const DateFormat = (date: string) => {

        return moment(date).format("l");
    }



    const getKPICreationDate = () => {
        // setKPICreationDate([])
        const allSelectedKpiList = selectedKpis?.map((ele:any)=>ele?.value);
        let AllDatesFilterArray: any[] = []
        filterProductFormulationList &&
            filterProductFormulationList.length > 0 && (
                filterProductFormulationList.filter(
                    (formulation: any, index: number) => {
                        const date: any = formulation?.createAt ? DateFormat(formulation?.createAt) : ""
                        if (AllDatesFilterArray.includes(date)) {
                            null
                        } else {
                            if (formulation?.kpi_names == null || formulation?.kpi_names?.length == 1 && sensoryKpis?.includes(formulation?.kpi_names?.[0])){
                                return null
                            }

                            if (selectedKpis?.length){
                                let flag = false;
                                formulation?.kpi_names?.map((ele:any)=>{
                                    if(selectedKpis?.length && allSelectedKpiList?.includes(ele) && !flag){
                                        flag = true
                                    }
                                })
                                if (flag){
                                     AllDatesFilterArray.push(date)
                                }

                            } else {
                                AllDatesFilterArray.push(date)
                            }
                            
                        }
                    }
                )
            )

        setKPICreationDate([...AllDatesFilterArray])

    }



    const GetFormulationDateBasedKPIDetails = () => {
        let graphData: any = {};

        KPICreationDate?.map((ele: string | any) => {

            filterProductFormulationList?.filter((formulation: any) => {

                if (DateFormat(formulation?.createAt) == ele) {
                    if (Object.hasOwn(graphData, ele)) {
                        graphData[ele] = [...graphData?.[ele], formulation]

                    } else {
                        graphData[ele] = [formulation]
                    }
                }
            })
        })

        setGraphDetails(graphData);

    }

    const HandleSelector = (kpi:any)=>{
        setSelectedKpis(kpi?.target?.value)
    }

    const handleSelectorSubmit = ()=>{
        if (selectedKpis.length){
            const selectedKpiNames = selectedKpis?.map((kpi:any)=>kpi?.value);
            const kpis = kpiOptions?.filter((ele:any)=>{
                if (selectedKpiNames?.includes(ele)){
                    return ele;
                }
            })   
            setKpiNames(kpis);
        } else {
            setKpiNames(kpiOptions)
        }
        
    }



    return (
        <>
            <h4 className="mt-0">Project Report</h4>
            <div className="addTables">
                <div className="form-outer">
                    <button
                        className="filter-icon"
                        onClick={() => {
                            setActiveFilter(!activeFilter);
                        }}
                    >
                        <i className="fa-solid fa-filter"></i> Filter
                    </button>
                    <div
                        className={`date-picker-tags pb-5 filterDropdown ${activeFilter ? 'active' : ''
                            }`}
                    >
                        <div className="row mb-4">
                            <div className="col-sm-3">
                                <label>From</label>
                                <input
                                    type="date"
                                    name="startDate"
                                    max={disableDatePickerAfterToday}
                                    value={startDate}
                                    className='project-report-input'
                                    onChange={handleDateChangeValue}
                                ></input>
                            </div>
                            <div className="col-sm-3">
                                <label>To</label>
                                <input
                                    type="date"
                                    name="endDate"
                                    value={endDate}
                                    className='project-report-input'
                                    max={disableDatePickerAfterToday}
                                    onChange={handleDateChangeValue}
                                ></input>
                            </div>
                            <div className="col-sm-3">
                            <label>Kpis</label>
                            <MultipleSelect
                            disabled={state.loading}
                            placeholder={'Select KPIs'}
                            name={'kpis'}
                            className={'multi-select-tag'}
                            customClass='kpi-select'
                            onChange={HandleSelector}
                           selected={selectedKpis}
                            options={kpiOptions}
                            />
                            </div>
                            

                            {/* <div className='col-sm-3'>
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
              </div> */}

                            {/* <div className="col-sm-3 mt-4">
                                <button
                                    className="btn btn-primary"
                                    disabled={
                                        !startDate && !endDate
                                        // &&
                                        // !searchValue &&
                                        // !kpiResultOpen &&
                                        // !kpiName.length &&
                                        // !kpiResult &&
                                        // faFaIcon &&
                                        // formulationIcon &&
                                        // !formulationResult &&
                                        // !tagSearch.length &&
                                        // !workflowStatus
                                    }
                                    onClick={searchHandle}
                                >
                                    Search
                                </button>{' '}
                                <button className="btn btn-primary" onClick={handleClear}>
                                    Clear
                                </button>
                            </div> */}
                        </div>

                        <div className='filter-kpis-container'>
                            <button
                                className="btn btn-primary"
                                onClick={()=>{
                                    if (startDate && endDate){
                                        searchHandle()
                                    }
                                    handleSelectorSubmit()
                                    getKPICreationDate()
                                }}
                            >

                                Submit
                            </button>
                            <button
                                className="btn btn-primary"
                                onClick={()=>{
                                    handleClear()
                                    setSelectedKpis([])
                                    getkpisNames(sensoryKpis)
                                    getKPICreationDate()
                                }}
                            >
                                Clear
                            </button>
                        </div>
                    </div>
                </div>
                <div className="compare-formulation" style={{ marginBottom: "30px", marginTop: "10px" }}>
                    {
                        state.productFormuationGroupIds?.length > 1 ?
                            <button className={`btn p-0 ${comparisonFormulation ? 'active' : 'inactive'}`} type='button' onClick={() => handleCompare()}
                            >compare formulations
                            </button>
                            :
                            <button className={`btn p-0 inactive comparebutton`} type='button'
                                disabled={state.productFormuationGroupIds?.length == 1}>compare formulations
                            </button>
                    }
                </div>
                <div className='grapgh-table'>
                    <table className="table withoutStrips_new charttable">
                        <tbody>
                            {filterProductFormulationList &&
                                filterProductFormulationList.length > 0 ? (
                                filterProductFormulationList.map(
                                    (formulation: any, index: number) => {
                                        if (!showAll && index > 9) {
                                            return null;
                                        }
                                        return (
                                            <tr key={formulation.formulationName}>
                                                <Tooltip title={formulation?.formulationName}>
                                                    {/* <td className="vr-border">{formulation.formulationName}</td> */}
                                                    <td className="vr-border" style={{ width: "224px" }}>
                                                        <div className="form-check">
                                                            <div className="d-flex align-items-center">
                                                                <input
                                                                    className="form-check-input cursor-pointer"
                                                                    type="checkbox"
                                                                    id="productReplacement"
                                                                    onChange={() =>
                                                                        handleProduct(formulation?.formulationId)
                                                                    }
                                                                    checked={state.productFormuationGroupIds.includes(
                                                                        formulation?.formulationId
                                                                    )}
                                                                />
                                                                <label
                                                                    className="form-check-label"
                                                                    htmlFor="productReplacements"
                                                                    onClick={() => handleDraft(userId, productTeamLeadId, formulation)}
                                                                >
                                                                    <span className="productGroupOne">
                                                                        {/* {grp?.formulationName} */}
                                                                        {formulation.formulationName}
                                                                    </span>
                                                                </label>
                                                            </div>
                                                        </div>
                                                    </td>
                                                </Tooltip>
                                                {kpiNames.map((kpiName: any) => {
                                                    const value = formulationDataMap
                                                        .get(formulation.formulationName)
                                                        ?.get(kpiName);
                                                        

                                                    let style: any = {};
                                                    let asterisk = '';
                                                    if (value === 0) {
                                                        style = {
                                                            fontSize: '22px',
                                                            height: '28px',
                                                            borderRadius: '8px',
                                                            color: '#ff0000', // Red color
                                                            fontWeight: 'bold',
                                                            letterSpacing: '0',
                                                            lineHeight: '28px',
                                                            textAlign: 'center',
                                                            padding: '0 10px',
                                                            maxWidth: '100%',
                                                            border: 'none',
                                                            whiteSpace: 'nowrap',
                                                        };
                                                        asterisk = '*';
                                                    } else if (value === 1) {
                                                        style = {
                                                            fontSize: '22px',
                                                            height: '28px',
                                                            borderRadius: '8px',
                                                            color: '#008000', // Green color
                                                            fontWeight: 'bold',
                                                            letterSpacing: '0',
                                                            lineHeight: '28px',
                                                            textAlign: 'center',
                                                            padding: '0 10px',
                                                            maxWidth: '100%',
                                                            border: 'none',
                                                            whiteSpace: 'nowrap',
                                                        };
                                                        asterisk = '*';
                                                     } else if (value === null) {
                                                        style = {
                                                            fontSize: '22px',
                                                            height: '28px',
                                                            borderRadius: '8px',
                                                            color: '#808080', // Grey color
                                                            fontWeight: 'bold',
                                                            letterSpacing: '0',
                                                            lineHeight: '28px',
                                                            textAlign: 'center',
                                                            padding: '0 10px',
                                                            maxWidth: '100%',
                                                            border: 'none',
                                                            whiteSpace: 'nowrap',
                                                        };
                                                        asterisk = '*';
                                                    }

                                                    return (
                                                        <td key={kpiName} style={style}>
                                                            <p className='mb-0 pt-2'>{asterisk}</p>
                                                        </td>
                                                    );
                                                })}
                                            </tr>
                                        );
                                    }
                                )
                            ) : (
                                <tr>
                                    <td colSpan={kpiNames.length + 1}>No Record Present</td>
                                </tr>
                            )}
                            {/* sssssssssssssssssssssssssssssssssssss
              {searchProductFormulationList.map(
                (formulation: any, index: number) => (
                  <tr key={formulation.formulationName}>
                    <Tooltip title={formulation?.formulationName}>
                      <td>{formulation.formulationName}</td>
                    </Tooltip>
                    {kpiNames.map((kpiName: any) => {
                      const value = formulationDataMap
                        .get(formulation.formulationName)
                        ?.get(kpiName);

                      let style: any = {};
                      let asterisk = '';
                      if (value === 0) {
                        style = {
                          fontSize: '18px',
                          height: '28px',
                          borderRadius: '8px',

                          color: '#ff0000', // Red color
                          fontWeight: 'bold',
                          letterSpacing: '0',
                          lineHeight: '28px',
                          textAlign: 'center',
                          padding: '0 10px',
                          maxWidth: '100%',
                          whiteSpace: 'nowrap',
                        };
                        asterisk = '*';
                      } else if (value === 1) {
                        style = {
                          fontSize: '18px',
                          height: '28px',
                          borderRadius: '8px',
                          color: '#008000', // Green color
                          fontWeight: 'bold',
                          letterSpacing: '0',
                          lineHeight: '28px',

                          textAlign: 'center',
                          padding: '0 10px',
                          maxWidth: '100%',
                          whiteSpace: 'nowrap',
                        };
                        asterisk = '*';
                      }

                      return (
                        <td key={kpiName} style={style}>
                          {asterisk}
                        </td>
                      );
                    })}
                  </tr>
                )
              )}
              {searchProductFormulationList.length === 0 && (
                <tr>
                  <td colSpan={productKPIs.length + 5} className="text-center">
                    No Record Present
                  </td>
                </tr>
              )} */}
                        </tbody>
                        <tfoot>
                            <tr>
                                <th className='chart-check'>
                                    <div className="form-check d-flex align-items-center">
                                        {""}
                                    </div>
                                </th>                                
                                {kpiNames.map((kpi: any, i: number) => {   
                                    const matchingProductKPIs = productKpiData.filter((kpiData: any) => kpiData.productKPIDetails.name === kpi);
                                    let flavorNames = "";

                                    if (matchingProductKPIs.length > 0) {
                                        matchingProductKPIs.forEach((productKPI: any, index: number) => {
                                            const flavorId = productKPI?.productKPIVersion?.lookup_product_flavor_id;
                                            const flavor = productVersion.find((item: any) => item.flavor_id === flavorId);
                                            const currentFlavorName = flavor ? flavor.flavor_name : "";

                                            if (index > 0) {
                                                flavorNames += ", ";
                                            }

                                            flavorNames += currentFlavorName;
                                        });
                                    }

                                    return (
                                        <th className='hr-border text-center' key={i}>
                                            {kpi}<br /> 
                                            <span style={{ fontSize: 'smaller', color: 'gray' }}>
                                                {flavorNames && `(${flavorNames})`}
                                            </span>
                                        </th>
                                    );
                                })}
                            </tr>
                        </tfoot>
                    </table>
                </div>


                {/* Creation Date Based Graph plot */}

                <div className='grapgh-table mt-5'>
                    <table className="table withoutStrips_new charttable">
                        <tbody>
                            {productKpiData && productKpiData.length > 0 ? (
                                
                                kpiNames.map((kpi: any, index: number) => {

                                    // let graphData: any = {};



                                    return (
                                        <tr key={kpi}>
                                            {kpiNames?.includes(kpi) ? (

                                                <Tooltip title={kpi}>
                                                
                                                <td className="vr-border" style={{
                                                    width: "224px"
                                                }}>
                                                    <div className="form-check">
                                                        <div className="d-flex align-items-center">

                                                            <label
                                                                className="form-check-label"
                                                                htmlFor="productReplacements"
                                                                >
                                                                <span className="productGroupOne">
                                                                    {kpi}
                                                                </span>
                                                            </label>
                                                        </div>
                                                    </div>

                                                </td>
                                            </Tooltip>
                                            ): null
                                            }

{
                                                Object.keys(graphDetails).map((ele: any) => {
                                                    
                                                    let style: any = {

                                                        fontSize: '22px',
                                                        height: '28px',
                                                        borderRadius: '8px',
                                                        fontWeight: 'bold',
                                                        letterSpacing: '0',
                                                        lineHeight: '28px',
                                                        textAlign: 'center',
                                                        padding: '0 10px',
                                                        maxWidth: '100%',
                                                        whiteSpace: 'nowrap',
                                                        border: '#D3D3D3 1px solid',
                                                        borderBottom: "0px"
                                                    };
                                                    let asterisk = '*';
                                                    return (
                                                        <>
                                                            <td key={index} style={style}>
                                                                <div style={{ justifyContent: "center", alignItems: "center", gap: "10px", display: "flex", flexDirection: "row" }}>
                                                                    {

                                                                        graphDetails[ele]?.map((formulation: any) => {
                                                                            return (
                                                                                formulation?.kpi_names?.includes(kpi) ? (
                                                                                    <Tooltip title={formulation?.formulationName}>
                                                                                        <p className='mb-0 pt-2'>{asterisk}</p>

                                                                                    </Tooltip>

                                                                                ) : null

                                                                            )
                                                                        })
                                                                    }
                                                                </div>
                                                            </td>
                                                        </>
                                                    );

                                                })

                                            }

                                        </tr>
                                    );
                                }
                                )
                            ) : (
                                null
                            )}

                        </tbody>
                        <tfoot>
                            <tr>
                                <th className='chart-check'>
                                    <div className="form-check d-flex align-items-center">
                                        {""}
                                    </div>
                                </th>
                                {KPICreationDate &&
                                    KPICreationDate.length > 0 ? (
                                    KPICreationDate.map(
                                        (date: any, index: number) => {
                                            return (
                                                <th className='hr-border text-center' key={index}>{date}</th>
                                            )
                                        }
                                    )
                                ) : <tr>
                                    <td colSpan={kpiNames.length + 1}>No Record Present</td>
                                </tr>}
                            </tr>
                        </tfoot>
                    </table>
                </div>



            </div>
        </>
    );
};
