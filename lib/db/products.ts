import { unstable_noStore } from "next/cache";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { resolvePublicImageUrl } from "@/lib/db/storage";

export interface ProductRecord {
  id: string;
  title: string;
  description: string | null;
  price: number;
  stripe_price_id: string | null;
  image_path: string | null;
  is_active: boolean;
  sort_order: number | null;
  placement: "gallery" | "prints" | null;
}

export interface ProductSizeRecord {
  id: string;
  product_id: string;
  label: string;
  width: number | null;
  height: number | null;
  price: number;
  stripe_price_id: string | null;
  sort_order: number | null;
}

export interface ProductSizeView {
  id: string;
  label: string;
  width: number | null;
  height: number | null;
  price: number;
  stripePriceId: string | null;
  sortOrder: number | null;
}

export interface ProductView {
  id: string;
  title: string;
  description: string | null;
  price: number;
  stripePriceId: string | null;
  imageUrl: string | null;
  placement: "gallery" | "prints" | null;
  sizes?: ProductSizeView[];
}

export async function getProducts(placement?: "gallery" | "prints"): Promise<ProductView[]> {
  unstable_noStore();
  const supabase = await createSupabaseServerClient();

  let query = supabase
    .from("products")
    .select("id,title,description,price,stripe_price_id,image_path,is_active,sort_order,placement")
    .eq("is_active", true)
    .order("created_at", { ascending: false });

  if (placement) {
    query = query.eq("placement", placement);
  }

  const { data, error } = await query.returns<ProductRecord[]>();

  if (error) {
    throw new Error(`Failed to load products: ${error.message}`);
  }

  const rows: ProductRecord[] = data ?? [];

  console.log("Fetched products:", rows.length);
  if (rows.length === 0) {
    console.warn("No products found in database");
  }

  let sizesByProduct = new Map<string, ProductSizeView[]>();
  if (rows.length > 0) {
    const ids = rows.map((row) => row.id);
    const { data: sizes } = await supabase
      .from("product_sizes")
      .select("id,product_id,label,width,height,price,stripe_price_id,sort_order")
      .in("product_id", ids)
      .order("sort_order", { ascending: true, nullsFirst: true })
      .returns<ProductSizeRecord[]>();

    for (const size of sizes ?? []) {
      const list = sizesByProduct.get(size.product_id) ?? [];
      list.push({
        id: size.id,
        label: size.label,
        width: size.width,
        height: size.height,
        price: size.price,
        stripePriceId: size.stripe_price_id ?? null,
        sortOrder: size.sort_order ?? null,
      });
      sizesByProduct.set(size.product_id, list);
    }
  }

  return rows.map((item) => ({
    id: item.id,
    title: item.title,
    description: item.description,
    price: item.price,
    stripePriceId: item.stripe_price_id,
    imageUrl: resolvePublicImageUrl(item.image_path),
    placement: item.placement ?? null,
    sizes: sizesByProduct.get(item.id) ?? [],
  }));
}
