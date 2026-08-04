import clsx from "clsx";


interface AuthDividerProps {
  text?: string;
}

export default function AuthDivider({
  text = "OR",
}: AuthDividerProps) {
  return (
    <div className="my-8 flex items-center gap-4">
      <div className="h-px flex-1 bg-neutral-300" />

      <span className="text-xs font-medium uppercase tracking-wide text-neutral-500">
        {text}
      </span>

      <div className="h-px flex-1 bg-neutral-300" />
    </div>
  );
}