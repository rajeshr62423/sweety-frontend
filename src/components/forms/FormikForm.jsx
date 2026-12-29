import React from "react";

const FormikForm = ({ formik, children, className = "", noValidate = true }) => {
  return (
    <form
      onSubmit={formik.handleSubmit}
      className={className}
      noValidate={noValidate}
    >
      {children}
    </form>
  );
};

export default FormikForm;
