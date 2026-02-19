// Skeleton loading component (T044)

interface SkeletonProps {
  rows?: number;
  className?: string;
}

export function Skeleton({ rows = 5, className = "" }: SkeletonProps) {
  return (
    <div className={`flex flex-col gap-3 ${className}`} role="status" aria-label="Loading">
      {Array.from({ length: rows }, (_, i) => (
        <div
          key={i}
          data-testid="skeleton-row"
          className="animate-pulse flex items-center gap-3"
        >
          {/* Circle placeholder */}
          <div className="h-8 w-8 shrink-0 rounded-full bg-gray-200 dark:bg-gray-700" />

          {/* Bar placeholders */}
          <div className="flex flex-1 flex-col gap-2">
            <div className="h-3 w-3/4 rounded bg-gray-200 dark:bg-gray-700" />
            <div className="h-3 w-1/2 rounded bg-gray-200 dark:bg-gray-700" />
          </div>
        </div>
      ))}
      <span className="sr-only">Loading...</span>
    </div>
  );
}
