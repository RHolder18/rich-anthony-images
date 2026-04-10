"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import Image from "next/image";
import type { GalleryItem } from "./gallery-types";
import { cloudinaryGalleryLoader } from "../lib/cloudinary-client";

interface Props {
  item: GalleryItem;
  onClick: () => void;
}

export default function GalleryImage({ item, onClick }: Props) {
  const [hovered, setHovered] = useState(false);
  const isCloudinaryAsset = !item.src.startsWith("/");

  return (
    <motion.button
      className="relative block w-full overflow-hidden bg-zinc-900 cursor-pointer focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-white/40"
      style={{ aspectRatio: "3 / 2" }}
      onHoverStart={() => setHovered(true)}
      onHoverEnd={() => setHovered(false)}
      onClick={onClick}
      aria-label={`View ${item.alt} in fullscreen`}
      initial={false}
    >
      {/* Image with zoom */}
      <motion.div
        className="absolute inset-0"
        animate={{ scale: hovered ? 1.07 : 1 }}
        transition={{ duration: 0.7, ease: [0.25, 0.46, 0.45, 0.94] }}
      >
        <Image
          src={item.src}
          alt={item.alt}
          fill
          className="object-cover"
          loader={isCloudinaryAsset ? cloudinaryGalleryLoader : undefined}
          sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
        />
      </motion.div>

      {/* Hover overlay */}
      <AnimatePresence>
        {hovered && (
          <motion.div
            className="absolute inset-0 flex items-end p-5"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.35, ease: "easeOut" }}
            style={{
              background:
                "linear-gradient(to top, rgba(0,0,0,0.72) 0%, rgba(0,0,0,0.18) 55%, transparent 100%)",
            }}
          >
            <p
              className="font-montserrat uppercase text-white/90"
              style={{ fontSize: "0.52rem", letterSpacing: "0.55em", paddingLeft: "0.55em" }}
            >
              {item.category}
            </p>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.button>
  );
}
