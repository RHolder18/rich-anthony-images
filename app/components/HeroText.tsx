"use client";

import { motion } from "framer-motion";

const container = {
  hidden: {},
  show: {
    transition: {
      staggerChildren: 0.45,
      delayChildren: 1.1,
    },
  },
};

const reveal = {
  hidden: { opacity: 0, y: 22 },
  show: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 2.2,
      ease: [0.16, 1, 0.3, 1] as [number, number, number, number],
    },
  },
};

export default function HeroText() {
  return (
    <motion.div
      variants={container}
      initial="hidden"
      animate="show"
      className="flex flex-col items-center text-white text-center select-none"
      style={{ gap: "clamp(1.75rem, 3.5vw, 3rem)" }}
    >
      {/* Name block */}
      <motion.div
        variants={reveal}
        className="flex flex-col items-center"
        style={{ gap: "clamp(1rem, 1.8vw, 1.4rem)" }}
      >
        <h1
          className="font-cormorant font-light uppercase leading-none"
          style={{
            fontSize: "clamp(3rem, 7.5vw, 7.5rem)",
            letterSpacing: "0.14em",
          }}
        >
          Rich Anthony
        </h1>

        {/* Hairline */}
        <div className="w-14 h-px bg-white/20" />

        <p
          className="font-montserrat font-semibold uppercase text-white whitespace-nowrap mx-auto"
          style={{
            fontSize: "clamp(1.05rem, 2.2vw, 1.8rem)",
            letterSpacing: "clamp(0.18rem, 0.6vw, 0.62rem)",
          }}
        >
          Images
        </p>
      </motion.div>

      {/* Specialties */}
      <motion.p
        variants={reveal}
        className="font-montserrat font-medium uppercase text-white/90 whitespace-nowrap"
        style={{
          fontSize: "clamp(0.72rem, 1.25vw, 1.05rem)",
          letterSpacing: "clamp(0.12rem, 0.4vw, 0.36rem)",
        }}
      >
        Nature&ensp;&middot;&ensp;Sports&ensp;&middot;&ensp;Portraits
      </motion.p>
    </motion.div>
  );
}
