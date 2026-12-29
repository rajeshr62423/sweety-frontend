import React, { useEffect } from "react";
import { useFormik } from "formik";
import { useDispatch, useSelector } from "react-redux";
import Button from "../../components/common/Button";
import Input from "../../components/common/Input";
import Modal from "../../components/common/Modal";
import Select from "../../components/common/Select";
import FormikForm from "../../components/forms/FormikForm";
import {
  postReadingResponseClear,
  putReadingResponseClear,
} from "../../redux/readings/action";
import { postReadingApi, putReadingApi } from "../../redux/readings/api";
import {
  formatSlotLabel,
  GLUCOSE_MAX,
  GLUCOSE_MIN,
  MAX_READINGS_PER_DAY,
  SLOT_OPTIONS,
} from "../../utils/constants";
import { normalizeDateString, todayISO } from "../../utils/dateUtils";
import { readingSchema } from "../../validations/readingSchema";

const ReadingForm = ({
  isOpen,
  onClose,
  onSuccess,
  editingReading = null,
  existingReadings = [],
}) => {
  const dispatch = useDispatch();
  const isEditMode = Boolean(editingReading?.id);

  const {
    postReadingLoading,
    postReadingError,
    putReadingLoading,
    putReadingError,
  } = useSelector((state) => state.readings);

  const isSubmitting = isEditMode ? putReadingLoading : postReadingLoading;
  const activeError = isEditMode ? putReadingError : postReadingError;

  useEffect(() => {
    if (!isOpen) {
      dispatch(postReadingResponseClear());
      dispatch(putReadingResponseClear());
    }
  }, [isOpen, dispatch]);

  const formik = useFormik({
    enableReinitialize: true,
    initialValues: {
      date: editingReading
        ? normalizeDateString(editingReading.date)
        : todayISO(),
      slot: editingReading?.slot || "",
      value:
        editingReading?.value !== undefined && editingReading?.value !== null
          ? String(editingReading.value)
          : "",
    },
    validationSchema: readingSchema,
    onSubmit: async (values, helpers) => {
      const normalizedDate = normalizeDateString(values.date);
      const sameDayReadings = existingReadings.filter(
        (item) =>
          normalizeDateString(item.date) === normalizedDate &&
          item.id !== editingReading?.id
      );

      const duplicate = sameDayReadings.some(
        (item) => item.slot === values.slot
      );
      if (duplicate) {
        helpers.setFieldError(
          "slot",
          `You already have an ${formatSlotLabel(values.slot)} reading for this date.`
        );
        helpers.setFieldTouched("slot", true, false);
        return;
      }

      if (sameDayReadings.length >= MAX_READINGS_PER_DAY) {
        helpers.setFieldError(
          "date",
          `You can add only ${MAX_READINGS_PER_DAY} readings per day.`
        );
        helpers.setFieldTouched("date", true, false);
        return;
      }

      const payload = {
        date: normalizedDate,
        slot: values.slot,
        value: Number(String(values.value ?? "").trim()),
      };

      const result = isEditMode
        ? await dispatch(putReadingApi(editingReading.id, payload))
        : await dispatch(postReadingApi(payload));

      if (result.ok) {
        helpers.resetForm();
        if (onSuccess) onSuccess(result.data);
        if (onClose) onClose();
      } else if (result.error?.fieldErrors) {
        Object.entries(result.error.fieldErrors).forEach(([field, msg]) => {
          helpers.setFieldError(field, msg);
          helpers.setFieldTouched(field, true, false);
        });
      }
    },
  });

  const handleClose = () => {
    formik.resetForm();
    dispatch(postReadingResponseClear());
    dispatch(putReadingResponseClear());
    if (onClose) onClose();
  };

  const hasFieldErrors =
    activeError?.fieldErrors &&
    Object.keys(activeError.fieldErrors).length > 0;

  return (
    <Modal
      isOpen={isOpen}
      title={isEditMode ? "Edit reading" : "Add reading"}
      onClose={handleClose}
      titleId="reading-modal-title"
    >
      {activeError?.message && !hasFieldErrors && (
        <div className="notice errorbox" role="alert">
          {activeError.message}
        </div>
      )}

      <FormikForm formik={formik}>
        <Input
          name="date"
          label="Date"
          type="date"
          max={todayISO()}
          required
          formik={formik}
        />

        <Select
          name="slot"
          label="Slot"
          placeholder="Select a time slot"
          options={SLOT_OPTIONS}
          required
          formik={formik}
        />

        <Input
          name="value"
          label="Value (mg/dl)"
          type="number"
          inputMode="numeric"
          step="1"
          min={GLUCOSE_MIN}
          max={GLUCOSE_MAX}
          placeholder="e.g. 95"
          required
          formik={formik}
        />

        <div className="modal-actions">
          <Button
            type="button"
            variant="secondary"
            onClick={handleClose}
            disabled={isSubmitting}
          >
            Cancel
          </Button>
          <Button type="submit" variant="primary" loading={isSubmitting}>
            {isSubmitting
              ? isEditMode
                ? "Updating..."
                : "Saving..."
              : isEditMode
              ? "Update reading"
              : "Save reading"}
          </Button>
        </div>
      </FormikForm>
    </Modal>
  );
};

export default ReadingForm;
