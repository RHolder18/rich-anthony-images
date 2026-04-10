export default function GalleryGridSkeleton() {
  return (
    <section className="bg-black px-6 py-28 md:px-12 lg:px-24">
      {/* Heading skeleton */}
      <div className="mx-auto mb-20 max-w-6xl flex flex-col items-center gap-4">
        <div className="skeleton h-2 w-20 rounded" />
        <div className="skeleton h-8 w-64 rounded" />
        <div className="h-px w-16 bg-white/10" />
      </div>

      {/* Cards skeleton */}
      <div className="mx-auto max-w-6xl grid gap-x-8 gap-y-16 sm:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: 6 }).map((_, i) => (
          <div key={i} className="flex flex-col gap-4">
            <div className="skeleton aspect-[4/5] w-full" />
            <div className="flex flex-col gap-2 px-0.5">
              <div className="skeleton h-5 w-3/4 rounded" />
              <div className="skeleton h-3 w-1/4 rounded" />
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
