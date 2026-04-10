"use client";

import Image from "next/image";
import type { ProductView } from "@/lib/db/products";

interface ProductCardProps {
  product: ProductView;
  onClick: () => void;
  variant?: "gallery" | "prints";
}

function formatCurrency(amount: number) {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
  }).format(amount / 100);
}

export default function ProductCard({ product, onClick, variant = "gallery" }: ProductCardProps) {
  const isForSale = product.placement === "prints";
  const sizePrices = product.sizes?.map((size) => size.price) ?? [];
  const displayPrice = sizePrices.length > 0 ? Math.min(...sizePrices) : product.price;
  const imageAspect = variant === "prints" ? "aspect-[2/3]" : "aspect-[4/5]";

  return (
    <button
      onClick={onClick}
      className="group relative flex flex-col text-left focus:outline-none"
    >
      {/* Image container */}
      <div className={["relative w-full overflow-hidden bg-zinc-950", imageAspect].join(" ")}>
        {product.imageUrl ? (
          <Image
            src={product.imageUrl}
            alt={product.title}
            fill
            sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
            className="object-cover transition duration-700 ease-out group-hover:scale-[1.03]"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center">
            <span className="font-montserrat text-[0.55rem] uppercase tracking-[0.45em] text-white/20">No image</span>
          </div>
        )}
        {/* Gradient overlay — fades in on hover */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/65 via-black/10 to-transparent opacity-0 transition-opacity duration-700 group-hover:opacity-100" />
        {/* Overlay text — fades in on hover */}
        <div className="absolute inset-x-0 bottom-0 flex flex-col items-start p-6 opacity-0 transition-all duration-500 group-hover:opacity-100">
          <span className="font-montserrat text-[0.55rem] uppercase tracking-[0.5em] text-white/60">
            {isForSale ? "Fine Art Print" : "Gallery"}
          </span>
          <h3 className="mt-1.5 font-cormorant text-2xl leading-tight text-white">{product.title}</h3>
          {isForSale && (
            <span className="mt-2 font-montserrat text-[0.65rem] text-white/70">
              {formatCurrency(displayPrice)}
            </span>
          )}
        </div>
      </div>

      {/* Minimal label below — visible at rest, fades on hover */}
      <div className="mt-5 flex items-baseline justify-between px-0.5 transition-opacity duration-700 group-hover:opacity-30">
        <h3 className="font-cormorant text-xl text-white/90">{product.title}</h3>
        {isForSale && (
          <span className="font-montserrat text-[0.6rem] text-white/40">
            {formatCurrency(displayPrice)}
          </span>
        )}
      </div>
    </button>
  );
}
