export default function ChartCard() {
  return (
    <div className="rounded-2xl border border-neutral-300 bg-card p-6 shadow-sm">

      {/* Header */}

      <div className="mb-6 flex items-center justify-between">

        <h2 className="text-lg font-semibold text-neutral-900">
          Project Progress
        </h2>

        <button className="rounded-lg border border-neutral-300 px-3 py-2 text-sm">
          This Month
        </button>

      </div>

      {/* Placeholder */}

      <div className="flex h-[280px] items-center justify-center rounded-xl bg-neutral-100">

        <p className="text-neutral-500">
          Chart Coming Soon
        </p>

      </div>

      {/* Footer */}

      <div className="mt-6 flex gap-8">

        <div className="flex items-center gap-2">

          <div className="h-3 w-3 rounded-full bg-success"></div>

          <span className="text-sm">
            Completed 78%
          </span>

        </div>

        <div className="flex items-center gap-2">

          <div className="h-3 w-3 rounded-full bg-warning"></div>

          <span className="text-sm">
            Pending 22%
          </span>

        </div>

      </div>

    </div>
  );
}