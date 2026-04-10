import "server-only";

export interface CloudinaryAsset {
  public_id: string;
  secure_url: string;
  created_at: string;
  tags?: string[];
  context?: {
    custom?: {
      alt?: string;
    };
  };
}

interface CloudinaryListResponse {
  resources: CloudinaryAsset[];
  next_cursor?: string;
}

function getCloudinaryConfig() {
  const cloudName = process.env.CLOUDINARY_CLOUD_NAME ?? process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME;
  const apiKey = process.env.CLOUDINARY_API_KEY;
  const apiSecret = process.env.CLOUDINARY_API_SECRET;

  if (!cloudName || !apiKey || !apiSecret) {
    throw new Error("Missing Cloudinary credentials. Set CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, CLOUDINARY_API_SECRET.");
  }

  return { cloudName, apiKey, apiSecret };
}

export async function listCloudinaryFolderAssets(folder: string): Promise<CloudinaryAsset[]> {
  const { cloudName, apiKey, apiSecret } = getCloudinaryConfig();
  const prefix = folder.replace(/^\/+|\/+$/g, "");
  const revalidateSeconds = Number(process.env.GALLERY_REVALIDATE_SECONDS ?? "300");

  const allResources: CloudinaryAsset[] = [];
  let nextCursor: string | undefined;

  do {
    const params = new URLSearchParams({
      max_results: "100",
      resource_type: "image",
      type: "upload",
      prefix,
      tags: "true",
      context: "true",
    });

    if (nextCursor) params.set("next_cursor", nextCursor);

    const response = await fetch(
      `https://api.cloudinary.com/v1_1/${cloudName}/resources/image/upload?${params.toString()}`,
      {
        headers: {
          Authorization: `Basic ${Buffer.from(`${apiKey}:${apiSecret}`).toString("base64")}`,
        },
        next: {
          revalidate: Number.isFinite(revalidateSeconds) ? revalidateSeconds : 300,
          tags: ["cloudinary-gallery"],
        },
      },
    );

    if (!response.ok) {
      const text = await response.text();
      throw new Error(`Cloudinary API error (${response.status}): ${text}`);
    }

    const data = (await response.json()) as CloudinaryListResponse;
    allResources.push(...data.resources);
    nextCursor = data.next_cursor;
  } while (nextCursor);

  return allResources;
}
