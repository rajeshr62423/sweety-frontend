import axiosInstance from "../../services/axios";
import { extractApiError } from "../../utils/errorUtils";
import {
  getAnalyticsReadingsError,
  getAnalyticsReadingsRequest,
  getAnalyticsReadingsResponse,
  getDailyReportError,
  getDailyReportRequest,
  getDailyReportResponse,
  getMonthlyReportError,
  getMonthlyReportRequest,
  getMonthlyReportResponse,
  getMtdReportError,
  getMtdReportRequest,
  getMtdReportResponse,
} from "./action";

function normalizeReportPayload(data) {
  const root = data?.data && typeof data.data === "object" ? data.data : data;
  if (!root || typeof root !== "object") {
    return { highest: null, lowest: null, average: null, count: 0, readings: [] };
  }

  const statsSource = root.stats || root.summary || root;
  const rawReadings = Array.isArray(root.readings)
    ? root.readings
    : Array.isArray(root.details)
    ? root.details
    : Array.isArray(root.items)
    ? root.items
    : [];

  const count = Number(statsSource.count ?? rawReadings.length ?? 0);
  const highest =
    statsSource.highest ?? statsSource.max ?? null;
  const lowest =
    statsSource.lowest ?? statsSource.min ?? null;
  const rawAvg =
    statsSource.average ?? statsSource.avg ?? null;
  const average =
    rawAvg !== null && rawAvg !== undefined && Number.isFinite(Number(rawAvg))
      ? Number(rawAvg).toFixed(1)
      : null;

  return {
    highest,
    lowest,
    average,
    count,
    readings: rawReadings,
    startDate: root.startDate || null,
    endDate: root.endDate || null,
  };
}

export const getDailyReportApi = (date) => async (dispatch) => {
  dispatch(getDailyReportRequest(date));
  try {
    const response = await axiosInstance.get("/reports/daily", {
      params: { date },
    });
    const normalized = normalizeReportPayload(response.data);
    dispatch(getDailyReportResponse(normalized));
    return { ok: true, data: normalized };
  } catch (error) {
    const parsedError = extractApiError(error, "Unable to load daily report.");
    dispatch(getDailyReportError(parsedError));
    return { ok: false, error: parsedError };
  }
};

export const getMtdReportApi = (date) => async (dispatch) => {
  dispatch(getMtdReportRequest(date));
  try {
    const response = await axiosInstance.get("/reports/month-to-date", {
      params: { date },
    });
    const normalized = normalizeReportPayload(response.data);
    dispatch(getMtdReportResponse(normalized));
    return { ok: true, data: normalized };
  } catch (error) {
    const parsedError = extractApiError(
      error,
      "Unable to load month-to-date report."
    );
    dispatch(getMtdReportError(parsedError));
    return { ok: false, error: parsedError };
  }
};

export const getMonthlyReportApi = (date) => async (dispatch) => {
  dispatch(getMonthlyReportRequest(date));
  try {
    const response = await axiosInstance.get("/reports/monthly", {
      params: { date },
    });
    const normalized = normalizeReportPayload(response.data);
    dispatch(getMonthlyReportResponse(normalized));
    return { ok: true, data: normalized };
  } catch (error) {
    const parsedError = extractApiError(
      error,
      "Unable to load previous month report."
    );
    dispatch(getMonthlyReportError(parsedError));
    return { ok: false, error: parsedError };
  }
};

export const getAllReportsApi = (date) => (dispatch) => {
  return Promise.all([
    dispatch(getDailyReportApi(date)),
    dispatch(getMtdReportApi(date)),
    dispatch(getMonthlyReportApi(date)),
  ]);
};

export const getAnalyticsReadingsApi = ({ startDate, endDate } = {}) => async (dispatch) => {
  const params = { count: "all", sort: "date", order: "ASC" };
  if (startDate) params.startDate = startDate;
  if (endDate) params.endDate = endDate;

  dispatch(getAnalyticsReadingsRequest(params));
  try {
    const response = await axiosInstance.get("/readings", { params });
    const rows = Array.isArray(response.data?.data) ? response.data.data : [];
    dispatch(getAnalyticsReadingsResponse(rows));
    return { ok: true, data: rows };
  } catch (error) {
    const parsedError = extractApiError(
      error,
      "Unable to load analytics readings."
    );
    dispatch(getAnalyticsReadingsError(parsedError));
    return { ok: false, error: parsedError };
  }
};
