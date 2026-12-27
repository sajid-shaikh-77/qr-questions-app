import { useRef, useState } from "react";
import { FormProvider, useForm } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import { CheckCircle2, LoaderCircle, LockKeyhole, Mail, UserRound } from "lucide-react";
import { Button, Card, CardContent, CardHeader, CardTitle } from "../ui";
import { useAuth } from "../../providers/auth-provider";
import PasswordField from "../auth/PasswordField";
import { changeAdminPasswordSchema } from "../../lib/auth-validation";
import { getChangePasswordError } from "../../lib/auth-errors";
import { authService } from "../../services/auth-service";

function getInitials(name, email) {
  if (name) {
    return name
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part[0].toUpperCase())
      .join("");
  }
  return email?.[0]?.toUpperCase() || "A";
}

export default function AdminSettings() {
  const { admin, logout } = useAuth();
  const profile = admin?.admin || admin;
  const name = profile?.fullName || profile?.name || "";
  const email = profile?.email || "";
  const [submitError, setSubmitError] = useState("");
  const [submitSuccess, setSubmitSuccess] = useState("");
  const submittingRef = useRef(false);
  const form = useForm({
    resolver: yupResolver(changeAdminPasswordSchema),
    defaultValues: {
      currentPassword: "",
      newPassword: "",
      confirmPassword: "",
    },
    mode: "onTouched",
  });

  async function handlePasswordChange({ currentPassword, newPassword }) {
    if (submittingRef.current) return;
    submittingRef.current = true;
    setSubmitError("");
    setSubmitSuccess("");

    try {
      await authService.changePassword({
        oldPassword: currentPassword,
        newPassword,
      });
      form.reset();
      setSubmitSuccess("Your password has been updated.");
    } catch (error) {
      if (error?.response?.status === 401) {
        logout();
        return;
      }
      setSubmitError(getChangePasswordError(error));
    } finally {
      submittingRef.current = false;
    }
  }

  return (
    <section className="mx-auto w-full max-w-3xl space-y-5">
      <header className="mb-6">
        <h1 className="text-2xl font-semibold text-[#064e47]">Settings</h1>
        <p className="mt-1 text-sm text-gray-600">
          Manage your admin account and password security.
        </p>
      </header>

      <Card className="shadow-sm">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base">
            <UserRound className="size-5 text-[#064e47]" aria-hidden="true" />
            Admin account
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-center gap-4 rounded-xl bg-[#f7fbf9] p-4">
            <div
              className="flex size-14 shrink-0 items-center justify-center rounded-full bg-[#064e47] text-lg font-semibold text-white"
              aria-hidden="true"
            >
              {getInitials(name, email)}
            </div>
            <div className="min-w-0">
              <p className="truncate font-semibold text-gray-900">
                {name || "Administrator"}
              </p>
              <p className="mt-1 flex min-w-0 items-center gap-1.5 truncate text-sm text-gray-600">
                <Mail className="size-4 shrink-0" aria-hidden="true" />
                <span className="truncate">{email || "Email unavailable"}</span>
              </p>
            </div>
          </div>

          <dl className="mt-5 grid gap-4 border-t pt-4 sm:grid-cols-2">
            <div>
              <dt className="text-xs font-medium uppercase tracking-wide text-gray-500">
                Full name
              </dt>
              <dd className="mt-1 break-words text-sm text-gray-900">
                {name || "Not provided"}
              </dd>
            </div>
            <div>
              <dt className="text-xs font-medium uppercase tracking-wide text-gray-500">
                Email address
              </dt>
              <dd className="mt-1 break-all text-sm text-gray-900">
                {email || "Not provided"}
              </dd>
            </div>
          </dl>
        </CardContent>
      </Card>

      <Card className="shadow-sm">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base">
            <LockKeyhole className="size-5 text-[#064e47]" aria-hidden="true" />
            Password &amp; security
          </CardTitle>
        </CardHeader>
        <CardContent>
          <p className="mb-5 text-sm leading-6 text-gray-600">
            Enter your current password, then choose a new password for your admin account.
          </p>
          {submitError && (
            <p className="mb-4 rounded-lg border border-red-200 bg-red-50 px-3 py-2.5 text-sm text-red-800" role="alert">
              {submitError}
            </p>
          )}
          {submitSuccess && (
            <p className="mb-4 flex items-start gap-2 rounded-lg border border-green-200 bg-green-50 px-3 py-2.5 text-sm text-green-800" role="status">
              <CheckCircle2 className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
              {submitSuccess}
            </p>
          )}
          <FormProvider {...form}>
            <form
              onSubmit={form.handleSubmit(handlePasswordChange)}
              noValidate
              className="space-y-1"
            >
              <PasswordField
                name="currentPassword"
                label="Current password"
                placeholder="Enter your current password"
                autoComplete="current-password"
              />
              <PasswordField
                name="newPassword"
                label="New password"
                placeholder="Enter a new password"
                autoComplete="new-password"
              />
              <PasswordField
                name="confirmPassword"
                label="Confirm new password"
                placeholder="Re-enter your new password"
                autoComplete="new-password"
              />
              <p className="-mt-1 mb-4 text-xs leading-5 text-gray-500">
                Use at least 12 characters with uppercase, lowercase, and a number.
              </p>
              <Button
                type="submit"
                disabled={form.formState.isSubmitting}
                className="h-11 w-full bg-[#064e47] text-white hover:bg-[#053f39] sm:w-auto"
              >
                {form.formState.isSubmitting ? (
                  <>
                    <LoaderCircle className="size-4 animate-spin" aria-hidden="true" />
                    Updating password...
                  </>
                ) : (
                  "Update password"
                )}
              </Button>
            </form>
          </FormProvider>
        </CardContent>
      </Card>
    </section>
  );
}
