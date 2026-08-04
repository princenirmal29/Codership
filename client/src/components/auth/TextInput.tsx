import { InputHTMLAttributes } from "react";
import clsx from "clsx";

interface TextInputProps
  extends InputHTMLAttributes<HTMLInputElement> {
  label: string;
  error?: string;
  required?: boolean;
}

export default function TextInput({
  label,
  error,
  required = false,
  className,
  id,
  ...props
}: TextInputProps) {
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

      <input
        id={id}
        className={clsx(
          "h-12 w-full rounded-xl border border-neutral-300 bg-card px-4 text-sm text-neutral-900 placeholder:text-neutral-500 outline-none transition-all",
          "focus:border-primary focus:ring-2 focus:ring-primary-light",
          error && "border-danger focus:border-danger focus:ring-red-100",
          className
        )}
        {...props}
      />

      {/* Error */}

      {error && (
        <p className="text-xs text-danger">
          {error}
        </p>
      )}

    </div>
  );
}