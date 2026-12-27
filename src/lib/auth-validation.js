import * as yup from "yup";

export const forgotPasswordSchema = yup.object({
  email: yup
    .string()
    .trim()
    .required("Email is required.")
    .email("Enter a valid email address.")
    .max(254, "Email address is too long."),
});

export const resetPasswordSchema = yup.object({
  password: yup
    .string()
    .required("New password is required.")
    .min(8, "Password must be at least 8 characters.")
    .matches(/[a-z]/, "Include at least one lowercase letter.")
    .matches(/[A-Z]/, "Include at least one uppercase letter.")
    .matches(/\d/, "Include at least one number."),
  confirmPassword: yup
    .string()
    .required("Please confirm your new password.")
    .oneOf([yup.ref("password")], "Passwords do not match."),
});

export const changeAdminPasswordSchema = yup.object({
  currentPassword: yup.string().required("Current password is required."),
  newPassword: yup
    .string()
    .required("New password is required.")
    .min(12, "New password must be at least 12 characters.")
    .matches(/[a-z]/, "Include at least one lowercase letter.")
    .matches(/[A-Z]/, "Include at least one uppercase letter.")
    .matches(/\d/, "Include at least one number.")
    .test(
      "max-utf8-bytes",
      "New password must be no more than 72 bytes.",
      (value) => !value || new TextEncoder().encode(value).length <= 72
    ),
  confirmPassword: yup
    .string()
    .required("Please confirm your new password.")
    .oneOf([yup.ref("newPassword")], "Passwords do not match."),
});
