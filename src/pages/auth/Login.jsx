import React, { useEffect } from "react";
import { useFormik } from "formik";
import { useDispatch, useSelector } from "react-redux";
import { Link, useLocation, useNavigate } from "react-router-dom";
import Button from "../../components/common/Button";
import Input from "../../components/common/Input";
import FormikForm from "../../components/forms/FormikForm";
import { postLoginResponseClear } from "../../redux/auth/action";
import { postLoginApi } from "../../redux/auth/api";
import { getRememberedEmail, setRememberedEmail } from "../../utils/storage";
import { loginSchema } from "../../validations/authSchema";
import AuthHero from "./AuthHero";

const Login = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();
  const { postLoginLoading, postLoginError, isAuthenticated } = useSelector(
    (state) => state.auth
  );

  const rememberedEmail = getRememberedEmail();
  const redirectPath = location.state?.from?.pathname || "/readings";

  useEffect(() => {
    if (isAuthenticated) {
      navigate(redirectPath, { replace: true });
    }
  }, [isAuthenticated, navigate, redirectPath]);

  useEffect(() => {
    return () => {
      dispatch(postLoginResponseClear());
    };
  }, [dispatch]);

  const formik = useFormik({
    initialValues: {
      email: rememberedEmail,
      password: "",
      rememberMe: Boolean(rememberedEmail),
    },
    validationSchema: loginSchema,
    onSubmit: async (values, helpers) => {
      const email = values.email.trim();
      if (values.rememberMe) {
        setRememberedEmail(email);
      } else {
        setRememberedEmail("");
      }

      const result = await dispatch(
        postLoginApi({
          email,
          password: values.password,
          rememberMe: Boolean(values.rememberMe),
        })
      );

      if (result.ok) {
        navigate(redirectPath, { replace: true });
      } else if (result.error?.fieldErrors) {
        Object.entries(result.error.fieldErrors).forEach(([field, msg]) => {
          helpers.setFieldError(field, msg);
          helpers.setFieldTouched(field, true, false);
        });
      }
    },
  });

  const signupSuccessMessage = location.state?.message || "";

  return (
    <>
      <main className="auth-wrap">
        <AuthHero />

        <section className="auth-card" aria-labelledby="login-heading">
          <h1 id="login-heading">Welcome back</h1>
          <p className="sub">Sign in to your account</p>

          {signupSuccessMessage && !postLoginError && (
            <div className="notice okbox" role="status">
              {signupSuccessMessage}
            </div>
          )}

          {postLoginError?.message && (
            <div className="notice errorbox" role="alert">
              {postLoginError.message}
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

            <Input
              name="password"
              label="Password"
              type="password"
              placeholder="Enter your password"
              autoComplete="current-password"
              required
              formik={formik}
            />

            <div className="form-row-between">
              <label className="checkbox-label">
                <input
                  type="checkbox"
                  name="rememberMe"
                  checked={formik.values.rememberMe}
                  onChange={formik.handleChange}
                />
                <span>Remember me</span>
              </label>

              <Link to="/forgot-password" className="link">
                Forgot password?
              </Link>
            </div>

            <Button
              type="submit"
              variant="auth"
              block
              loading={postLoginLoading}
            >
              {postLoginLoading ? "Signing in..." : "Sign in"}
            </Button>
          </FormikForm>

          <p className="auth-foot">
            Need an account?{" "}
            <Link to="/signup" className="link">
              Sign up
            </Link>
          </p>
        </section>
      </main>
    </>
  );
};

export default Login;
