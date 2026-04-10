"use client";

import { useState, useCallback, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import GalleryImage from "./GalleryImage";
import Lightbox from "./Lightbox";
import type { Category, GalleryItem } from "./gallery-types";

interface Props {
  items: GalleryItem[];
  categories: Category[];
}

const containerVariants = {
  hidden: {},
  show: {
    transition: { staggerChildren: 0.07, delayChildren: 0.1 },
  },
};

const itemVariants = {
  hidden: { opacity: 0, y: 20 },
  show: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.75, ease: [0.25, 0.46, 0.45, 0.94] as [number, number, number, number] },
  },
};

export default function Gallery({ items, categories }: Props) {
  const [activeCategory, setActiveCategory] = useState<Category | "All">("All");
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);

  const filtered =
    activeCategory === "All"
      ? items
      : items.filter((i) => i.category === activeCategory);

  const openLightbox = useCallback((idx: number) => setLightboxIndex(idx), []);
  const closeLightbox = useCallback(() => setLightboxIndex(null), []);
  const goPrev = useCallback(
    () => setLightboxIndex((i) => (i === null ? null : (i - 1 + filtered.length) % filtered.length)),
    [filtered.length],
  );
  const goNext = useCallback(
    () => setLightboxIndex((i) => (i === null ? null : (i + 1) % filtered.length)),
    [filtered.length],
  );

  useEffect(() => {
    setLightboxIndex(null);
  }, [activeCategory]);

  useEffect(() => {
    if (activeCategory !== "All" && !categories.includes(activeCategory)) {
      setActiveCategory("All");
    }
  }, [activeCategory, categories]);

  return (
    <>
      <section id="gallery" className="bg-black py-24 px-6 md:px-12 lg:px-20">
        {/* Section header */}
        <div className="flex flex-col items-center mb-16" style={{ gap: "clamp(1.5rem, 3vw, 2.5rem)" }}>
          <h2
            className="font-cormorant font-light uppercase text-white leading-none"
            style={{ fontSize: "clamp(1.6rem, 3.5vw, 2.8rem)", letterSpacing: "0.16em" }}
          >
            Portfolio
          </h2>
          <div className="w-8 h-px bg-white/20" />

          {/* Category filter */}
          <nav className="flex items-center gap-8" aria-label="Gallery categories">
            {(["All", ...categories] as const).map((cat) => (
              <button
                key={cat}
                onClick={() => setActiveCategory(cat)}
                className="relative font-montserrat uppercase text-white/65 hover:text-white transition-colors duration-300 focus-visible:outline-none"
                style={{ fontSize: "0.7rem", letterSpacing: "0.18em" }}
                aria-pressed={activeCategory === cat}
              >
                {cat}
                {activeCategory === cat && (
                  <motion.div
                    layoutId="filter-underline"
                    className="absolute -bottom-1.5 left-0 right-0 h-px bg-white/50"
                    transition={{ duration: 0.4, ease: [0.25, 0.46, 0.45, 0.94] }}
                  />
                )}
              </button>
            ))}
          </nav>
        </div>

        {/* Grid */}
        <motion.div
          variants={containerVariants}
          initial="hidden"
          whileInView="show"
          viewport={{ once: true, margin: "-80px" }}
          className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-px bg-zinc-900"
        >
          <AnimatePresence initial={false}>
            {filtered.map((item, idx) => (
              <motion.div
                key={item.id}
                variants={itemVariants}
                exit={{ opacity: 0, scale: 0.95, transition: { duration: 0.2 } }}
                className="bg-black"
              >
                <GalleryImage item={item} onClick={() => openLightbox(idx)} />
              </motion.div>
            ))}
          </AnimatePresence>
        </motion.div>

        {filtered.length === 0 && (
          <p
            className="mt-10 text-center font-montserrat uppercase text-white/60 text-sm"
            style={{ letterSpacing: "0.25em", paddingLeft: "0.25em" }}
          >
            No images found in this category.
          </p>
        )}
      </section>

      <Lightbox
        item={lightboxIndex !== null ? filtered[lightboxIndex] : null}
        index={lightboxIndex}
        total={filtered.length}
        onClose={closeLightbox}
        onPrev={goPrev}
        onNext={goNext}
      />
    </>
  );
}
