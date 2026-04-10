import { Metadata } from "next";
import GalleryGrid from "../components/products/GalleryGrid";
import { getProducts } from "@/lib/db/products";
import { mockPrints } from "@/lib/mock-data";

export const metadata: Metadata = {
  title: "Prints — Rich Anthony Photography",
  description: "Limited edition fine art prints. Archival pigment on museum-grade paper.",
};

export default async function PrintsPage() {
  let products = [];
  try {
    products = await getProducts("prints");
  } catch {
    products = [];
  }

  console.log("Fetched prints:", products);
  const fallbackPrints = mockPrints.map((item) => ({
    id: item.id,
    title: item.title,
    description: "Demo content",
    price: Math.round(item.price * 100),
    stripePriceId: null,
    imageUrl: item.image_url,
    placement: "prints" as const,
    sizes: (item.sizes ?? [{ label: "8x12", price: item.price }]).map((size, index) => ({
      id: `${item.id}-size-${index}`,
      label: size.label,
      price: Math.round(size.price * 100),
      stripePriceId: null,
      sortOrder: index,
    })),
  }));
  const finalPrints = products.length > 0 ? products : fallbackPrints;
  const isMock = finalPrints[0]?.id?.startsWith("mock") ?? false;

  return (
    <main className="bg-black min-h-screen">
      <div style={{ height: "clamp(3.25rem, 5vw, 4rem)" }} />

      <div className="max-w-[90rem] mx-auto px-6 md:px-12 lg:px-20 py-20 md:py-28 flex flex-col gap-20">

        {/* Header */}
        <header className="flex flex-col gap-7 max-w-lg">
          <h1
            className="font-cormorant font-light uppercase text-white leading-none"
            style={{ fontSize: "clamp(2.2rem, 5vw, 4rem)", letterSpacing: "0.14em" }}
          >
            Prints
          </h1>
          <div className="w-8 h-px bg-white/20" />
          <p
            className="font-montserrat font-light text-zinc-300 leading-relaxed text-base"
          >
            Limited edition archival prints, individually signed and numbered.
            Each image is printed on museum-grade Hahnemühle Photo Rag and
            ships in a hand-finished archival sleeve within 10 business days.
          </p>
        </header>

        {/* Grid */}
        <section aria-label="Available prints">
          <GalleryGrid
            products={finalPrints}
            showHeading={false}
            showSampleLabel={isMock}
            disablePurchase={isMock}
            variant="prints"
          />
        </section>

        {/* Footer note */}
        <div className="flex items-center gap-6 pt-4">
          <div className="flex-1 h-px bg-white/[0.06]" />
          <p
            className="font-montserrat text-white/50 shrink-0 text-xs"
            style={{ letterSpacing: "0.3em" }}
          >
            All prints ship worldwide
          </p>
          <div className="flex-1 h-px bg-white/[0.06]" />
        </div>

      </div>
    </main>
  );
}
