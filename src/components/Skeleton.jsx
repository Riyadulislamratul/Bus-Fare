export function RouteCardSkeleton() {
  return (
    <div
      aria-hidden="true"
      className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-700 dark:bg-slate-800/80"
    >
      <div className="flex items-center justify-between gap-3">
        <div className="space-y-2">
          <div className="skeleton-shimmer h-5 w-40 rounded-lg" />
          <div className="skeleton-shimmer h-3.5 w-28 rounded-lg" />
        </div>
        <div className="skeleton-shimmer h-6 w-24 rounded-full" />
      </div>
      <div className="mt-5 grid grid-cols-2 gap-3">
        <div className="skeleton-shimmer h-20 rounded-xl" />
        <div className="skeleton-shimmer h-20 rounded-xl" />
      </div>
      <div className="mt-3 skeleton-shimmer h-24 rounded-xl" />
    </div>
  );
}

export function MetricSkeleton() {
  return (
    <div aria-hidden="true" className="grid grid-cols-2 gap-3">
      <div className="skeleton-shimmer h-24 rounded-2xl" />
      <div className="skeleton-shimmer h-24 rounded-2xl" />
    </div>
  );
}

export function SearchListSkeleton() {
  return (
    <div aria-hidden="true" className="mt-4 space-y-2">
      <div className="skeleton-shimmer h-12 rounded-xl" />
      <div className="skeleton-shimmer h-12 rounded-xl" />
      <div className="skeleton-shimmer h-12 rounded-xl" />
    </div>
  );
}
