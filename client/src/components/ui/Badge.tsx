import clsx from "clsx";

type BadgeProps = {
  children: React.ReactNode;
  variant?:
    | "success"
    | "warning"
    | "danger"
    | "primary"
    | "secondary"
    | "info";
};

export default function Badge({
  children,
  variant = "primary",
}: BadgeProps) {
 const baseStyles =
"inline-flex h-7 min-w-[72px] items-center justify-center rounded-full px-3 text-xs font-semibold";

  const variants = {
    success: "bg-green-500 text-white",

    warning: "bg-yellow-500 text-white",

    danger: "bg-red-500 text-white",

    primary: "bg-blue-600 text-white",

    secondary: "bg-gray-500 text-white",

    info: "bg-cyan-500 text-white",
  };

  return (
    <span
      className={clsx(
        baseStyles,
        variants[variant]
      )}
    >
      {children}
    </span>
  );
}