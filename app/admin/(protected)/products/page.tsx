import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import AdminProductCreateForm from "@/app/components/admin/AdminProductCreateForm";
import ProductCard from "@/app/components/admin/ProductCard";
import { resolvePublicImageUrl } from "@/lib/db/storage";

const inputCls = "w-full rounded-md border border-white/20 bg-white/[0.06] px-4 py-3 font-montserrat text-base text-white placeholder-white/40 transition-colors duration-200 focus:border-white/50 focus:outline-none";
const labelCls = "mb-1 font-montserrat text-base text-white/70";

export default async function AdminProductsPage() {
  const supabase = createSupabaseAdminClient();
  const { data: products } = await supabase
    .from("products")
    .select("id,title,description,price,stripe_price_id,image_path,sort_order,is_active,placement")
    .order("sort_order", { ascending: true, nullsFirst: true });

  const productIds = (products ?? []).map((product) => product.id);
  const { data: sizes } = productIds.length
    ? await supabase
        .from("product_sizes")
        .select("id,product_id,label,width,height,price,sort_order")
        .in("product_id", productIds)
    : { data: [] };

  const sizesByProduct = new Map<string, typeof sizes>();
  for (const size of sizes ?? []) {
    const list = sizesByProduct.get(size.product_id) ?? [];
    list.push(size);
    sizesByProduct.set(size.product_id, list);
  }
  const productImageNames = (products ?? [])
    .map((product) => product.image_path?.split("/").pop())
    .filter(Boolean) as string[];

  const galleryItems = (products ?? []).filter((product) => product.placement === "gallery");
  const printItems = (products ?? []).filter((product) => product.placement !== "gallery");

  return (
    <main className="flex flex-col gap-16">
      {/* Page header */}
      <div>
        <p className={labelCls}>Photo Manager</p>
        <h1 className="mt-3 font-cormorant text-4xl font-light text-white">Gallery & Prints</h1>
        <p className="mt-2 font-montserrat text-base text-zinc-300">
          Upload and manage the photos shown in your gallery and available for purchase.
        </p>
      </div>

      {/* Gallery items */}
      <section id="product-sections">
        <h2 className="mb-2 font-cormorant text-2xl font-light text-white">Gallery items</h2>
        <p className="mb-8 font-montserrat text-sm uppercase tracking-[0.3em] text-white/70">
          {galleryItems.length} total
        </p>
        {galleryItems.length === 0 ? (
          <div className="flex flex-col gap-3 py-16 text-center font-montserrat text-base text-zinc-300">
            <p>No gallery items yet.</p>
            <p>Upload a gallery-only image to keep the portfolio clean and non-purchasable.</p>
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-4 lg:grid-cols-3 xl:grid-cols-4">
            {galleryItems.map((product) => {
              const imageUrl = product.image_path ? resolvePublicImageUrl(product.image_path) : null;
              return (
                <ProductCard
                  key={product.id}
                  product={{
                    ...product,
                    sizes: (sizesByProduct.get(product.id) ?? []).map((size) => ({
                      id: size.id,
                      label: size.label,
                      width: size.width ?? null,
                      height: size.height ?? null,
                      price: size.price,
                    })),
                  }}
                  imageUrl={imageUrl}
                  showPrice={false}
                />
              );
            })}
          </div>
        )}
      </section>

      {/* Print products */}
      <section>
        <h2 className="mb-2 font-cormorant text-2xl font-light text-white">Print products</h2>
        <p className="mb-8 font-montserrat text-sm uppercase tracking-[0.3em] text-white/70">
          {printItems.length} total
        </p>
        {printItems.length === 0 ? (
          <div className="flex flex-col gap-3 py-16 text-center font-montserrat text-base text-zinc-300">
            <p>No print products yet.</p>
            <p>Upload a for-sale print to enable sizes, pricing, and checkout.</p>
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-4 lg:grid-cols-3 xl:grid-cols-4">
            {printItems.map((product) => {
              const imageUrl = product.image_path ? resolvePublicImageUrl(product.image_path) : null;
              return (
                <ProductCard
                  key={product.id}
                  product={{
                    ...product,
                    sizes: (sizesByProduct.get(product.id) ?? []).map((size) => ({
                      id: size.id,
                      label: size.label,
                      width: size.width ?? null,
                      height: size.height ?? null,
                      price: size.price,
                    })),
                  }}
                  imageUrl={imageUrl}
                />
              );
            })}
          </div>
        )}
      </section>

      {/* Add new print */}
      <section className="border-t border-white/[0.08] pt-12">
        <h2 className="mb-8 font-cormorant text-2xl font-light text-white">Add new print</h2>
        <p className="-mt-6 mb-8 font-montserrat text-sm text-white/50">
          Appears in: Gallery & Prints page
        </p>
        <AdminProductCreateForm
          inputCls={inputCls}
          labelCls={labelCls}
          existingNames={productImageNames}
        />
      </section>
    </main>
  );
}
