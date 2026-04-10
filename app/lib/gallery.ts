import "server-only";

import type { GalleryItem } from "../components/gallery-types";
import { fallbackGalleryItems } from "../components/gallery-data";
import { listCloudinaryFolderAssets, type CloudinaryAsset } from "./cloudinary-server";

export interface GalleryContent {
  items: GalleryItem[];
  categories: string[];
}

function toTitleCase(input: string): string {
  return input
    .replace(/[-_]+/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .replace(/\b\w/g, (char) => char.toUpperCase());
}

function humanizeFromPublicId(publicId: string): string {
  const filename = publicId.split("/").pop() ?? publicId;
  return toTitleCase(filename);
}

function deriveCategory(asset: CloudinaryAsset, folder: string): string {
  if (asset.tags && asset.tags.length > 0) {
    return toTitleCase(asset.tags[0]);
  }

  const normalizedFolder = folder.replace(/^\/+|\/+$/g, "");
  if (asset.public_id.startsWith(`${normalizedFolder}/`)) {
    const relative = asset.public_id.slice(normalizedFolder.length + 1);
    const [segment] = relative.split("/");
    if (segment && segment !== relative) {
      return toTitleCase(segment);
    }
  }

  return "Portfolio";
}

function mapAssetsToGalleryItems(assets: CloudinaryAsset[], folder: string): GalleryItem[] {
  return assets
    .sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime())
    .map((asset) => ({
      id: asset.public_id,
      src: asset.public_id,
      alt: asset.context?.custom?.alt?.trim() || humanizeFromPublicId(asset.public_id),
      category: deriveCategory(asset, folder),
    }));
}

function buildCategories(items: GalleryItem[]): string[] {
  const categories: string[] = [];
  for (const item of items) {
    if (!categories.includes(item.category)) {
      categories.push(item.category);
    }
  }
  return categories;
}

export async function getGalleryContent(): Promise<GalleryContent> {
  const folder = process.env.CLOUDINARY_GALLERY_FOLDER ?? "portfolio";

  try {
    const assets = await listCloudinaryFolderAssets(folder);
    if (assets.length === 0) {
      return {
        items: fallbackGalleryItems,
        categories: buildCategories(fallbackGalleryItems),
      };
    }

    const items = mapAssetsToGalleryItems(assets, folder);
    return {
      items,
      categories: buildCategories(items),
    };
  } catch (error) {
    console.error("Failed to load Cloudinary gallery, falling back to local images.", error);
    return {
      items: fallbackGalleryItems,
      categories: buildCategories(fallbackGalleryItems),
    };
  }
}
