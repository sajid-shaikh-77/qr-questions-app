import { useEffect, useRef, useState } from "react";
import { FormProvider, useForm } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { LoaderCircle } from "lucide-react";
import AuthCard from "../../components/auth/AuthCard";
import FormAlert from "../../components/auth/FormAlert";
import PasswordField from "../../components/auth/PasswordField";
import { Button } from "../../components/ui";
import { resetPasswordSchema } from "../../lib/auth-validation";
import { getResetPasswordError, getResetTokenError } from "../../lib/auth-errors";
import { authService } from "../../services/auth-service";

const passwordRequirements = [
  { label: "At least 8 characters", test: (value) => value.length >= 8 },
  { label: "One lowercase letter", test: (value) => /[a-z]/.test(value) },
  { label: "One uppercase letter", test: (value) => /[A-Z]/.test(value) },
  { label: "One number", test: (value) => /\d/.test(value) },
];

export default function ResetPassword() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const [token, setToken] = useState("");
  const [validationStatus, setValidationStatus] = useState("loading");
  const [validationError, setValidationError] = useState("");
  const [submitError, setSubmitError] = useState("");
  const submittingRef = useRef(false);

  const form = useForm({
    resolver: yupResolver(resetPasswordSchema),
    defaultValues: { password: "", confirmPassword: "" },
    mode: "onTouched",
  });

  const password = form.watch("password");

  useEffect(() => {
    const extractedToken = searchParams.get("token")?.trim() || "";

    if (!extractedToken) {
      setValidationStatus("invalid");
      setValidationError("This password reset link is missing a valid token.");
      return;
    }

    setToken(extractedToken);

    const cleanUrl = `${window.location.pathname}${window.location.hash}`;
    window.history.replaceState(window.history.state, document.title, cleanUrl);

    const controller = new AbortController();

    async function validateToken() {
      try {
        setValidationStatus("loading");
        setValidationError("");
        await authService.validateResetToken(extractedToken, controller.signal);
        setValidationStatus("valid");
      } catch (error) {
        if (error?.code === "ERR_CANCELED") return;
        setValidationStatus("invalid");
        setValidationError(getResetTokenError(error));
      }
    }

    validateToken();
    return () => controller.abort();
  }, [searchParams]);

  async function handleSubmit({ password: newPassword }) {
    if (submittingRef.current || validationStatus !== "valid" || !token) return;
    submittingRef.current = true;
    setSubmitError("");

    try {
      await authService.resetPassword(token, newPassword);
      navigate("/reset-password/success", { replace: true });
    } catch (error) {
      setSubmitError(getResetPasswordError(error));
      const status = error?.response?.status;
      if ([401, 404, 409, 410].includes(status)) {
        setValidationStatus("invalid");
        setValidationError(getResetTokenError(error));
      }
    } finally {
      submittingRef.current = false;
    }
  }

  if (validationStatus === "loading") {
    return (
      <AuthCard title="Reset password" description="Verifying your reset link...">
        <div className="flex min-h-32 items-center justify-center" role="status" aria-live="polite">
          <LoaderCircle className="size-7 animate-spin text-[#064e47]" aria-label="Verifying reset link" />
        </div>
      </AuthCard>
    );
  }

  if (validationStatus === "invalid") {
    return (
      <AuthCard title="Reset link unavailable" description="You cannot use this link to reset a password.">
        <FormAlert>{validationError}</FormAlert>
        <Link
          to="/forgot-password"
          className="flex h-11 items-center justify-center rounded-md bg-[#064e47] px-4 text-sm font-medium text-white hover:bg-[#053f39]"
        >
          Request a new reset link
        </Link>
      </AuthCard>
    );
  }

  return (
    <AuthCard title="Create new password" description="Choose a strong password you do not use elsewhere.">
      <FormAlert>{submitError}</FormAlert>
      <FormProvider {...form}>
        <form onSubmit={form.handleSubmit(handleSubmit)} noValidate>
          <PasswordField
            name="password"
            label="New password"
            placeholder="Enter a new password"
            autoComplete="new-password"
          />

          <div className="mb-4 grid grid-cols-1 gap-1 text-xs text-gray-600 sm:grid-cols-2" aria-live="polite">
            {passwordRequirements.map((requirement) => {
              const met = requirement.test(password || "");
              return (
                <span
                  key={requirement.label}
                  className={met ? "text-green-700" : ""}
                >
                  {met ? "✓" : "○"} {requirement.label}
                </span>
              );
            })}
          </div>

          <PasswordField
            name="confirmPassword"
            label="Confirm password"
            placeholder="Re-enter your new password"
            autoComplete="new-password"
          />

          <Button
            type="submit"
            disabled={form.formState.isSubmitting}
            className="mt-2 h-11 w-full bg-[#064e47] text-white hover:bg-[#053f39]"
          >
            {form.formState.isSubmitting ? (
              <>
                <LoaderCircle className="size-4 animate-spin" aria-hidden="true" />
                Resetting password...
              </>
            ) : (
              "Reset password"
            )}
          </Button>
        </form>
      </FormProvider>
    </AuthCard>
  );
}
