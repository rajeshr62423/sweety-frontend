import { ReadingsTypes } from "./actionType";

// Get Readings List
export const getReadingsRequest = (payload) => ({
  type: ReadingsTypes.GET_READINGS_REQUEST,
  payload,
});

export const getReadingsResponse = (payload) => ({
  type: ReadingsTypes.GET_READINGS_RESPONSE,
  payload,
});

export const getReadingsError = (payload) => ({
  type: ReadingsTypes.GET_READINGS_ERROR,
  payload,
});

export const getReadingsResponseClear = () => ({
  type: ReadingsTypes.GET_READINGS_RESPONSE_CLEAR,
});

// Get Single Reading
export const getReadingByIdRequest = (id) => ({
  type: ReadingsTypes.GET_READING_BY_ID_REQUEST,
  payload: id,
});

export const getReadingByIdResponse = (payload) => ({
  type: ReadingsTypes.GET_READING_BY_ID_RESPONSE,
  payload,
});

export const getReadingByIdError = (payload) => ({
  type: ReadingsTypes.GET_READING_BY_ID_ERROR,
  payload,
});

export const getReadingByIdResponseClear = () => ({
  type: ReadingsTypes.GET_READING_BY_ID_RESPONSE_CLEAR,
});

// Create Reading
export const postReadingRequest = (payload) => ({
  type: ReadingsTypes.POST_READING_REQUEST,
  payload,
});

export const postReadingResponse = (payload) => ({
  type: ReadingsTypes.POST_READING_RESPONSE,
  payload,
});

export const postReadingError = (payload) => ({
  type: ReadingsTypes.POST_READING_ERROR,
  payload,
});

export const postReadingResponseClear = () => ({
  type: ReadingsTypes.POST_READING_RESPONSE_CLEAR,
});

// Update Reading
export const putReadingRequest = (payload) => ({
  type: ReadingsTypes.PUT_READING_REQUEST,
  payload,
});

export const putReadingResponse = (payload) => ({
  type: ReadingsTypes.PUT_READING_RESPONSE,
  payload,
});

export const putReadingError = (payload) => ({
  type: ReadingsTypes.PUT_READING_ERROR,
  payload,
});

export const putReadingResponseClear = () => ({
  type: ReadingsTypes.PUT_READING_RESPONSE_CLEAR,
});

// Delete Reading
export const deleteReadingRequest = (id) => ({
  type: ReadingsTypes.DELETE_READING_REQUEST,
  payload: id,
});

export const deleteReadingResponse = (payload) => ({
  type: ReadingsTypes.DELETE_READING_RESPONSE,
  payload,
});

export const deleteReadingError = (payload) => ({
  type: ReadingsTypes.DELETE_READING_ERROR,
  payload,
});

export const deleteReadingResponseClear = () => ({
  type: ReadingsTypes.DELETE_READING_RESPONSE_CLEAR,
});
