import React, { useEffect, useMemo } from "react";
import { useFormik } from "formik";
import { Coffee, Moon, Sunrise, Utensils } from "lucide-react";
import { useDispatch, useSelector } from "react-redux";
import BaseModal from "../../components/common/BaseModal";
import Button from "../../components/common/Button";
import DatePicker from "../../components/common/DatePicker";
import FormError from "../../components/common/FormError";
import Input from "../../components/common/Input";
import ModalContent from "../../components/common/ModalContent";
import ModalFooter from "../../components/common/ModalFooter";
import ModalHeader from "../../components/common/ModalHeader";
import Select from "../../components/common/Select";
import FormikForm from "../../components/forms/FormikForm";
import {
  postReadingResponseClear,
  putReadingResponseClear,
} from "../../redux/readings/action";
import { postReadingApi, putReadingApi } from "../../redux/readings/api";
import {
  formatDuplicateSlotMessage,
  GLUCOSE_MAX,
  GLUCOSE_MIN,
  MAX_READINGS_PER_DAY,
  SLOT_OPTIONS,
} from "../../utils/constants";
import { normalizeDateString, todayISO } from "../../utils/dateUtils";
import { readingSchema } from "../../validations/readingSchema";

const SLOT_ICON_MAP = {
  MORNING: <Sunrise size={15} strokeWidth={1.9} />,
  AFTER_BREAKFAST: <Coffee size={15} strokeWidth={1.9} />,
  AFTER_LUNCH: <Utensils size={15} strokeWidth={1.9} />,
  AFTER_DINNER: <Moon size={15} strokeWidth={1.9} />,
};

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

  const slotOptionsWithIcons = useMemo(
    () =>
      SLOT_OPTIONS.map((opt) => ({
        ...opt,
        icon: SLOT_ICON_MAP[opt.value] || null,
      })),
    []
  );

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
          formatDuplicateSlotMessage(values.slot)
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

  const dateError = formik.touched.date && formik.errors.date;

  return (
    <BaseModal
      isOpen={isOpen}
      onClose={isSubmitting ? undefined : handleClose}
      closeOnBackdrop={!isSubmitting}
      closeOnEscape={!isSubmitting}
      size="md"
      titleId="reading-modal-title"
      descriptionId="reading-modal-desc"
    >
      <ModalHeader
        title={isEditMode ? "Edit reading" : "Add reading"}
        description={
          isEditMode
            ? "Update your recorded glucose measurement."
            : "Log a blood glucose reading (40–600 mg/dl)."
        }
        onClose={handleClose}
        disabled={isSubmitting}
        titleId="reading-modal-title"
        descriptionId="reading-modal-desc"
      />

      <FormikForm formik={formik} className="modal-form">
        <ModalContent>
          {activeError?.message && !hasFieldErrors && (
            <div className="notice errorbox" role="alert">
              {activeError.message}
            </div>
          )}

          <div className="field">
            <label htmlFor="reading-date-picker">
              Date<span className="field-required">*</span>
            </label>
            <DatePicker
              id="reading-date-picker"
              name="date"
              value={formik.values.date}
              onChange={(nextDate) => {
                formik.setFieldValue("date", nextDate);
                formik.setFieldTouched("date", true, true);
              }}
              onBlur={() => formik.setFieldTouched("date", true, true)}
              max={todayISO()}
              clearable={false}
              error={Boolean(dateError)}
            />
            {dateError && (
              <FormError id="reading-date-error" message={formik.errors.date} />
            )}
          </div>

          <Select
            name="slot"
            label="Slot"
            placeholder="Select a time slot"
            options={slotOptionsWithIcons}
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
        </ModalContent>

        <ModalFooter>
          <Button
            type="button"
            variant="outlined"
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
        </ModalFooter>
      </FormikForm>
    </BaseModal>
  );
};

export default ReadingForm;
