import { useRef, useState } from "react";
import { useForm, FormProvider } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import { ArrowLeft, LoaderCircle, Mail } from "lucide-react";
import { Link, useLocation } from "react-router-dom";
import AuthCard from "../../components/auth/AuthCard";
import FormAlert from "../../components/auth/FormAlert";
import { Button, Input } from "../../components/ui";
import { HelpText } from "../../components/inputs/help-text";
import { forgotPasswordSchema } from "../../lib/auth-validation";
import { authService } from "../../services/auth-service";

export default function ForgotPassword() {
  const location = useLocation();
  const [submitted, setSubmitted] = useState(false);
  const [requestError, setRequestError] = useState("");
  const submittingRef = useRef(false);
  const form = useForm({
    resolver: yupResolver(forgotPasswordSchema),
    defaultValues: { email: location.state?.email || "" },
    mode: "onTouched",
  });

  async function handleSubmit({ email }) {
    if (submittingRef.current) return;
    submittingRef.current = true;
    setRequestError("");
    setSubmitted(false);

    try {
      await authService.forgotPassword(email.trim());
      setSubmitted(true);
    } catch (error) {
      const status = error?.response?.status;
      if (!error?.response || status >= 500 || status === 429) {
        setRequestError(
          "We could not process your request right now. Please try again."
        );
      } else {
        setSubmitted(true);
      }
    } finally {
      submittingRef.current = false;
    }
  }

  const emailError = form.formState.errors.email;

  return (
    <AuthCard
      title="Forgot password?"
      description="Enter the email address associated with your account."
    >
      {submitted ? (
        <div>
          <FormAlert type="success">
            If an account exists for that email, we have sent password reset instructions.
          </FormAlert>
          <p className="mb-5 text-center text-sm text-gray-600">
            The email may take a few minutes to arrive. Check your spam folder if needed.
          </p>
        </div>
      ) : null}

      <FormAlert>{requestError}</FormAlert>

      {!submitted && (
        <FormProvider {...form}>
          <form onSubmit={form.handleSubmit(handleSubmit)} noValidate>
            <label htmlFor="forgot-email" className="mb-2 block text-sm font-medium text-gray-700">
              Email address <span aria-hidden="true">*</span>
            </label>
            <div className="relative mb-1">
              <Mail
                className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-gray-400"
                aria-hidden="true"
              />
              <Input
                id="forgot-email"
                type="email"
                inputMode="email"
                autoComplete="email"
                placeholder="you@example.com"
                aria-invalid={!!emailError}
                aria-describedby={emailError ? "forgot-email-error" : undefined}
                className="h-11 pl-10"
                disabled={form.formState.isSubmitting}
                {...form.register("email")}
              />
            </div>
            {emailError?.message && (
              <HelpText
                id="forgot-email-error"
                error
                className="mt-1 block"
              >
                {emailError.message}
              </HelpText>
            )}

            <Button
              type="submit"
              disabled={form.formState.isSubmitting}
              className="mt-5 h-11 w-full bg-[#064e47] text-white hover:bg-[#053f39]"
            >
              {form.formState.isSubmitting ? (
                <>
                  <LoaderCircle className="size-4 animate-spin" aria-hidden="true" />
                  Sending...
                </>
              ) : (
                "Send reset link"
              )}
            </Button>
          </form>
        </FormProvider>
      )}

      <Link
        to="/admin-login"
        className="mt-5 flex items-center justify-center gap-2 text-sm font-medium text-[#064e47] hover:underline"
      >
        <ArrowLeft className="size-4" aria-hidden="true" />
        Back to login
      </Link>
    </AuthCard>
  );
}
