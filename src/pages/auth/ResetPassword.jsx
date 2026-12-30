import React, { useState } from "react";
import { useFormik } from "formik";
import { ArrowLeft } from "lucide-react";
import { Link } from "react-router-dom";
import Button from "../../components/common/Button";
import Input from "../../components/common/Input";
import FormikForm from "../../components/forms/FormikForm";
import { resetPasswordSchema } from "../../validations/authSchema";
import AuthHero from "./AuthHero";

const ResetPassword = () => {
  const [notice, setNotice] = useState("");

  const formik = useFormik({
    initialValues: {
      password: "",
      confirmPassword: "",
    },
    validationSchema: resetPasswordSchema,
    onSubmit: () => {
      setNotice(
        "Password reset is not connected to a recovery API on this server yet. Please contact your administrator or return to sign in."
      );
    },
  });

  return (
    <main className="auth-wrap">
      <AuthHero />

      <section className="auth-card" aria-labelledby="reset-heading">
        <h1 id="reset-heading">Reset password</h1>
        <p className="sub">Choose a new password for your account</p>

        {notice && (
          <div className="notice infobox" role="status">
            {notice}
          </div>
        )}

        <FormikForm formik={formik}>
          <Input
            name="password"
            label="New password"
            type="password"
            placeholder="Enter a new password"
            autoComplete="new-password"
            hint="Use at least 6 characters."
            required
            formik={formik}
          />

          <Input
            name="confirmPassword"
            label="Confirm new password"
            type="password"
            placeholder="Re-enter your new password"
            autoComplete="new-password"
            required
            formik={formik}
          />

          <Button type="submit" variant="auth" block>
            Update password
          </Button>
        </FormikForm>

        <p className="auth-foot">
          <Link to="/login" className="link auth-back-link">
            <ArrowLeft size={14} strokeWidth={2.2} aria-hidden="true" />
            <span>Back to sign in</span>
          </Link>
        </p>
      </section>
    </main>
  );
};

export default ResetPassword;
