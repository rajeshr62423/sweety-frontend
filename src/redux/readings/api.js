import axiosInstance from "../../services/axios";
import { DEFAULT_PAGE_SIZE } from "../../utils/constants";
import { extractApiError } from "../../utils/errorUtils";
import {
  deleteReadingError,
  deleteReadingRequest,
  deleteReadingResponse,
  getReadingByIdError,
  getReadingByIdRequest,
  getReadingByIdResponse,
  getReadingsError,
  getReadingsRequest,
  getReadingsResponse,
  postReadingError,
  postReadingRequest,
  postReadingResponse,
  putReadingError,
  putReadingRequest,
  putReadingResponse,
} from "./action";

function normalizeReadingItem(item) {
  if (!item || typeof item !== "object") return item;
  return {
    ...item,
    id: item.id ?? item._id,
  };
}

function normalizeReadingsList(data, fallbackPage, fallbackLimit) {
  const root = data?.data && !Array.isArray(data.data) ? data.data : data;

  let rawList = [];
  if (Array.isArray(data)) {
    rawList = data;
  } else if (Array.isArray(data?.data)) {
    rawList = data.data;
  } else if (Array.isArray(root?.readings)) {
    rawList = root.readings;
  } else if (Array.isArray(root?.items)) {
    rawList = root.items;
  }

  const readings = rawList.map(normalizeReadingItem);
  const meta = root?.pagination || data?.pagination || root?.meta || data?.meta || {};

  const page =
    Number(meta.current_page ?? meta.page ?? meta.currentPage ?? fallbackPage) || 1;
  const limit =
    Number(meta.per_page ?? meta.limit ?? meta.pageSize ?? fallbackLimit) ||
    DEFAULT_PAGE_SIZE;
  const total =
    Number(
      meta.total_records ?? meta.total ?? meta.totalItems ?? root?.total ?? readings.length
    ) || 0;
  const totalPages =
    Number(meta.total_pages ?? meta.totalPages ?? meta.pages) ||
    Math.max(1, Math.ceil(total / limit));

  return {
    readings,
    pagination: { page, limit, total, totalPages },
  };
}

export const getReadingsApi = (params = {}) => async (dispatch) => {
  dispatch(getReadingsRequest(params));
  try {
    const query = {};
    const page = params.page || 1;
    const limit = params.limit || DEFAULT_PAGE_SIZE;
    query.page = page;
    query.limit = limit;

    if (params.date) {
      query.date = params.date;
    } else {
      if (params.startDate) query.startDate = params.startDate;
      if (params.endDate) query.endDate = params.endDate;
    }

    if (params.slot) query.slot = params.slot;
    if (params.count !== undefined) query.count = params.count;
    if (params.sort) query.sort = params.sort;
    if (params.order) query.order = params.order;
    if (params.search) query.search = params.search;

    const response = await axiosInstance.get("/readings", { params: query });
    const normalized = normalizeReadingsList(response.data, page, limit);
    dispatch(getReadingsResponse(normalized));
    return { ok: true, data: normalized };
  } catch (error) {
    const parsedError = extractApiError(error, "Unable to load readings.");
    dispatch(getReadingsError(parsedError));
    return { ok: false, error: parsedError };
  }
};

export const getReadingByIdApi = (id) => async (dispatch) => {
  dispatch(getReadingByIdRequest(id));
  try {
    const response = await axiosInstance.get(`/readings/${id}`);
    const raw = response.data?.data ?? response.data?.reading ?? response.data;
    const normalized = normalizeReadingItem(raw);
    dispatch(getReadingByIdResponse(normalized));
    return { ok: true, data: normalized };
  } catch (error) {
    const parsedError = extractApiError(error, "Unable to load reading details.");
    dispatch(getReadingByIdError(parsedError));
    return { ok: false, error: parsedError };
  }
};

export const postReadingApi = (payload) => async (dispatch) => {
  dispatch(postReadingRequest(payload));
  try {
    const response = await axiosInstance.post("/readings", payload);
    const raw = response.data?.data ?? response.data?.reading ?? response.data;
    const normalized = normalizeReadingItem(raw);
    dispatch(postReadingResponse(normalized));
    return { ok: true, data: normalized };
  } catch (error) {
    const parsedError = extractApiError(error, "Unable to save reading.");
    dispatch(postReadingError(parsedError));
    return { ok: false, error: parsedError };
  }
};

export const putReadingApi = (id, payload) => async (dispatch) => {
  dispatch(putReadingRequest({ id, ...payload }));
  try {
    const response = await axiosInstance.put(`/readings/${id}`, payload);
    const raw = response.data?.data ?? response.data?.reading ?? response.data;
    const normalized = normalizeReadingItem(raw);
    dispatch(putReadingResponse(normalized));
    return { ok: true, data: normalized };
  } catch (error) {
    const parsedError = extractApiError(error, "Unable to update reading.");
    dispatch(putReadingError(parsedError));
    return { ok: false, error: parsedError };
  }
};

export const deleteReadingApi = (id) => async (dispatch) => {
  dispatch(deleteReadingRequest(id));
  try {
    const response = await axiosInstance.delete(`/readings/${id}`);
    dispatch(deleteReadingResponse(response.data ?? { id }));
    return { ok: true };
  } catch (error) {
    const parsedError = extractApiError(error, "Unable to delete reading.");
    dispatch(deleteReadingError(parsedError));
    return { ok: false, error: parsedError };
  }
};
