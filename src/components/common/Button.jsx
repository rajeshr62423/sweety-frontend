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
    danger: "btn-danger",
  }[variant] || "btn-primary";

  const isDarkSpinner = variant === "secondary" || variant === "danger";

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
          className={`spinner sm ${isDarkSpinner ? "dark" : ""}`}
          aria-hidden="true"
        />
      )}
      {children}
    </button>
  );
};

export default Button;
