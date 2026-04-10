import GalleryGridSkeleton from "@/app/components/products/GalleryGridSkeleton";

export default function RootLoading() {
  return (
    <div className="min-h-screen bg-black">
      {/* Hero skeleton */}
      <div className="skeleton h-screen w-full" />
      <GalleryGridSkeleton />
    </div>
  );
}
