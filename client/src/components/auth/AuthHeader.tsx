import clsx from "clsx";

interface AuthHeaderProps {
  title: string;
  subtitle: string;
  className?: string;
}

export default function AuthHeader({
  title,
  subtitle,
  className,
}: AuthHeaderProps) {
  return (
    <div className={clsx("mb-8", className)}>
      <h1 className="text-h1 font-bold leading-h1 text-neutral-900">
        {title}
      </h1>

      <p className="mt-2 text-body leading-body text-neutral-500">
        {subtitle}
      </p>
    </div>
  );
}