import { createSlice, PayloadAction } from '@reduxjs/toolkit';

import type { AppDispatch } from '../store';
import * as ReportService from '../services/reports';

import {
    SERVICE_STATUS,
} from '../utils/types';
import { pushAlertMessage } from './alerts';

export type ReportsListData = {
    value: number | string;
    label: string;
    className?: string;
};

export type ReportTypeFilter = {
    reportType: string;
    startDate: string | number | any;
    endDate: string | number | any;
};
export type ReportFilters = {
    productName: string;
    productCategoryId: string | number;
};

export type CommonReportSingleRowDataType = {
    value: string | number;
    label: string;
}

export type ReportSingleRowData = {
    productId: CommonReportSingleRowDataType;
    productName: CommonReportSingleRowDataType;
    productCreatedBy: CommonReportSingleRowDataType;
    productCreatedOn: CommonReportSingleRowDataType;
    formulationName: CommonReportSingleRowDataType;
    formulationCreatedBy: CommonReportSingleRowDataType;
    numberOfFormulation?: CommonReportSingleRowDataType;
    lastUpdatedOn?: CommonReportSingleRowDataType;
    kpiData?:CommonReportSingleRowDataType;
    objective?:CommonReportSingleRowDataType;
    formulationResult?:CommonReportSingleRowDataType;
    formulationCreatedOn?:CommonReportSingleRowDataType;
    workflowStatusList?:CommonReportSingleRowDataType;
    Approved?: CommonReportSingleRowDataType;
    Documentation_Complete?: CommonReportSingleRowDataType;
    Draft?: CommonReportSingleRowDataType;
    Rejected?: CommonReportSingleRowDataType;
    Trial_Complete?: CommonReportSingleRowDataType;
};

// BE MAPPING
export type ReportAllRowData = {
    id: string | number;
    active?: boolean;
    data: Record<string, ReportSingleRowData>;
};

export type ReportTypeListData =
    | {
        page: number;
        totalResultCount: number;
        rowList: ReportAllRowData[];
        reportSlug?: string;
        startDate?: number;
        endDate?: number;
    }
    | Record<string, never>;

// Define a type for the slice state
interface Report {
    reportsList: ReportsListData[];
    reportTypeFilters: ReportTypeFilter;
    reportTypeListData: ReportTypeListData;
}

// Define the initial state using that type
const initialState: Report = {
    reportsList: [],
    reportTypeFilters: {
        reportType: '',
        startDate: null,
        endDate: null,
    },
    reportTypeListData: {},
};

export const reportSlice = createSlice({
    name: 'report',
    // `createSlice` will infer the state type from the `initialState` argument
    initialState,
    reducers: {
        setReportListData: (
            state,
            action: PayloadAction<ReportsListData[]>
        ) => {
            const reportListData = action.payload;
            state.reportTypeListData = {};
            reportListData.length > 0 &&
                reportListData.unshift({ value: 0, label: 'Select...' });
            state.reportsList = reportListData;
        },
        reportTypeListDataInProgress: (state) => {
            state.reportTypeListData = {}
        },
        setReportTypeListData: (
            state,
            action: PayloadAction<ReportTypeListData>
        ) => {
            state.reportTypeListData = action.payload;
        },
        resetReportState: (state) => {
            state.reportTypeListData = {};
        },
    },
});

export const {
    setReportListData,
    reportTypeListDataInProgress,
    setReportTypeListData,
    resetReportState
} = reportSlice.actions;

export const getReportListData = () => async (dispatch: AppDispatch) => {
    const response = await ReportService.GetReportsList();
    if (!response.status) {
        dispatch(pushAlertMessage({ type: 'error', message: response.message }));
    } else {
        dispatch(setReportListData(response.data));
    }
};

export const resetReportStateFn = () => async (dispatch: AppDispatch) => {
    dispatch(resetReportState());
};

export const runReport =
    (reportReportTypeFilter: ReportTypeFilter,reportFilters:ReportFilters) =>
        async (dispatch: AppDispatch) => {
            dispatch(reportTypeListDataInProgress());
            const response = await ReportService.GetReportTypeListData(
                reportReportTypeFilter,reportFilters
            );
            if (!response.status) {
                dispatch(pushAlertMessage({ type: 'error', message: response.message }));
            } else {
                dispatch(setReportTypeListData(response.data));
            }
        };

export default reportSlice.reducer;
