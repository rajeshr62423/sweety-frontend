import React, { useEffect } from "react";
import { useFormik } from "formik";
import { useDispatch, useSelector } from "react-redux";
import { Link, useNavigate } from "react-router-dom";
import Button from "../../components/common/Button";
import Input from "../../components/common/Input";
import FormikForm from "../../components/forms/FormikForm";
import Header from "../../components/layout/Header";
import { postSignupResponseClear } from "../../redux/auth/action";
import { postSignupApi } from "../../redux/auth/api";
import { signupSchema } from "../../validations/authSchema";
import AuthHero from "./AuthHero";

const Signup = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { postSignupLoading, postSignupError, isAuthenticated } = useSelector(
    (state) => state.auth
  );

  useEffect(() => {
    if (isAuthenticated) {
      navigate("/readings", { replace: true });
    }
  }, [isAuthenticated, navigate]);

  useEffect(() => {
    return () => {
      dispatch(postSignupResponseClear());
    };
  }, [dispatch]);

  const formik = useFormik({
    initialValues: {
      name: "",
      email: "",
      password: "",
      confirmPassword: "",
    },
    validationSchema: signupSchema,
    onSubmit: async (values, helpers) => {
      const result = await dispatch(
        postSignupApi({
          name: values.name.trim(),
          email: values.email.trim(),
          password: values.password,
        })
      );

      if (result.ok) {
        if (result.data?.user || result.data?.token) {
          navigate("/readings", { replace: true });
        } else {
          navigate("/login", {
            replace: true,
            state: {
              message: "Account created successfully. Please sign in.",
            },
          });
        }
      } else if (result.error?.fieldErrors) {
        Object.entries(result.error.fieldErrors).forEach(([field, msg]) => {
          helpers.setFieldError(field, msg);
          helpers.setFieldTouched(field, true, false);
        });
      }
    },
  });

  return (
    <>
      <Header />
      <main className="auth-wrap">
        <AuthHero />

        <section className="auth-card" aria-labelledby="signup-heading">
          <h1 id="signup-heading">Create your account</h1>
          <p className="sub">Track your blood glucose with ease</p>

          {postSignupError?.message && (
            <div className="notice errorbox" role="alert">
              {postSignupError.message}
            </div>
          )}

          <FormikForm formik={formik}>
            <Input
              name="name"
              label="Name"
              type="text"
              placeholder="Enter your name"
              autoComplete="name"
              required
              formik={formik}
            />

            <Input
              name="email"
              label="Email"
              type="email"
              placeholder="you@example.com"
              autoComplete="email"
              required
              formik={formik}
            />

            <Input
              name="password"
              label="Password"
              type="password"
              placeholder="Create a password"
              autoComplete="new-password"
              hint="Use at least 6 characters."
              required
              formik={formik}
            />

            <Input
              name="confirmPassword"
              label="Confirm password"
              type="password"
              placeholder="Re-enter your password"
              autoComplete="new-password"
              required
              formik={formik}
            />

            <Button
              type="submit"
              variant="auth"
              block
              loading={postSignupLoading}
            >
              {postSignupLoading ? "Creating account..." : "Create account"}
            </Button>
          </FormikForm>

          <p className="auth-foot">
            Already have an account?{" "}
            <Link to="/login" className="link">
              Log in
            </Link>
          </p>
        </section>
      </main>
    </>
  );
};

export default Signup;
