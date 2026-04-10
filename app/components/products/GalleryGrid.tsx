"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import type { ProductView } from "@/lib/db/products";
import ProductCard from "./ProductCard";
import ImageModal from "./ImageModal";
import CartToast from "../cart/CartToast";
import { useCart } from "../cart/useCart";

interface GalleryGridProps {
  products: ProductView[];
  showSampleLabel?: boolean;
  showHeading?: boolean;
  scrollLimit?: boolean;
  variant?: "gallery" | "prints";
}

export default function GalleryGrid({
  products,
  showSampleLabel = false,
  showHeading = true,
  scrollLimit = false,
  variant = "gallery",
}: GalleryGridProps) {
  const [active, setActive] = useState<ProductView | null>(null);
  const [showToast, setShowToast] = useState(false);
  const { addItem, openCart } = useCart();
  const gridRef = useRef<HTMLDivElement | null>(null);
  const [scrollHeight, setScrollHeight] = useState<number | null>(null);

  const hasProducts = products.length > 0;
  const shouldScroll = scrollLimit && products.length > 9;
  useEffect(() => {
    if (!shouldScroll) {
      setScrollHeight(null);
      return;
    }

    const measure = () => {
      const grid = gridRef.current;
      if (!grid) return;
      const items = Array.from(grid.children).slice(0, 9) as HTMLElement[];
      if (items.length === 0) return;
      const top = Math.min(...items.map((item) => item.getBoundingClientRect().top));
      const bottom = Math.max(...items.map((item) => item.getBoundingClientRect().bottom));
      const nextHeight = Math.max(0, Math.round(bottom - top));
      setScrollHeight(nextHeight || null);
    };

    const raf = window.requestAnimationFrame(measure);
    window.addEventListener("resize", measure);
    return () => {
      window.cancelAnimationFrame(raf);
      window.removeEventListener("resize", measure);
    };
  }, [products.length, shouldScroll]);

  const scrollStyle = shouldScroll && scrollHeight
    ? {
        maxHeight: scrollHeight,
        overflowY: "auto" as const,
        paddingRight: "0.5rem",
      }
    : undefined;

  const gridClassName = [
    variant === "prints" ? "grid gap-x-6 gap-y-14" : "grid gap-x-10 gap-y-24",
    variant === "prints" ? "sm:grid-cols-2 lg:grid-cols-2" : "sm:grid-cols-2 lg:grid-cols-3",
    shouldScroll ? "scrollbar-hide" : null,
  ]
    .filter(Boolean)
    .join(" ");

  const handleAdd = (product: ProductView, sizeLabel?: string | null, sizeId?: string | null) => {
    addItem({
      id: sizeId ? `${product.id}:${sizeId}` : product.id,
      title: product.title,
      price: product.price,
      quantity: 1,
      stripePriceId: product.stripePriceId,
      imageUrl: product.imageUrl,
      sizeLabel: sizeLabel ?? null,
    });
    openCart();
    setShowToast(true);
    setTimeout(() => setShowToast(false), 2200);
  };

  const emptyCopy = useMemo(
    () => (
      <p className="text-center font-montserrat text-sm text-white/40">No products yet — add your first print in admin.</p>
    ),
    [],
  );

  return (
    <section id="gallery" className="bg-black px-6 py-36 md:px-12 lg:px-24">
      {showHeading && (
        <div className="mx-auto mb-28 max-w-6xl text-center">
          {showSampleLabel && (
            <div className="mb-4 inline-flex items-center gap-2 border border-white/20 px-4 py-1.5">
              <span className="font-montserrat text-xs uppercase tracking-[0.2em] text-white/60">
                Sample Work
              </span>
            </div>
          )}
          <span className="font-montserrat text-sm uppercase tracking-[0.2em] text-white/60">
            Portfolio
          </span>
          <h2 className="mt-4 font-cormorant text-5xl font-light text-white">Gallery</h2>
          <div className="mx-auto mt-6 h-px w-16 bg-white/20" />
        </div>
      )}

      {/* Gallery grid */}
      <div className="mx-auto max-w-6xl">
        {hasProducts ? (
          shouldScroll ? (
            <div className="scrollbar-hide" style={scrollStyle}>
              <div ref={gridRef} className={gridClassName}>
                {products.map((product) => (
                  <ProductCard
                    key={product.id}
                    product={product}
                    variant={variant}
                    onClick={() => setActive(product)}
                  />
                ))}
              </div>
            </div>
          ) : (
            <div ref={gridRef} className={gridClassName}>
              {products.map((product) => (
                <ProductCard
                  key={product.id}
                  product={product}
                  variant={variant}
                  onClick={() => setActive(product)}
                />
              ))}
            </div>
          )
        ) : (
          <div className="col-span-full">{emptyCopy}</div>
        )}
      </div>

      <ImageModal product={active} onClose={() => setActive(null)} onAdd={handleAdd} />
      <CartToast message="Added to cart" show={showToast} />
    </section>
  );
}
