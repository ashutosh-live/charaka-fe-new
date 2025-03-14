import { ReportFilters, ReportTypeFilter } from '../slices';
import { API } from './api';
import { ReturnData, ReturnError } from './index';




export const getDocumentSearchData = async (question: string ) => {
  return API.mlPost(`/query_pdfs`, {"question":question})
      .then((response) => response.data)
      .then(ReturnData)
      .catch(ReturnError);
  };