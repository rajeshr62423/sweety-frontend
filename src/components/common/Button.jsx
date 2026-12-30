import React from "react";

const Button = ({
  children,
  type = "button",
  variant = "primary",
  block = false,
  loading = false,
  disabled = false,
  className = "",
  onClick,
  ...rest
}) => {
  const variantClass = {
    primary: "btn-primary",
    auth: "btn-auth",
    secondary: "btn-secondary",
    outlined: "btn-outlined",
    danger: "btn-danger",
  }[variant] || "btn-primary";

  const isLightSpinner =
    variant === "danger" || variant === "secondary" || variant === "outlined";

  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled || loading}
      className={`btn ${variantClass} ${block ? "btn-block" : ""} ${className}`.trim()}
      {...rest}
    >
      {loading && (
        <span
          className={`spinner sm ${isLightSpinner ? "neutral" : "on-primary"}`}
          aria-hidden="true"
        />
      )}
      {children}
    </button>
  );
};

export default Button;
