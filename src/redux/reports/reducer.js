import { ReportsTypes } from "./actionType";

const initialState = {
  getDailyReportLoading: false,
  getDailyReportData: null,
  getDailyReportError: null,

  getMtdReportLoading: false,
  getMtdReportData: null,
  getMtdReportError: null,

  getMonthlyReportLoading: false,
  getMonthlyReportData: null,
  getMonthlyReportError: null,
};

const reportsReducer = (state = initialState, action) => {
  switch (action.type) {
    // Daily
    case ReportsTypes.GET_DAILY_REPORT_REQUEST:
      return {
        ...state,
        getDailyReportLoading: true,
        getDailyReportError: null,
      };

    case ReportsTypes.GET_DAILY_REPORT_RESPONSE:
      return {
        ...state,
        getDailyReportLoading: false,
        getDailyReportData: action.payload,
        getDailyReportError: null,
      };

    case ReportsTypes.GET_DAILY_REPORT_ERROR:
      return {
        ...state,
        getDailyReportLoading: false,
        getDailyReportError: action.payload,
      };

    case ReportsTypes.GET_DAILY_REPORT_RESPONSE_CLEAR:
      return {
        ...state,
        getDailyReportData: null,
        getDailyReportError: null,
      };

    // Month-to-date
    case ReportsTypes.GET_MTD_REPORT_REQUEST:
      return {
        ...state,
        getMtdReportLoading: true,
        getMtdReportError: null,
      };

    case ReportsTypes.GET_MTD_REPORT_RESPONSE:
      return {
        ...state,
        getMtdReportLoading: false,
        getMtdReportData: action.payload,
        getMtdReportError: null,
      };

    case ReportsTypes.GET_MTD_REPORT_ERROR:
      return {
        ...state,
        getMtdReportLoading: false,
        getMtdReportError: action.payload,
      };

    case ReportsTypes.GET_MTD_REPORT_RESPONSE_CLEAR:
      return {
        ...state,
        getMtdReportData: null,
        getMtdReportError: null,
      };

    // Previous Month
    case ReportsTypes.GET_MONTHLY_REPORT_REQUEST:
      return {
        ...state,
        getMonthlyReportLoading: true,
        getMonthlyReportError: null,
      };

    case ReportsTypes.GET_MONTHLY_REPORT_RESPONSE:
      return {
        ...state,
        getMonthlyReportLoading: false,
        getMonthlyReportData: action.payload,
        getMonthlyReportError: null,
      };

    case ReportsTypes.GET_MONTHLY_REPORT_ERROR:
      return {
        ...state,
        getMonthlyReportLoading: false,
        getMonthlyReportError: action.payload,
      };

    case ReportsTypes.GET_MONTHLY_REPORT_RESPONSE_CLEAR:
      return {
        ...state,
        getMonthlyReportData: null,
        getMonthlyReportError: null,
      };

    default:
      return state;
  }
};

export default reportsReducer;
