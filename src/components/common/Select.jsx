import React from "react";
import CustomSelect from "./CustomSelect";
import FormError from "./FormError";

/**
 * Formik-aware Select wrapper backed by CustomSelect.
 */
const Select = ({
  name,
  label,
  value,
  onChange,
  onBlur,
  errors,
  touched,
  formik,
  placeholder = "Select an option",
  disabled = false,
  required = false,
  hint = "",
  options = [],
  searchable = false,
  clearable = false,
  id,
  className = "",
}) => {
  const fieldId = id || name;
  const fieldValue = value !== undefined ? value : formik?.values?.[name] ?? "";
  const isTouched = touched ? touched[name] : formik?.touched?.[name];
  const rawError = errors ? errors[name] : formik?.errors?.[name];
  const showError = Boolean(isTouched && rawError);
  const errorId = `${fieldId}-error`;

  const handleChange = (nextValue) => {
    if (onChange) {
      onChange({ target: { name, value: nextValue } });
    } else if (formik) {
      formik.setFieldValue(name, nextValue);
      formik.setFieldTouched(name, true, true);
    }
  };

  const handleBlur = () => {
    if (onBlur) {
      onBlur({ target: { name } });
    } else if (formik) {
      formik.setFieldTouched(name, true, true);
    }
  };

  return (
    <div className={`field ${className}`.trim()}>
      {label && (
        <label htmlFor={fieldId}>
          {label}
          {required && <span className="field-required">*</span>}
        </label>
      )}

      <CustomSelect
        id={fieldId}
        name={name}
        value={fieldValue}
        onChange={handleChange}
        onBlur={handleBlur}
        options={options}
        placeholder={placeholder}
        searchable={searchable}
        clearable={clearable}
        disabled={disabled}
        error={showError}
        ariaDescribedBy={showError ? errorId : undefined}
      />

      {hint && !showError && <div className="hint">{hint}</div>}
      {showError && <FormError id={errorId} message={rawError} />}
    </div>
  );
};

export default Select;
