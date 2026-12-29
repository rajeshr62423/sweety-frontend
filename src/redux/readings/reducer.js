import { DEFAULT_PAGE_SIZE } from "../../utils/constants";
import { ReadingsTypes } from "./actionType";

const initialState = {
  getReadingsLoading: false,
  getReadingsData: [],
  getReadingsError: null,
  pagination: {
    page: 1,
    limit: DEFAULT_PAGE_SIZE,
    total: 0,
    totalPages: 1,
  },

  getReadingByIdLoading: false,
  getReadingByIdData: null,
  getReadingByIdError: null,

  postReadingLoading: false,
  postReadingData: null,
  postReadingError: null,

  putReadingLoading: false,
  putReadingData: null,
  putReadingError: null,

  deleteReadingLoading: false,
  deleteReadingData: null,
  deleteReadingError: null,
};

const readingsReducer = (state = initialState, action) => {
  switch (action.type) {
    // Get list
    case ReadingsTypes.GET_READINGS_REQUEST:
      return {
        ...state,
        getReadingsLoading: true,
        getReadingsError: null,
      };

    case ReadingsTypes.GET_READINGS_RESPONSE:
      return {
        ...state,
        getReadingsLoading: false,
        getReadingsData: action.payload?.readings ?? [],
        pagination: action.payload?.pagination ?? state.pagination,
        getReadingsError: null,
      };

    case ReadingsTypes.GET_READINGS_ERROR:
      return {
        ...state,
        getReadingsLoading: false,
        getReadingsError: action.payload,
      };

    case ReadingsTypes.GET_READINGS_RESPONSE_CLEAR:
      return {
        ...state,
        getReadingsError: null,
      };

    // Get by id
    case ReadingsTypes.GET_READING_BY_ID_REQUEST:
      return {
        ...state,
        getReadingByIdLoading: true,
        getReadingByIdData: null,
        getReadingByIdError: null,
      };

    case ReadingsTypes.GET_READING_BY_ID_RESPONSE:
      return {
        ...state,
        getReadingByIdLoading: false,
        getReadingByIdData: action.payload,
        getReadingByIdError: null,
      };

    case ReadingsTypes.GET_READING_BY_ID_ERROR:
      return {
        ...state,
        getReadingByIdLoading: false,
        getReadingByIdError: action.payload,
      };

    case ReadingsTypes.GET_READING_BY_ID_RESPONSE_CLEAR:
      return {
        ...state,
        getReadingByIdData: null,
        getReadingByIdError: null,
      };

    // Post
    case ReadingsTypes.POST_READING_REQUEST:
      return {
        ...state,
        postReadingLoading: true,
        postReadingData: null,
        postReadingError: null,
      };

    case ReadingsTypes.POST_READING_RESPONSE:
      return {
        ...state,
        postReadingLoading: false,
        postReadingData: action.payload,
        postReadingError: null,
      };

    case ReadingsTypes.POST_READING_ERROR:
      return {
        ...state,
        postReadingLoading: false,
        postReadingData: null,
        postReadingError: action.payload,
      };

    case ReadingsTypes.POST_READING_RESPONSE_CLEAR:
      return {
        ...state,
        postReadingData: null,
        postReadingError: null,
      };

    // Put
    case ReadingsTypes.PUT_READING_REQUEST:
      return {
        ...state,
        putReadingLoading: true,
        putReadingData: null,
        putReadingError: null,
      };

    case ReadingsTypes.PUT_READING_RESPONSE:
      return {
        ...state,
        putReadingLoading: false,
        putReadingData: action.payload,
        putReadingError: null,
      };

    case ReadingsTypes.PUT_READING_ERROR:
      return {
        ...state,
        putReadingLoading: false,
        putReadingData: null,
        putReadingError: action.payload,
      };

    case ReadingsTypes.PUT_READING_RESPONSE_CLEAR:
      return {
        ...state,
        putReadingData: null,
        putReadingError: null,
      };

    // Delete
    case ReadingsTypes.DELETE_READING_REQUEST:
      return {
        ...state,
        deleteReadingLoading: true,
        deleteReadingData: null,
        deleteReadingError: null,
      };

    case ReadingsTypes.DELETE_READING_RESPONSE:
      return {
        ...state,
        deleteReadingLoading: false,
        deleteReadingData: action.payload,
        deleteReadingError: null,
      };

    case ReadingsTypes.DELETE_READING_ERROR:
      return {
        ...state,
        deleteReadingLoading: false,
        deleteReadingData: null,
        deleteReadingError: action.payload,
      };

    case ReadingsTypes.DELETE_READING_RESPONSE_CLEAR:
      return {
        ...state,
        deleteReadingData: null,
        deleteReadingError: null,
      };

    default:
      return state;
  }
};

export default readingsReducer;
