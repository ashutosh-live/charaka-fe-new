import { ReportFilters, ReportTypeFilter } from '../slices';
import { API } from './api';
import { ReturnData, ReturnError } from './index';

const generateQueryParams = (params:ReportFilters) => {
  const queryParams = [];

  if (params.productName) {
    queryParams.push(`productName=${params.productName}`);
  }
 if (params.productCategoryId) {
    queryParams.push(`productCategoryId=${params.productCategoryId}`);
  }
  
  return queryParams.join('&');
};


export const GetReportsList = async () => {
  return API.get(`/report/charaka-report-list`)
    .then((response) => response.data)
    .then(ReturnData)
    .catch(ReturnError);
};

export const GetReportTypeListData = async (reportReportTypeFilter: ReportTypeFilter,reportFilters:ReportFilters) => {
  const queryParams = reportFilters && Object.keys(reportFilters) ? generateQueryParams(reportFilters) : '';
  const filterData = queryParams ? `?${queryParams}` : '';
  return API.post(`/report/get-charaka-report${filterData}`, reportReportTypeFilter)
      .then((response) => response.data)
      .then(ReturnData)
      .catch(ReturnError);
  };