"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import Image from "next/image";

const slides = [
  { src: "/hero-1.jpg", alt: "Wedding ceremony" },
  { src: "/hero-2.jpg", alt: "Wedding portrait" },
  { src: "/hero-3.jpg", alt: "Sports photography" },
  { src: "/hero-4.jpg", alt: "Portrait photography" },
];

export default function HeroSlideshow() {
  const [index, setIndex] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setIndex((prev) => (prev + 1) % slides.length);
    }, 7000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="absolute inset-0">
      <AnimatePresence>
        <motion.div
          key={index}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 2.8, ease: [0.45, 0, 0.55, 1] }}
          className="absolute inset-0 overflow-hidden"
        >
          <div className="absolute inset-0 ken-burns">
            <Image
              src={slides[index].src}
              alt={slides[index].alt}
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
