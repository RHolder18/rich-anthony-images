import Hero from "./components/Hero";
import GalleryGrid from "./components/products/GalleryGrid";
import InquiryForm from "./components/InquiryForm";
import PageViewTracker from "./components/PageViewTracker";
import { getBackgrounds } from "@/lib/db/backgrounds";
import { getProducts } from "@/lib/db/products";
import { fallbackGalleryItems } from "./components/gallery-data";

export const revalidate = 0;

type NormalizedProduct = {
  id: string;
  title: string;
  image_url: string;
  price: number;
};

export default async function Home() {
  const backgrounds = await getBackgrounds();

  let products = [];
  try {
    products = await getProducts("gallery");
  } catch {
    products = [];
  }

  const supabaseNormalized: NormalizedProduct[] = products
    .filter((item) => Boolean(item.imageUrl))
    .map((item) => ({
      id: item.id,
      title: item.title,
      image_url: item.imageUrl as string,
      price: item.price,
    }));

  const fallbackNormalized: NormalizedProduct[] = fallbackGalleryItems.map((item) => ({
    id: item.id,
    title: item.alt,
    image_url: item.src,
    price: 18000,
  }));

  const useFallbackGallery = supabaseNormalized.length === 0;
  const normalizedGallery = useFallbackGallery ? fallbackNormalized : supabaseNormalized;
  const galleryProducts = normalizedGallery.map((item) => ({
    id: item.id,
    title: item.title,
    description: useFallbackGallery ? "Sample work" : null,
    price: item.price,
    stripePriceId: null,
    imageUrl: item.image_url,
    placement: "gallery" as const,
    sizes: [],
  }));
  return (
    <main>
      <PageViewTracker />
      <Hero slides={backgrounds} />
      <GalleryGrid products={galleryProducts} showSampleLabel={useFallbackGallery} scrollLimit />
      <InquiryForm />
    </main>
  );
}
