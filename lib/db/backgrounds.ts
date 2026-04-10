import { unstable_noStore } from "next/cache";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { resolvePublicImageUrl } from "@/lib/db/storage";

export interface BackgroundView {
  id: string;
  imageUrl: string;
  alt: string;
}

const fallbackBackgrounds: BackgroundView[] = [
  { id: "fallback-1", imageUrl: "/hero-1.jpg", alt: "Wedding ceremony" },
  { id: "fallback-2", imageUrl: "/hero-2.jpg", alt: "Wedding portrait" },
  { id: "fallback-3", imageUrl: "/hero-3.jpg", alt: "Sports photography" },
  { id: "fallback-4", imageUrl: "/hero-4.jpg", alt: "Portrait photography" },
];

export async function getBackgrounds(): Promise<BackgroundView[]> {
  unstable_noStore();
  try {
    const supabase = await createSupabaseServerClient();

    const { data, error } = await supabase
      .from("backgrounds")
      .select("id,image_path,alt_text,active,sort_order")
      .eq("active", true)
      .order("sort_order", { ascending: true, nullsFirst: true })
      .returns<
        {
          id: string;
          image_path: string | null;
          alt_text: string | null;
          active: boolean;
          sort_order: number | null;
        }[]
      >();

    if (error) {
      console.warn("Failed to load backgrounds, using fallback:", error);
      return fallbackBackgrounds;
    }

    const rows: {
      id: string;
      image_path: string | null;
      alt_text: string | null;
      active: boolean;
      sort_order: number | null;
    }[] = data ?? [];

    const resolved = rows
      .map((item) => {
        const imageUrl = resolvePublicImageUrl(item.image_path);
        if (!imageUrl) return null;

        return {
          id: item.id,
          imageUrl,
          alt: item.alt_text || "Background image",
        } as BackgroundView;
      })
      .filter((item): item is BackgroundView => Boolean(item));

    console.log("Fetched backgrounds:", resolved.length);
    return resolved.length ? resolved : fallbackBackgrounds;
  } catch {
    console.warn("Background query failed, using fallback.");
    return fallbackBackgrounds;
  }
}
