import * as Yup from "yup";

export const loginSchema = Yup.object({
  email: Yup.string()
    .trim()
    .email("Please enter a valid email address.")
    .required("Please enter your email address."),
  password: Yup.string().required("Please enter your password."),
  rememberMe: Yup.boolean(),
});

export const signupSchema = Yup.object({
  name: Yup.string()
    .trim()
    .min(2, "Name must be at least 2 characters.")
    .max(80, "Name must be 80 characters or fewer.")
    .required("Please enter your name."),
  email: Yup.string()
    .trim()
    .email("Please enter a valid email address.")
    .required("Please enter your email address."),
  password: Yup.string()
    .min(6, "Use at least 6 characters.")
    .required("Please create a password."),
  confirmPassword: Yup.string()
    .oneOf([Yup.ref("password"), null], "Passwords do not match.")
    .required("Please confirm your password."),
});

export const forgotPasswordSchema = Yup.object({
  email: Yup.string()
    .trim()
    .email("Please enter a valid email address.")
    .required("Please enter your email address."),
});

export const resetPasswordSchema = Yup.object({
  password: Yup.string()
    .min(6, "Use at least 6 characters.")
    .required("Please enter a new password."),
  confirmPassword: Yup.string()
    .oneOf([Yup.ref("password"), null], "Passwords do not match.")
    .required("Please confirm your new password."),
});
