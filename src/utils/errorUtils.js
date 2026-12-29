/**
 * Normalizes Axios / backend errors into { message, status, fieldErrors }.
 * Handles common REST error payload shapes:
 *  - { message, errors: { value: "..." } }
 *  - { message, fieldErrors: { date: "..." } }
 *  - { message, errors: [{ field/path, msg/message }] }
 */
export function extractApiError(error, fallbackMessage = "Something went wrong. Please try again.") {
  if (!error) {
    return { message: fallbackMessage, status: null, fieldErrors: {} };
  }

  const response = error.response;
  const status = response?.status ?? null;
  const data = response?.data;

  const fieldErrors = {};

  const sourceErrors = data?.fieldErrors || data?.errors;
  if (Array.isArray(sourceErrors)) {
    sourceErrors.forEach((item) => {
      const key = item?.field || item?.path || item?.param;
      const msg = item?.message || item?.msg;
      if (key && msg) {
        fieldErrors[key] = msg;
      }
    });
  } else if (sourceErrors && typeof sourceErrors === "object") {
    Object.entries(sourceErrors).forEach(([key, value]) => {
      if (typeof value === "string") {
        fieldErrors[key] = value;
      } else if (Array.isArray(value) && value[0]) {
        fieldErrors[key] = String(value[0]);
      } else if (value && typeof value.message === "string") {
        fieldErrors[key] = value.message;
      }
    });
  }

  let message = fallbackMessage;
  if (typeof data?.message === "string" && data.message.trim()) {
    message = data.message.trim();
  } else if (typeof data?.error === "string" && data.error.trim()) {
    message = data.error.trim();
  } else if (Object.values(fieldErrors).length > 0) {
    message = Object.values(fieldErrors)[0];
  } else if (error.code === "ERR_NETWORK" || error.message === "Network Error") {
    message = "Unable to connect to the server. Please verify the API is running and try again.";
  } else if (typeof error.message === "string" && error.message.trim()) {
    message = error.message.trim();
  }

  return { message, status, fieldErrors };
}
