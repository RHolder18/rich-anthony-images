"use client";

import { useEffect, useCallback, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import Image from "next/image";
import type { GalleryItem } from "./gallery-types";
import { cloudinaryGalleryLoader } from "../lib/cloudinary-client";

interface Props {
  item: GalleryItem | null;
  index: number | null;
  total: number;
  onClose: () => void;
  onPrev: () => void;
  onNext: () => void;
}

export default function Lightbox({ item, index, total, onClose, onPrev, onNext }: Props) {
  const [chromeVisible, setChromeVisible] = useState(true);
  const hideTimer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const isCloudinaryAsset = item ? !item.src.startsWith("/") : false;

  const showChrome = useCallback(() => {
    setChromeVisible(true);
    clearTimeout(hideTimer.current);
    hideTimer.current = setTimeout(() => setChromeVisible(false), 3200);
  }, []);

  const handleKey = useCallback(
    (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      if (e.key === "ArrowLeft") { showChrome(); onPrev(); }
      if (e.key === "ArrowRight") { showChrome(); onNext(); }
    },
    [onClose, onPrev, onNext, showChrome],
  );

  // Keyboard listener
  useEffect(() => {
    if (!item) return;
    document.addEventListener("keydown", handleKey);
    showChrome();
    return () => {
      document.removeEventListener("keydown", handleKey);
      clearTimeout(hideTimer.current);
    };
  }, [item, handleKey, showChrome]);

  // Scroll lock
  useEffect(() => {
    if (!item) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => { document.body.style.overflow = prev; };
  }, [item]);

  const counter =
    index !== null
      ? `${String(index + 1).padStart(2, "0")} / ${String(total).padStart(2, "0")}`
      : "";

  return (
    <AnimatePresence>
      {item && (
        <motion.div
          className="fixed inset-0 z-50 flex items-center justify-center"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.55, ease: "easeInOut" }}
          role="dialog"
          aria-modal="true"
          aria-label="Image viewer"
          onMouseMove={showChrome}
          onClick={onClose}
          style={{ cursor: "zoom-out" }}
        >
          {/* Pure black backdrop */}
          <div className="absolute inset-0 bg-black" />

          {/* Image — cross-fades on navigation */}
          <AnimatePresence mode="wait">
            <motion.div
              key={item.src}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.38, ease: "easeInOut" }}
              className="relative z-10 flex items-center justify-center"
              style={{ width: "min(84vw, 1400px)", height: "min(88vh, 900px)", cursor: "default" }}
              onClick={(e) => e.stopPropagation()}
            >
              <Image
                src={item.src}
                alt={item.alt}
                fill
                className="object-contain"
                loader={isCloudinaryAsset ? cloudinaryGalleryLoader : undefined}
                sizes="84vw"
                priority
              />
            </motion.div>
          </AnimatePresence>

          {/* Chrome — fades out after idle */}
          <motion.div
            className="absolute inset-0 z-20 pointer-events-none"
            animate={{ opacity: chromeVisible ? 1 : 0 }}
            transition={{ duration: 0.7, ease: "easeInOut" }}
          >
            {/* Counter */}
            <p
              className="absolute top-7 left-8 font-montserrat text-white/50 pointer-events-none"
              style={{ fontSize: "0.6rem", letterSpacing: "0.4em", paddingLeft: "0.4em" }}
            >
              {counter}
            </p>

            {/* Category */}
            <p
              className="absolute bottom-8 left-1/2 -translate-x-1/2 font-montserrat uppercase text-white/50 pointer-events-none whitespace-nowrap"
              style={{ fontSize: "0.6rem", letterSpacing: "0.4em", paddingLeft: "0.4em" }}
            >
              {item.category}
            </p>

            {/* Close */}
            <button
              className="absolute top-6 right-6 pointer-events-auto p-3 text-white/45 hover:text-white transition-colors duration-500 focus-visible:outline-none"
              onClick={onClose}
              aria-label="Close"
              style={{ cursor: "pointer" }}
            >
              <svg width="13" height="13" viewBox="0 0 13 13" fill="none" stroke="currentColor" strokeWidth="0.75">
                <path d="M1 1l11 11M12 1L1 12" />
              </svg>
            </button>
          </motion.div>

          {/* Prev — full-height hit zone */}
          <motion.button
            className="absolute left-0 top-0 h-full w-20 z-20 flex items-center justify-start pl-6 text-white/40 hover:text-white/85 transition-colors duration-500 focus-visible:outline-none"
            animate={{ opacity: chromeVisible ? 1 : 0 }}
            transition={{ duration: 0.7, ease: "easeInOut" }}
            onClick={(e) => { e.stopPropagation(); showChrome(); onPrev(); }}
            aria-label="Previous image"
            style={{ cursor: "pointer" }}
          >
            <svg width="15" height="15" viewBox="0 0 15 15" fill="none" stroke="currentColor" strokeWidth="0.8">
              <path d="M9.5 1L3 7.5l6.5 6.5" />
            </svg>
          </motion.button>

          {/* Next — full-height hit zone */}
          <motion.button
            className="absolute right-0 top-0 h-full w-20 z-20 flex items-center justify-end pr-6 text-white/40 hover:text-white/85 transition-colors duration-500 focus-visible:outline-none"
            animate={{ opacity: chromeVisible ? 1 : 0 }}
            transition={{ duration: 0.7, ease: "easeInOut" }}
            onClick={(e) => { e.stopPropagation(); showChrome(); onNext(); }}
            aria-label="Next image"
            style={{ cursor: "pointer" }}
          >
            <svg width="15" height="15" viewBox="0 0 15 15" fill="none" stroke="currentColor" strokeWidth="0.8">
              <path d="M5.5 1L12 7.5 5.5 14" />
            </svg>
          </motion.button>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
