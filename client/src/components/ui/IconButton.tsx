import { ButtonHTMLAttributes } from "react";
import clsx from "clsx";

type IconButtonProps = ButtonHTMLAttributes<HTMLButtonElement>;

export default function IconButton({
  children,
  className,
  ...props
}: IconButtonProps) {
 const baseStyles =
"inline-flex h-10 w-10 items-center justify-center rounded-xl border border-gray-200 bg-white text-gray-500 transition-all duration-200 hover:bg-gray-50 hover:text-gray-700 active:scale-95";

  return (
    <button
      className={clsx(baseStyles, className)}
      {...props}
    >
      {children}
    </button>
  );
}