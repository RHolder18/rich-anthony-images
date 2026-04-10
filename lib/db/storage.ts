const bucket = "images";

export function resolvePublicImageUrl(path: string | null): string | null {
  if (!path) return null;

  const base = process.env.NEXT_PUBLIC_SUPABASE_URL;
  if (!base) {
    throw new Error("Missing NEXT_PUBLIC_SUPABASE_URL.");
  }

  const cleaned = path.replace(/^\/+/, "");
  return `${base}/storage/v1/object/public/${bucket}/${cleaned}`;
}
