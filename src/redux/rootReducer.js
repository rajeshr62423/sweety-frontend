import { combineReducers } from "redux";
import authReducer from "./auth/reducer";
import readingsReducer from "./readings/reducer";
import reportsReducer from "./reports/reducer";

const rootReducer = combineReducers({
  auth: authReducer,
  readings: readingsReducer,
  reports: reportsReducer,
});

export default rootReducer;
