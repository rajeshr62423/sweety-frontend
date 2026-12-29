import React from "react";

const FormError = ({ message, id }) => {
  if (!message) return null;
  return (
    <div id={id} className="error" role="alert">
      {message}
    </div>
  );
};

export default FormError;
