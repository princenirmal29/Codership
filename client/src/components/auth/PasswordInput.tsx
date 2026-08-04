"use client";

import { InputHTMLAttributes, useState } from "react";
import { Eye, EyeOff } from "lucide-react";
import clsx from "clsx";

interface PasswordInputProps
  extends Omit<InputHTMLAttributes<HTMLInputElement>, "type"> {
  label: string;
  error?: string;
  required?: boolean;
}

export default function PasswordInput({
  label,
  error,
  required = false,
  className,
  id,
  ...props
}: PasswordInputProps) {
  const [showPassword, setShowPassword] = useState(false);

  return (
    <div className="flex flex-col gap-2">
      {/* Label */}

      <label
        htmlFor={id}
        className="text-sm font-medium text-neutral-700"
      >
        {label}

        {required && (
          <span className="ml-1 text-danger">*</span>
        )}
      </label>

      {/* Input */}

      <div className="relative">
        <input
          id={id}
          type={showPassword ? "text" : "password"}
          className={clsx(
            "h-12 w-full rounded-xl border border-neutral-300 bg-card px-4 pr-12 text-sm text-neutral-900 placeholder:text-neutral-500 outline-none transition-all",
            "focus:border-primary focus:ring-2 focus:ring-primary-light",
            error &&
              "border-danger focus:border-danger focus:ring-red-100",
            className
          )}
          {...props}
        />

        <button
          type="button"
          onClick={() => setShowPassword(!showPassword)}
          className="absolute inset-y-0 right-0 flex w-12 items-center justify-center text-neutral-500 transition-colors hover:text-neutral-700"
        >
          {showPassword ? (
            <EyeOff size={18} />
          ) : (
            <Eye size={18} />
          )}
        </button>
      </div>

      {/* Error */}

      {error && (
        <p className="mt-2 text-xs text-danger">
          {error}
        </p>
      )}
    </div>
  );
}