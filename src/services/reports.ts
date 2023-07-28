import { ReportTypeFilter } from '../slices';
import { API } from './api';
import { ReturnData, ReturnError } from './index';

export const GetReportsList = async () => {
  return API.get(`/report/charaka-report-list`)
    .then((response) => response.data)
    .then(ReturnData)
    .catch(ReturnError);
};

export const GetReportTypeListData = async (reportReportTypeFilter: ReportTypeFilter) => {
    return API.post(`/report/get-charaka-report`, reportReportTypeFilter)
      .then((response) => response.data)
      .then(ReturnData)
      .catch(ReturnError);
  };