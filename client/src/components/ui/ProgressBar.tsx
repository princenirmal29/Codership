interface ProgressBarProps {
  value: number;
}

export default function ProgressBar({
  value,
}: ProgressBarProps) {
  return (
    <div className="flex items-center gap-3">

      <div role="progressbar" aria-label="Task completion" aria-valuemin={0} aria-valuemax={100} aria-valuenow={value} className="h-2 w-24 overflow-hidden rounded-full bg-neutral-100">

        <div
          className="h-full rounded-full bg-primary transition-all"
          style={{ width: `${value}%` }}
        />

      </div>

      <span className="text-xs font-medium text-neutral-700">
        {value}%
      </span>

    </div>
  );
}