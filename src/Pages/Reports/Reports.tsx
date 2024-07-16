import { Link, useLocation, useNavigate } from 'react-router-dom';
import Select from 'react-select';
import DatePicker from 'react-datepicker';
import "react-datepicker/dist/react-datepicker.css";
import { subDays, format, getTime } from 'date-fns';
import * as FileSaver from 'file-saver';
import XLSX from 'sheetjs-style';
import _ from 'lodash';
import * as Images from '../../assets/images';
import { useAppDispatch, useAppSelector } from '../../hooks';
import { useEffect, useState } from 'react';
import { DEFAULT_DATE_TIME_FORMAT, DEFAULT_REPORT_DATE_FORMAT } from '../../utils/constant';
import { CommonReportSingleRowDataType, ReportAllRowData, ReportSingleRowData, ReportTypeFilter, ReportsListData, getReportList, getReportListData, resetReportStateFn, runReport, startAnimation, stopAnimation, getProductCategories } from '../../slices';
import { DecodeEntities, GetCategoryOption } from '../../helper';
import { Tooltip } from '@mui/material';
import { LocationState } from '../Product';

interface ReportsFilters{
  productName:string,
  productCategoryId:number
}

const getJson = (reportFuncRow: Record<string, CommonReportSingleRowDataType> | undefined = {}) =>
  Object.keys(reportFuncRow).reduce(
    (acc, rowCellKey) => ({
      ...acc,
      [_.startCase(rowCellKey)]:
        reportFuncRow[rowCellKey].label || reportFuncRow[rowCellKey].value,
    }),
    {}
  );
export const FORMULATION_REPORT = 'formulationReport';
export const FORMULATION_RESULT = "formulationResult"

const Reports = () => {
  const dispatch = useAppDispatch();
  const [reportTypeFilters, setReportTypeFilters] = useState<ReportTypeFilter>({
    reportType: '',
    startDate: null,
    endDate: null
  });
  const [reportFilters, setReportFilters] = useState<ReportsFilters>({
    productName: '',
    productCategoryId: 0,
  });
  const navigate = useNavigate();
  const location = useLocation();
  const getFormulationURL = location.state as LocationState;

  const [active, setActive] = useState(false);

  const { reportsList, reportTypeListData } = useAppSelector(
    (state) => state.reports
  );


  useEffect(() => {
    async function GetData() {
      await dispatch(getProductCategories());
      // Update the document title using the browser API
      await dispatch(startAnimation());
      await dispatch(getReportListData());
      await dispatch(stopAnimation());
    }
    GetData()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    async function GetRunReportData() {
      await dispatch(startAnimation());
      if (getFormulationURL) {
        const reportTypeFilters = getFormulationURL.reportTypeFilters as ReportTypeFilter;
        setReportTypeFilters(reportTypeFilters)
        const update ={
          "productName": "",
          "productCategoryId": 0
      }
        await dispatch(runReport(reportTypeFilters,update));
      }
      await dispatch(stopAnimation());
    }
    if (getFormulationURL && getFormulationURL.redirect.includes('productFormulationLog')) {
      GetRunReportData();
    }
  }, [getFormulationURL])

  const productCategories = useAppSelector(
    (state) => state.productCategories.data
  );

  const productCategoryOptions = GetCategoryOption(productCategories);

  const handleProductNameChange = (e: any) => {
    const { name, value } = e.target;

    setReportFilters({
      ...reportFilters,
      [name]: value
    });

  };

  const handleProductCategoryChange = (selectedOption: ReportsListData | null) => {
    if (selectedOption) {
      setReportFilters({
        ...reportFilters,
        ['productCategoryId']: Number(selectedOption.value),
      });
    }
  };

  const handleSelect = (selectedOption: ReportsListData | null) => {
    if (selectedOption) {
      dispatch(resetReportStateFn());
      setReportTypeFilters({
        ...reportTypeFilters,
        ['reportType']: selectedOption.value.toString(),
        ['startDate']:
          selectedOption.value.toString() != '0'
            ? getTime(subDays(new Date(), 6))
            : null,
        ['endDate']:
          selectedOption.value.toString() != '0' ? getTime(new Date()) : null
      });
      const update ={
        "productName": "",
        "productCategoryId": 0
    }
      setActive(false)
      setReportFilters(update)
    }
  };
  const handleDateChange = (dates: any) => {
    if (dates) {
      const [updatedStart, updatedEnd] = dates || [null, null];  
      setReportTypeFilters({
        ...reportTypeFilters,
        ['startDate']: updatedStart ? getTime(updatedStart) : updatedStart,
        ['endDate']: updatedEnd ? getTime(updatedEnd) : updatedEnd,
      });
      if(!updatedStart && !updatedEnd)
      {
        const update ={
          "productName": "",
          "productCategoryId": 0
      }
        setActive(false)
        setReportFilters(update)
      }
    }

  };
  const handleRunReport = () => {
    if (
      reportTypeFilters.reportType &&
      reportTypeFilters.startDate &&
      reportTypeFilters.endDate
    ) {
      (async () => {
        await dispatch(startAnimation());
        const update = (reportFilters.productName || reportFilters.productCategoryId) ? reportFilters :{
          "productName": "",
          "productCategoryId": 0
      }
        await dispatch(runReport(reportTypeFilters,update));
        await dispatch(stopAnimation());
      })();
    }
  };

  const exportToExcel = async () => {
    const fileType =
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet;charset=UTF-8';
    const fileExtension = '.xlsx';
    const jsonArray: any[] = [];
    reportTypeListData.rowList.map((rowObj: any) => {
      jsonArray.push(getJson(rowObj?.data));
    });
    const ws = XLSX.utils.json_to_sheet(jsonArray);
    const wb = { Sheets: { data: ws }, SheetNames: ['data'] };
    const excelBuffer = XLSX.write(wb, { bookType: 'xlsx', type: 'array' });
    const data = new Blob([excelBuffer], { type: fileType });
    FileSaver.saveAs(data, reportTypeListData.reportSlug + fileExtension);
  };

  const handleNavigation = (productId: number, formulationId: number) => {
    navigate(`/productFormulationLog/${productId}/${formulationId}`, { state: { redirect: 'report', reportTypeFilters } })
  }

  const handleSearchReport = () => {
    (async () => {
      await dispatch(startAnimation());
      await dispatch(runReport(reportTypeFilters,reportFilters));
      await dispatch(stopAnimation());
    })();
  }
  const hadleClearReport = async() => {
    setReportFilters({
      ...reportTypeFilters,
      ['productCategoryId']: 0,
      ['productName']: ''
    });
    const update ={
      "productName": "",
      "productCategoryId": 0
  }
  setActive(false)
  setReportFilters(update)
    await dispatch(startAnimation());
    await dispatch(runReport(reportTypeFilters,update));
    await dispatch(stopAnimation());
  
  }
  const handleFitlerButton=()=>{
    setActive(!active)
    const update ={
      "productName": "",
      "productCategoryId": 0
  }
    setReportFilters(update)
   }

  return (
    <>
      <section className="main-section">
        <div className="container-fluid">
          <div className="inner-section">
            <h2>Reports</h2>

            <form id={'login-form'} role="form">
              <div className="row">
                <div className="col-md-12">
                  <div className="row">
                    <div className="col-sm-12 col-md-4 col-lg-3">
                      <div className="form-outline mb-4 formInput">
                        <label className="form-label" htmlFor="form2Example1">
                          Report Type
                        </label>

                        <Select
                          className={`single-form-select`}
                          name="reportType"
                          onChange={handleSelect}
                          options={reportsList}
                          value={reportsList.find(
                            (obj) => obj.value === reportTypeFilters.reportType
                          )}
                        />
                      </div>
                    </div>

                    <div className="col-sm-12 col-md-4 col-lg-3">
                      <div className="form-outline formInput report-datepicker">
                        <label className="form-label" htmlFor="dateRange">Date Range</label>
                        <DatePicker
                          maxDate={new Date()}
                          startDate={reportTypeFilters.startDate}
                          endDate={reportTypeFilters.endDate}
                          onChange={(dates: any) => handleDateChange(dates)}
                          onCalendarClose={() => handleDateChange(null)}
                          onChangeRaw={(e: any) => e.preventDefault()}
                          placeholderText="Select date range"
                          selectsRange
                          isClearable={true}
                          dateFormat={DEFAULT_REPORT_DATE_FORMAT}
                        />
                      </div>
                    </div>
                    <div className="col-sm-12 col-md-4 col-lg-3 mt-lg-0 mt-4 d-flex justify-content-start align-items-center">
                      <button
                        className="btn-primary"
                        type={'button'}
                        disabled={!(reportTypeFilters.reportType &&
                          reportTypeFilters.startDate &&
                          reportTypeFilters.endDate) || reportTypeFilters.reportType =="0"}
                        onClick={handleRunReport}
                      >
                        Run Report
                        {/* <LoaderButtonIcon loading={state.loading} /> */}
                      </button>

                    </div>
                  </div>
                </div>
              </div>
            </form>
            <div>
                <div className={`date-picker-tags report-filter-dropdown d-inline-block filterDropdown cursor-pointer ${active ? 'active' : ''}`} >
                <div className={`row`}>
                  {[FORMULATION_REPORT, FORMULATION_RESULT].includes(reportTypeFilters.reportType) ? 
                  <div className='col-sm-12 col-md-4'>
                    <label>
                      Product Name
                    </label>
                    <input
                      type="text"
                      placeholder="Enter Product Name"
                      className={`form-control`}
                      name="productName"
                      required={true}
                      maxLength={50}
                      onChange={handleProductNameChange}
                      value={reportFilters.productName}
                    />
                  </div> : ''}
                  {
                    reportTypeFilters.reportType == FORMULATION_RESULT ?
                      <div className='col-sm-12 col-md-4'>
                        <label>Product Category</label>
                        <Select
                          placeholder={'Select product category'}
                          name="productCategoryId"
                          options={productCategoryOptions}
                          onChange={handleProductCategoryChange}
                          value={
                            reportFilters.productCategoryId
                              ? productCategoryOptions.find((obj) => obj.value == reportFilters.productCategoryId)
                              : null
                          }
                          className={`single-form-select wkSelect`}
                        />
                      </div> : ''
                  }
                  <div className='col-sm-4 col-md-4'>
                    <div className='d-none'>
                      <button className="btn btn-primary" onClick={handleSearchReport} disabled={!reportFilters.productName && !reportFilters.productCategoryId || !(reportTypeFilters.endDate && reportTypeFilters.startDate)}>Search</button>{' '}
                    </div>
                    {reportFilters.productName || reportFilters.productCategoryId ? <div>
                      <button className="btn btn-primary" onClick={hadleClearReport} disabled={!reportFilters.productName && !reportFilters.productCategoryId}>Clear</button>
                    </div> : ''}
                  </div>
                </div>
              </div>
            </div>
            {reportTypeListData && reportTypeListData.reportSlug &&
              (
                <div className="subHeading d-flex justify-content-between align-items-center">
                  <h2>
                    {_.startCase(reportTypeListData.reportSlug)} ({' '}
                    {reportTypeListData.startDate &&
                      format(+reportTypeListData.startDate, DEFAULT_REPORT_DATE_FORMAT)}{' '}
                    -{' '}
                    {reportTypeListData.endDate &&
                      format(+reportTypeListData.endDate, DEFAULT_REPORT_DATE_FORMAT)}
                    )
                  </h2>
                  <div className=''>
                    {reportTypeListData && reportTypeListData.rowList &&
                        reportTypeListData.rowList.length > 0 &&
                        (
                            <Link
                              className="reportDownloadIcon m-0"
                              to="#"
                              onClick={() => exportToExcel()}
                            >
                              <span>
                                <img src={Images.DownloadIcon} width={'30px'} height={'30px'} className="imgFirst img-fluid" alt="" />
                                <img src={Images.DownloadIconHover} width={'30px'} height={'30px'} className="imghover img-fluid" alt="" />
                              </span>
                              Download Report
                            </Link>
                        )}
                  </div>
                </div>
              )}
            {reportTypeListData && reportTypeListData.reportSlug === FORMULATION_REPORT &&
              (
                <div className="table-responsive">
                  <table className="table withoutStrips">
                    <thead>
                      <tr>
                        <th>
                          Product Id
                        </th>
                        <th>Product Name
                        </th>
                        <th>Product Created By
                        </th>
                        <th>Product Created On
                        </th>
                        {/* <th>Product Category
                        </th> 
                        <th>Formulation Created By
                        </th>*/}
                        <th>Number of Formulation</th>
                        <th>MVP Achieved </th>
                        <th>Primary KPIs Acheived</th>
                        <th>Secondary KPIs Acheived</th>
                        <th>Last Updated Date
                        </th>
                      </tr>
                    </thead>
                    <tbody>
                      {reportTypeListData &&
                        reportTypeListData.rowList && reportTypeListData.rowList.length > 0 ? (
                        _.map(
                          reportTypeListData.rowList,
                          (reportTypeData: ReportAllRowData, index: number) => {
                            const data: ReportSingleRowData | any = reportTypeData && reportTypeData.data;
                            const LastUpdatedTime = data.lastUpdatedOn?.label && new Date(data.lastUpdatedOn?.label).getTime();
                            const ProductCreatedOnTime = data.productCreatedOn?.label && new Date(data.productCreatedOn?.label).getTime();
                            const ApprovedWorkFlowStatus = data.Approved && data.Approved.label ? `Approved: ${data.Approved.label}` : '';
                            const RejectedWorkFlowStatus = data.Rejected && data.Rejected.label ? `Rejected: ${data.Rejected.label}` : '';
                            const DraftWorkFlowStatus = data.Draft && data.Draft.label ? `Draft: ${data.Draft.label}` : '';
                            const TrialWorkFlowStatus = data.Trial_Complete && data.Trial_Complete.label ? `Trial Complete: ${data.Trial_Complete.label}` : '';
                            const DocumentationWorkFlowStatus = data.Documentation_Complete && data.Documentation_Complete.label ? `Documentation Complete: ${data.Documentation_Complete.label}` : '';
                            const statusArray = [ApprovedWorkFlowStatus, RejectedWorkFlowStatus, DraftWorkFlowStatus, TrialWorkFlowStatus, DocumentationWorkFlowStatus];
                            const filteredStatusArray = statusArray.filter(status => status.length > 0);
                            const workflowStatusTooltip = filteredStatusArray.join(', ');
                            const mvpNamesTooltip = data.mvpFormulationsName.join(', ');                            
                            return (
                              <tr key={index}>
                                <td>
                                  {data.productId?.label || '-'}
                                </td>
                                <Tooltip title={data.productName && data.productName?.label}>
                                  <td>
                                    <span className="productGroupOne">
                                      {data.productName && data.productName?.label ? DecodeEntities(data.productName.label) : '-'}
                                    </span>
                                  </td>
                                </Tooltip>
                                <td>
                                  {data.productCreatedBy?.label || '-'}
                                </td>
                                <td>
                                  {format(ProductCreatedOnTime, DEFAULT_DATE_TIME_FORMAT) || '-'}
                                </td>
                                {/* <td>
                                  {data.productCategory?.label || '-'}
                                </td> 
                                <td>
                                  {data.formulationCreatedBy?.label || '-'}
                                </td>*/}
                                
                                <Tooltip title={workflowStatusTooltip || ''}>
                                <td>
                                  {data.numberOfFormulation?.label || '-'}
                                </td>
                                </Tooltip>
                                <Tooltip title={mvpNamesTooltip || ''}>
                                <td>
                                  {data.mvpCount?.label || '-'}
                                </td>
                                </Tooltip>
                                <td>{data.PrimaryKpiAcheived?.label || '-'}</td>
                                <td>{data.SecondaryKpiAcheived?.label || '-'}</td>                                
                                <td>
                                  {format(LastUpdatedTime, DEFAULT_DATE_TIME_FORMAT) || '-'}
                                </td>
                              </tr>
                            );
                          }
                        )
                      ) : (
                        <tr>
                          <td colSpan={8}>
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
                </div>
              )}

            {reportTypeListData && reportTypeListData.reportSlug === FORMULATION_RESULT &&
              (
                <div className="table-responsive">
                  <table className="table withoutStrips">
                    <thead>
                      <tr>
                        <th style={{ minWidth: "80px" }}>
                          Product Id
                        </th>
                        <th style={{ minWidth: "120px" }}>Product Name
                        </th>
                        <th style={{ minWidth: "150px" }}>Product Created By
                        </th>
                        <th style={{ minWidth: "150px" }}>Product Created On
                        </th>
                        <th style={{ minWidth: "150px" }}>Product Category
                        </th>
                        <th style={{ minWidth: "150px" }}>Formulation By
                        </th>
                        <th style={{ minWidth: "150px" }}>Formulation Name
                        </th>
                        <th style={{ minWidth: "150px" }} >Objective
                        </th>
                        <th style={{ minWidth: "150px" }} >Inference
                        </th>
                        <th style={{ minWidth: "150px" }} >Status
                        </th>
                        <th style={{ minWidth: "170px" }}>Formulation Created On
                        </th>
                        <th style={{ minWidth: "150px" }}>KPIs
                        </th>
                        <th style={{ minWidth: "150px" }}>Pass/Fail(FormulationResult)
                        </th>
                      </tr>
                    </thead>
                    <tbody>
                      {reportTypeListData &&
                        reportTypeListData.rowList && reportTypeListData.rowList.length > 0 ? (
                        _.map(
                          reportTypeListData.rowList,
                          (reportTypeData: ReportAllRowData, index: number) => {
                            const data: ReportSingleRowData | any = reportTypeData && reportTypeData.data;
                            const formulationCreated = data.formulationCreatedOn.lable && new Date(data.formulationCreatedOn.lable).getTime();
                            const ProductCreatedOnTime = data.productCreatedOn?.label && new Date(data.productCreatedOn?.label).getTime();
                            return (
                              <tr key={index}>
                                <td>
                                  <Link to={`/productDetail/${data.productId?.value}`} className="" >
                                    {data.productId?.label || '-'}
                                  </Link>
                                </td>
                                <Tooltip title={data.productName && data.productName?.label}>
                                  <td>
                                    <Link to={`/productDetail/${data.productId?.value}`} className="" >
                                      <span className="productGroupOne">
                                        {data.productName && data.productName?.label ? DecodeEntities(data.productName.label) : '-'}
                                      </span>
                                    </Link>
                                  </td>
                                </Tooltip>
                                <td>
                                  {data.productCreatedBy?.label || '-'}
                                </td>
                                <td>
                                  {format(ProductCreatedOnTime, DEFAULT_DATE_TIME_FORMAT) || '-'}
                                </td>
                                <td>
                                  <Tooltip title={data.productCategory?.label && data.productCategory?.label}>
                                    <span className="productGroupOne">
                                      {data.productCategory?.label || '-'}
                                    </span>
                                  </Tooltip>
                                </td>
                                <td>
                                  {data.formulationCreatedBy?.label || '-'}
                                </td>
                                <Tooltip title={data.formulationName && data.formulationName?.label}>
                                  <td>
                                    {/* <Link to={`/productFormulationLog/${data.productId?.value}/${data.formulationName?.value}`} className="" >
                                    <span className="productGroupOne">
                                      {data.formulationName?.label || '-'}
                                    </span>
                                    </Link>  */}
                                    <div className='tb-link' onClick={() => handleNavigation(data.productId?.value, data.formulationName?.value)}>
                                      <span className="productGroupOne">
                                        {data.formulationName?.label || '-'}
                                      </span>
                                    </div>
                                  </td>
                                </Tooltip>

                                <td>
                                  <Tooltip title={data.objective?.label && data.objective?.label}>
                                    <span className="productGroupOne">
                                      {data.objective?.label || '-'}
                                    </span>
                                  </Tooltip>
                                </td>
                                <td>
                                  <Tooltip title={data.inference?.label && data.inference?.label}>
                                    <span className="productGroupOne">
                                      {data.inference?.label || '-'}
                                    </span>
                                  </Tooltip>
                                </td>
                                <td>
                                  <Tooltip title={data.workflowStatus?.label && data.workflowStatus?.label}>
                                    <span className="productGroupOne">
                                      {data.workflowStatus?.label || '-'}
                                    </span>
                                  </Tooltip>
                                </td>

                                <td>   {format(formulationCreated, DEFAULT_DATE_TIME_FORMAT) || '-'}</td>
                                <td>{data?.kpiData?.label}</td>
                                <td><span className={`${data?.formulationResult?.label === "PASS" ? "workflowStatus " : data?.formulationResult?.label === "FAIL" ? "rejectWorkFlow " : ""}`}>
                                  {data?.formulationResult?.label}
                                  </span>
                                  </td>
                              </tr>
                            );
                          }
                        )
                      ) : (
                        <tr>
                          <td colSpan={8}>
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
                </div>
              )}
          </div>
        </div>
      </section>
    </>
  );
};

export default Reports;
