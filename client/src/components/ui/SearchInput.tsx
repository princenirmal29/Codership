import { InputHTMLAttributes } from "react";
import { Search } from "lucide-react";
import clsx from "clsx";

type SearchInputProps =
  InputHTMLAttributes<HTMLInputElement>;

export default function SearchInput({
  className,
  ...props
}: SearchInputProps) {
  return (
    <div className={clsx("relative w-full max-w-[340px]", className)}>
        <Search size={18}
          className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"
        />

      <input
       className={clsx(
"h-10 w-full rounded-xl border border-gray-200 bg-white pl-11 pr-4 text-sm font-normal text-gray-900 placeholder:text-gray-400 transition-all duration-200 focus:border-[#2563EB] focus:outline-none focus:ring-2 focus:ring-blue-100",
          className
        )}
        {...props}
      />
    </div>
  );
}