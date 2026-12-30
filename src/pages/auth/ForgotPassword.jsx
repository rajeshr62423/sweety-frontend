import React, { useState } from "react";
import { useFormik } from "formik";
import { ArrowLeft } from "lucide-react";
import { Link } from "react-router-dom";
import Button from "../../components/common/Button";
import Input from "../../components/common/Input";
import FormikForm from "../../components/forms/FormikForm";
import { forgotPasswordSchema } from "../../validations/authSchema";
import AuthHero from "./AuthHero";

const ForgotPassword = () => {
  const [notice, setNotice] = useState("");

  const formik = useFormik({
    initialValues: {
      email: "",
    },
    validationSchema: forgotPasswordSchema,
    onSubmit: (values) => {
      const normalized = values.email.trim();
      setNotice(
        `Password recovery emails are not enabled yet on this server. No reset link was sent to ${normalized}. Please contact your administrator for help.`
      );
    },
  });

  return (
    <main className="auth-wrap">
      <AuthHero />

      <section className="auth-card" aria-labelledby="forgot-heading">
        <h1 id="forgot-heading">Forgot password?</h1>
        <p className="sub">
          Enter your account email to request a reset link
        </p>

        {notice && (
          <div className="notice infobox" role="status">
            {notice}
          </div>
        )}

        <FormikForm formik={formik}>
          <Input
            name="email"
            label="Email"
            type="email"
            placeholder="you@example.com"
            autoComplete="email"
            required
            formik={formik}
          />

          <Button type="submit" variant="auth" block>
            Request reset link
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

export default ForgotPassword;
