export default function DashboardLoading() {
  return (
    <div className="max-w-[var(--width-max)] mx-auto px-6 py-10 animate-pulse">
      {/* Page heading skeleton */}
      <div className="mb-8">
        <div className="h-8 w-48 bg-bg-tertiary rounded-lg mb-2" />
        <div className="h-4 w-72 bg-bg-tertiary rounded-md" />
      </div>

      {/* 4 stat cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 mb-8">
        {Array.from({ length: 4 }).map((_, i) => (
          <div
            key={i}
            className="bg-bg-primary border border-border rounded-2xl p-6 flex flex-col gap-3"
          >
            <div className="h-4 w-24 bg-bg-tertiary rounded" />
            <div className="h-8 w-16 bg-bg-tertiary rounded-lg" />
            <div className="h-3 w-32 bg-bg-tertiary rounded" />
          </div>
        ))}
      </div>

      {/* 3 action / content cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        {Array.from({ length: 3 }).map((_, i) => (
          <div
            key={i}
            className="bg-bg-primary border border-border rounded-2xl p-6 flex flex-col gap-4"
          >
            <div className="h-5 w-36 bg-bg-tertiary rounded" />
            <div className="space-y-2">
              <div className="h-3 w-full bg-bg-tertiary rounded" />
              <div className="h-3 w-5/6 bg-bg-tertiary rounded" />
              <div className="h-3 w-4/6 bg-bg-tertiary rounded" />
            </div>
            <div className="mt-auto h-9 w-28 bg-bg-tertiary rounded-lg" />
          </div>
        ))}
      </div>
    </div>
  );
}
