import { ReactNode } from "react";
import clsx from "clsx";

interface AuthCardProps {
  children: ReactNode;
  className?: string;
}

export default function AuthCard({
  children,
  className,
}: AuthCardProps) {
  return (
    <div
      className={clsx(
        "w-full max-w-[440px] rounded-2xl border border-neutral-300 bg-card p-10 shadow-md",
        className
      )}
    >
      {children}
    </div>
  );
}