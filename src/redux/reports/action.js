import { ReportsTypes } from "./actionType";

// Daily Report
export const getDailyReportRequest = (date) => ({
  type: ReportsTypes.GET_DAILY_REPORT_REQUEST,
  payload: date,
});

export const getDailyReportResponse = (payload) => ({
  type: ReportsTypes.GET_DAILY_REPORT_RESPONSE,
  payload,
});

export const getDailyReportError = (payload) => ({
  type: ReportsTypes.GET_DAILY_REPORT_ERROR,
  payload,
});

export const getDailyReportResponseClear = () => ({
  type: ReportsTypes.GET_DAILY_REPORT_RESPONSE_CLEAR,
});

// Month-to-date Report
export const getMtdReportRequest = (date) => ({
  type: ReportsTypes.GET_MTD_REPORT_REQUEST,
  payload: date,
});

export const getMtdReportResponse = (payload) => ({
  type: ReportsTypes.GET_MTD_REPORT_RESPONSE,
  payload,
});

export const getMtdReportError = (payload) => ({
  type: ReportsTypes.GET_MTD_REPORT_ERROR,
  payload,
});

export const getMtdReportResponseClear = () => ({
  type: ReportsTypes.GET_MTD_REPORT_RESPONSE_CLEAR,
});

// Previous Month Report
export const getMonthlyReportRequest = (date) => ({
  type: ReportsTypes.GET_MONTHLY_REPORT_REQUEST,
  payload: date,
});

export const getMonthlyReportResponse = (payload) => ({
  type: ReportsTypes.GET_MONTHLY_REPORT_RESPONSE,
  payload,
});

export const getMonthlyReportError = (payload) => ({
  type: ReportsTypes.GET_MONTHLY_REPORT_ERROR,
  payload,
});

export const getMonthlyReportResponseClear = () => ({
  type: ReportsTypes.GET_MONTHLY_REPORT_RESPONSE_CLEAR,
});

// Analytics Readings Range (powers interactive charts)
export const getAnalyticsReadingsRequest = (params) => ({
  type: ReportsTypes.GET_ANALYTICS_READINGS_REQUEST,
  payload: params,
});

export const getAnalyticsReadingsResponse = (payload) => ({
  type: ReportsTypes.GET_ANALYTICS_READINGS_RESPONSE,
  payload,
});

export const getAnalyticsReadingsError = (payload) => ({
  type: ReportsTypes.GET_ANALYTICS_READINGS_ERROR,
  payload,
});

export const getAnalyticsReadingsResponseClear = () => ({
  type: ReportsTypes.GET_ANALYTICS_READINGS_RESPONSE_CLEAR,
});
