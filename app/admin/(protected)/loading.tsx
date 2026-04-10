export default function AdminLoading() {
  return (
    <div className="mx-auto max-w-6xl px-10 py-12 flex flex-col gap-16">
      {/* Title */}
      <div className="flex flex-col gap-3">
        <div className="skeleton h-2 w-24 rounded" />
        <div className="skeleton h-9 w-56 rounded" />
      </div>
      {/* Stat cards */}
      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i} className="skeleton h-28 w-full" />
        ))}
      </div>
      {/* Content blocks */}
      <div className="flex flex-col gap-6">
        {Array.from({ length: 5 }).map((_, i) => (
          <div key={i} className="skeleton h-16 w-full" />
        ))}
      </div>
    </div>
  );
}
