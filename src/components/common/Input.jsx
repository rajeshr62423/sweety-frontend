import React, { useState } from "react";
import { Eye, EyeOff } from "lucide-react";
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
  const [showPassword, setShowPassword] = useState(false);

  const fieldId = id || name;
  const fieldValue = value !== undefined ? value : formik?.values?.[name] ?? "";
  const handleChange = onChange || formik?.handleChange;
  const handleBlur = onBlur || formik?.handleBlur;

  const isTouched = touched ? touched[name] : formik?.touched?.[name];
  const rawError = errors ? errors[name] : formik?.errors?.[name];
  const showError = Boolean(isTouched && rawError);
  const errorId = `${fieldId}-error`;
  const isPasswordField = type === "password";
  const resolvedType = isPasswordField
    ? showPassword
      ? "text"
      : "password"
    : type;
  const inputClasses = [
    showError ? "has-error" : "",
    isPasswordField ? "has-password-toggle" : "",
  ]
    .filter(Boolean)
    .join(" ");

  const inputElement = (
    <input
      id={fieldId}
      name={name}
      type={resolvedType}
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
      className={inputClasses}
    />
  );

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
      ) : isPasswordField ? (
        <div className="input-password-wrap">
          {inputElement}
          <button
            type="button"
            className="password-toggle-btn"
            onClick={() => setShowPassword((prev) => !prev)}
            onMouseDown={(event) => event.preventDefault()}
            disabled={disabled}
            aria-label={showPassword ? "Hide password" : "Show password"}
            aria-pressed={showPassword}
            aria-controls={fieldId}
            title={showPassword ? "Hide password" : "Show password"}
          >
            {showPassword ? (
              <EyeOff size={18} strokeWidth={1.9} aria-hidden="true" />
            ) : (
              <Eye size={18} strokeWidth={1.9} aria-hidden="true" />
            )}
          </button>
        </div>
      ) : (
        inputElement
      )}

      {hint && !showError && <div className="hint">{hint}</div>}
      {showError && <FormError id={errorId} message={rawError} />}
    </div>
  );
};

export default Input;
