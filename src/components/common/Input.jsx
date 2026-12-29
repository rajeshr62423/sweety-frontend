import React from "react";
import FormError from "./FormError";

const Input = ({
  name,
  label,
  type = "text",
  value,
  onChange,
  onBlur,
  errors,
  touched,
  formik,
  placeholder = "",
  disabled = false,
  required = false,
  hint = "",
  options = [],
  autoComplete,
  min,
  max,
  step,
  inputMode,
  id,
  className = "",
}) => {
  const fieldId = id || name;
  const fieldValue = value !== undefined ? value : formik?.values?.[name] ?? "";
  const handleChange = onChange || formik?.handleChange;
  const handleBlur = onBlur || formik?.handleBlur;

  const isTouched = touched ? touched[name] : formik?.touched?.[name];
  const rawError = errors ? errors[name] : formik?.errors?.[name];
  const showError = Boolean(isTouched && rawError);
  const errorId = `${fieldId}-error`;

  return (
    <div className={`field ${className}`.trim()}>
      {label && (
        <label htmlFor={fieldId}>
          {label}
          {required && <span className="field-required">*</span>}
        </label>
      )}

      {type === "select" ? (
        <select
          id={fieldId}
          name={name}
          value={fieldValue}
          onChange={handleChange}
          onBlur={handleBlur}
          disabled={disabled}
          required={required}
          aria-invalid={showError}
          aria-describedby={showError ? errorId : undefined}
          className={showError ? "has-error" : ""}
        >
          {placeholder && <option value="">{placeholder}</option>}
          {options.map((opt) => {
            const optValue = typeof opt === "object" ? opt.value : opt;
            const optLabel = typeof opt === "object" ? opt.label : opt;
            return (
              <option key={optValue} value={optValue}>
                {optLabel}
              </option>
            );
          })}
        </select>
      ) : (
        <input
          id={fieldId}
          name={name}
          type={type}
          value={fieldValue}
          onChange={handleChange}
          onBlur={handleBlur}
          placeholder={placeholder}
          disabled={disabled}
          required={required}
          autoComplete={autoComplete}
          min={min}
          max={max}
          step={step}
          inputMode={inputMode}
          aria-invalid={showError}
          aria-describedby={showError ? errorId : undefined}
          className={showError ? "has-error" : ""}
        />
      )}

      {hint && !showError && <div className="hint">{hint}</div>}
      {showError && <FormError id={errorId} message={rawError} />}
    </div>
  );
};

export default Input;
