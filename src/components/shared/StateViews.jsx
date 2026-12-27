"use client";

export function LoadingGridSkeleton({ count = 6 }) {
  return (
    <div
      aria-busy="true"
      aria-label="Loading content"
      className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8"
    >
      {Array.from({ length: count }).map((_, i) => (
        <div
          key={i}
          className="rounded-xl border border-near-black/10 bg-white/50 p-4 animate-pulse"
        >
          <div className="aspect-[2/3] w-full rounded-md bg-near-black/10 mb-4" />
          <div className="h-4 w-3/4 rounded bg-near-black/10 mb-2" />
          <div className="h-3 w-1/2 rounded bg-near-black/10" />
        </div>
      ))}
    </div>
  );
}

export function EmptyState({
  title = "Nothing here yet",
  description = "Try adjusting your filters or explore another collection.",
  actionLabel,
  onAction,
}) {
  return (
    <div className="w-full rounded-2xl border border-near-black/10 bg-[#f9f8f4] px-6 py-14 text-center max-w-xl mx-auto">
      <h2 className="font-serif text-2xl sm:text-3xl text-near-black mb-2">
        {title}
      </h2>
      <p className="font-sans text-sm text-near-black/65 leading-relaxed mb-6">
        {description}
      </p>
      {actionLabel && onAction && (
        <button
          type="button"
          onClick={onAction}
          className="px-6 py-2.5 rounded-full bg-near-black text-ivory font-sans text-[11px] uppercase tracking-[0.18em] font-medium hover:bg-black transition-colors"
        >
          {actionLabel}
        </button>
      )}
    </div>
  );
}

export function ErrorState({
  title = "Unable to load content",
  description = "Please check your connection or database configuration and try again.",
  onRetry,
}) {
  return (
    <div
      role="alert"
      className="w-full rounded-2xl border border-near-black/15 bg-[#f9f8f4] px-6 py-12 text-center max-w-xl mx-auto"
    >
      <h2 className="font-serif text-2xl text-near-black mb-2">{title}</h2>
      <p className="font-sans text-sm text-near-black/65 leading-relaxed mb-6">
        {description}
      </p>
      {onRetry && (
        <button
          type="button"
          onClick={onRetry}
          className="px-6 py-2.5 rounded-full bg-near-black text-ivory font-sans text-[11px] uppercase tracking-[0.18em] font-medium hover:bg-black transition-colors"
        >
          Try Again
        </button>
      )}
    </div>
  );
}
