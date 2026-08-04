import { Check } from "lucide-react";
import clsx from "clsx";

interface CheckboxProps {
  checked?: boolean;
  disabled?: boolean;
  onChange?: () => void;
}

export default function Checkbox({
  checked = false,
  disabled = false,
  onChange,
}: CheckboxProps) {
  return (
    <button
      type="button"
      onClick={onChange}
      disabled={disabled}
      className={clsx(
        "flex h-5 w-5 items-center justify-center rounded-md border transition-all duration-200",
        checked
          ? "border-primary bg-primary text-white"
          : "border-neutral-300 bg-white hover:border-primary",
        disabled && "cursor-not-allowed opacity-50"
      )}
    >
      {checked && <Check size={14} strokeWidth={3} />}
    </button>
  );
}