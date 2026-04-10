import type { ImageLoaderProps } from "next/image";

const cloudName = process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME;

export function cloudinaryGalleryLoader({ src, width, quality }: ImageLoaderProps): string {
  if (!cloudName) return src;

  const normalizedPublicId = src.replace(/^\/+/, "");
  const encodedPublicId = normalizedPublicId
    .split("/")
    .map((segment) => encodeURIComponent(segment))
    .join("/");
  const q = quality ?? 80;

  return [
    `https://res.cloudinary.com/${cloudName}/image/upload`,
    `f_auto,q_${q},c_fill,ar_3:2,g_auto,w_${width}`,
    encodedPublicId,
  ].join("/");
}
