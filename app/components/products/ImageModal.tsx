"use client";

import { AnimatePresence, motion } from "framer-motion";
import { useEffect, useState } from "react";
import type { ProductView } from "@/lib/db/products";

interface ImageModalProps {
  product: ProductView | null;
  onClose: () => void;
  onAdd: (product: ProductView, sizeLabel?: string | null, sizeId?: string | null) => void;
}

function formatCurrency(amount: number) {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
  }).format(amount / 100);
}

export default function ImageModal({ product, onClose, onAdd }: ImageModalProps) {
  const isForSale = product?.placement === "prints";
  const isMock = product?.id?.startsWith("mock") ?? false;
  const sizes = product?.sizes ?? [];
  const [selectedSize, setSelectedSize] = useState(sizes[0] ?? null);
  const displayPrice = selectedSize?.price ?? product?.price ?? 0;
  const categoryLabel = (product as ProductView & { category?: string })?.category ?? (isForSale ? "PRINT" : "GALLERY");

  const handleAddToCart = () => {
    if (!product) {
      return;
    }

    onAdd(
      {
        ...product,
        price: displayPrice,
        stripePriceId: selectedSize?.stripePriceId ?? product.stripePriceId,
      },
      selectedSize?.label ?? null,
      selectedSize?.id ?? null,
    );
  };

  useEffect(() => {
    setSelectedSize(product?.sizes?.[0] ?? null);
  }, [product?.id, product?.sizes]);

  return (
    <AnimatePresence>
      {product && (
        <motion.div
          key="modal-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.3 }}
          className="fixed inset-0 z-50 flex items-center justify-center px-4 py-8"
          style={{ background: "rgba(0,0,0,0.96)" }}
          onClick={onClose}
        >
          <motion.div
            key="modal-panel"
            initial={{ opacity: 0, y: 24, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 16, scale: 0.98 }}
            transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
            className="relative w-full max-w-6xl overflow-hidden bg-black text-white shadow-[0_32px_80px_rgba(0,0,0,0.8)]"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Close */}
            <button
              onClick={onClose}
              aria-label="Close"
              className="absolute right-6 top-6 z-10 p-2 text-white/40 transition-colors duration-500 hover:text-white focus-visible:outline-none"
            >
              <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
                <path d="M1 1l12 12M13 1L1 13" stroke="currentColor" strokeWidth="1" strokeLinecap="round" />
              </svg>
            </button>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-16 max-w-6xl mx-auto p-8 bg-black text-white">
              <div className="flex items-center justify-center bg-black">
                {product.imageUrl ? (
                  <>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={product.imageUrl}
                      alt={product.title}
                      className="max-h-[70vh] w-auto object-contain"
                    />
                  </>
                ) : (
                  <div className="flex h-64 w-full items-center justify-center bg-black">
                    <span className="font-montserrat text-xs uppercase tracking-[0.3em] text-white/30">No image</span>
                  </div>
                )}
              </div>

              <div className="flex flex-col justify-center">
                <p className="text-xs uppercase tracking-[0.3em] text-neutral-500">
                  {categoryLabel}
                </p>
                <h1 className="text-4xl md:text-5xl font-light tracking-wide mt-2">
                  {product.title}
                </h1>
                <div className="w-10 h-px bg-neutral-700 my-6" />
                {product.description && (
                  <p className="text-sm text-neutral-300 leading-relaxed">
                    {product.description}
                  </p>
                )}

                {isForSale && sizes.length > 0 && (
                  <div className="mt-8 border border-neutral-800 divide-y divide-neutral-800">
                    {sizes.map((size) => (
                      <div
                        key={size.id}
                        onClick={() => setSelectedSize(size)}
                        className={`flex justify-between items-center px-4 py-4 cursor-pointer transition ${
                          selectedSize?.id === size.id ? "bg-neutral-900 border-l-2 border-white" : ""
                        } hover:bg-neutral-900`}
                      >
                        <span className="text-sm text-neutral-300">{size.label}</span>
                        <span className="text-sm text-neutral-400">{formatCurrency(size.price)}</span>
                      </div>
                    ))}
                  </div>
                )}

                {isForSale && (
                  <>
                    <div className="mt-8">
                      <p className="text-xs uppercase tracking-[0.3em] text-neutral-500">Total</p>
                      <p className="text-3xl font-light mt-2">{formatCurrency(displayPrice)}</p>
                    </div>
                    {isMock ? (
                      <button
                        disabled
                        className="w-full py-4 bg-neutral-700 text-neutral-400 uppercase text-sm mt-6"
                      >
                        Preview Only
                      </button>
                    ) : (
                      <button
                        onClick={handleAddToCart}
                        className="w-full py-4 bg-white text-black uppercase text-sm mt-6 hover:opacity-90 transition"
                      >
                        Add to cart
                      </button>
                    )}
                    <p className="text-xs text-neutral-500 mt-2">
                      Secure checkout via Stripe. Ships within 10 business days.
                    </p>
                  </>
                )}
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

