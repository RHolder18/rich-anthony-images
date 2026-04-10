"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import Image from "next/image";

export interface BackgroundSlide {
  id: string;
  imageUrl: string;
  alt: string;
}

interface BackgroundSlideshowProps {
  slides: BackgroundSlide[];
}

export default function BackgroundSlideshow({ slides }: BackgroundSlideshowProps) {
  const [index, setIndex] = useState(0);
  const safeSlides = slides.length ? slides : [];

  useEffect(() => {
    if (!safeSlides.length) return;

    const interval = setInterval(() => {
      setIndex((prev) => (prev + 1) % safeSlides.length);
    }, 7000);

    return () => clearInterval(interval);
  }, [safeSlides.length]);

  if (!safeSlides.length) {
    return <div className="absolute inset-0 bg-black" />;
  }

  return (
    <div className="absolute inset-0">
      <AnimatePresence>
        <motion.div
          key={safeSlides[index].id}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 2.8, ease: [0.45, 0, 0.55, 1] }}
          className="absolute inset-0 overflow-hidden"
        >
          <div className="absolute inset-0 ken-burns">
            <Image
              src={safeSlides[index].imageUrl}
              alt={safeSlides[index].alt}
              fill
              priority={index === 0}
              loading={index === 0 ? "eager" : "lazy"}
              className="object-cover"
              sizes="100vw"
            />
          </div>
        </motion.div>
      </AnimatePresence>
    </div>
  );
}
