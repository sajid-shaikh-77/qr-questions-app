import { useState } from "react";
import { useFormContext } from "react-hook-form";
import { Eye, EyeOff } from "lucide-react";
import { Input } from "../ui";
import { HelpText } from "../inputs/help-text";

export default function PasswordField({
  name,
  label,
  placeholder,
  autoComplete = "new-password",
}) {
  const [showPassword, setShowPassword] = useState(false);
  const {
    register,
    formState: { errors },
  } = useFormContext();
  const error = errors[name];
  const inputId = `password-${name}`;

  return (
    <div className="mb-4">
      <label htmlFor={inputId} className="mb-2 block text-sm font-medium text-gray-700">
        {label} <span aria-hidden="true">*</span>
      </label>
      <div className="relative">
        <Input
          id={inputId}
          type={showPassword ? "text" : "password"}
          autoComplete={autoComplete}
          placeholder={placeholder}
          aria-invalid={!!error}
          aria-describedby={error ? `${inputId}-error` : undefined}
          className="h-11 pr-11"
          {...register(name)}
        />
        <button
          type="button"
          onClick={() => setShowPassword((visible) => !visible)}
          className="absolute right-2.5 top-1/2 flex size-8 -translate-y-1/2 items-center justify-center rounded-md text-gray-500 hover:bg-gray-100 hover:text-gray-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#064e47]"
          aria-label={showPassword ? `Hide ${label.toLowerCase()}` : `Show ${label.toLowerCase()}`}
          aria-pressed={showPassword}
        >
          {showPassword ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
        </button>
      </div>
      {error?.message && (
        <HelpText error id={`${inputId}-error`} className="mt-2 block">
          {error.message}
        </HelpText>
      )}
    </div>
  );
}
