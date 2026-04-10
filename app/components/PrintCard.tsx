"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import Image from "next/image";
import Link from "next/link";
import type { Print } from "../prints/prints-data";
import { formatPrice } from "../prints/prints-data";

interface Props {
  print: Print;
  index: number;
}

export default function PrintCard({ print, index }: Props) {
  const [hovered, setHovered] = useState(false);
  const lowestPrice = print.sizes[0].priceUsd;

  return (
    <motion.div
      initial={{ opacity: 0, y: 22 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-60px" }}
      transition={{
        duration: 0.85,
        delay: (index % 3) * 0.1,
        ease: [0.25, 0.46, 0.45, 0.94] as [number, number, number, number],
      }}
    >
      <Link
        href={`/prints/${print.slug}`}
        className="group block focus-visible:outline-none"
        aria-label={`${print.title} — from ${formatPrice(lowestPrice)}`}
      >
        {/* Image container */}
        <div
          className="relative overflow-hidden bg-zinc-950"
          style={{ aspectRatio: "3 / 2" }}
          onMouseEnter={() => setHovered(true)}
          onMouseLeave={() => setHovered(false)}
        >
          <motion.div
            className="absolute inset-0"
            animate={{ scale: hovered ? 1.06 : 1 }}
            transition={{ duration: 0.85, ease: [0.25, 0.46, 0.45, 0.94] }}
          >
            <Image
              src={print.src}
              alt={print.title}
              fill
              className="object-cover"
              sizes="(max-width: 768px) 100vw, (max-width: 1280px) 50vw, 33vw"
            />
          </motion.div>

          {/* Hover overlay */}
          <AnimatePresence>
            {hovered && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.35 }}
                className="absolute inset-0"
                style={{
                  background:
                    "linear-gradient(to top, rgba(0,0,0,0.65) 0%, rgba(0,0,0,0.1) 50%, transparent 100%)",
                }}
              />
            )}
          </AnimatePresence>

          {/* Edition badge */}
          <div className="absolute top-4 left-4">
            <p
              className="font-montserrat uppercase text-white/60 text-xs"
              style={{ letterSpacing: "0.3em" }}
            >
              {print.edition}
            </p>
          </div>
        </div>

        {/* Meta row */}
        <div className="flex items-baseline justify-between pt-4 pb-1">
          <div className="flex flex-col gap-1">
            <h2
              className="font-cormorant font-light text-white group-hover:text-white/70 transition-colors duration-500"
              style={{ fontSize: "clamp(1rem, 1.4vw, 1.2rem)", letterSpacing: "0.08em" }}
            >
              {print.title}
            </h2>
            <p
              className="font-montserrat uppercase text-white/60 text-xs"
              style={{ letterSpacing: "0.3em" }}
            >
              {print.subtitle}
            </p>
          </div>

          <p
            className="font-montserrat text-zinc-300 group-hover:text-white transition-colors duration-500 shrink-0 ml-4 text-sm"
          >
            From {formatPrice(lowestPrice)}
          </p>
        </div>

        {/* Hairline */}
        <div className="h-px bg-white/[0.07] mt-4" />
      </Link>
    </motion.div>
  );
}
