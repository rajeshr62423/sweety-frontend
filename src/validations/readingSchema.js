import * as Yup from "yup";
import { GLUCOSE_MAX, GLUCOSE_MIN, SLOTS } from "../utils/constants";
import { todayISO } from "../utils/dateUtils";

export const readingSchema = Yup.object({
  date: Yup.string()
    .required("Please select a date.")
    .test("not-in-future", "Date cannot be in the future.", (value) => {
      if (!value) return true;
      return value <= todayISO();
    }),
  slot: Yup.string()
    .oneOf(SLOTS, "Please select a valid time slot.")
    .required("Please select a time slot."),
  value: Yup.string()
    .transform((_val, orig) =>
      orig === undefined || orig === null ? "" : String(orig).trim()
    )
    .required("Please enter a glucose value.")
    .test(
      "whole-number-in-range",
      `Value must be between ${GLUCOSE_MIN} and ${GLUCOSE_MAX} mg/dl.`,
      (raw) => {
        const text = String(raw ?? "").trim();
        if (!text) return false;
        if (!/^\d+$/.test(text)) return false;
        const num = Number(text);
        return num >= GLUCOSE_MIN && num <= GLUCOSE_MAX;
      }
    ),
});
