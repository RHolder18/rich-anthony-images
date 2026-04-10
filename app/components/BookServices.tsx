"use client";

import { motion } from "framer-motion";

const services = [
  {
    title: "Weddings",
    description:
      "Full-day coverage from preparation through reception. Every quiet moment, every burst of joy — preserved with intention.",
  },
  {
    title: "Events",
    description:
      "Galas, launches, conferences, and celebrations. Coverage that captures the atmosphere, not just the faces.",
  },
  {
    title: "Sports",
    description:
      "High-speed action, decisive moments, raw emotion. Built for athletes and organizations that demand precision.",
  },
  {
    title: "Portraits",
    description:
      "Environmental and studio portraiture for individuals, families, and executives. Still, considered, and personal.",
  },
];

const containerVariants = {
  hidden: {},
  show: { transition: { staggerChildren: 0.12, delayChildren: 0.1 } },
};

const itemVariants = {
  hidden: { opacity: 0, y: 18 },
  show: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.9,
      ease: [0.25, 0.46, 0.45, 0.94] as [number, number, number, number],
    },
  },
};

export default function BookServices() {
  return (
    <motion.div
      variants={containerVariants}
      initial="hidden"
      whileInView="show"
      viewport={{ once: true, margin: "-60px" }}
      className="grid grid-cols-1 sm:grid-cols-2 gap-px bg-white/[0.06]"
    >
      {services.map(({ title, description }) => (
        <motion.div
          key={title}
          variants={itemVariants}
          className="bg-black p-8 md:p-10 flex flex-col gap-4"
        >
          <h3
            className="font-cormorant font-light uppercase text-white leading-none"
            style={{ fontSize: "clamp(1.1rem, 1.8vw, 1.4rem)", letterSpacing: "0.14em" }}
          >
            {title}
          </h3>
          <p
            className="font-montserrat font-light text-zinc-300 leading-relaxed text-sm"
          >
            {description}
          </p>
        </motion.div>
      ))}
    </motion.div>
  );
}
