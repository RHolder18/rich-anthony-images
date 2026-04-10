"use client";

import { useState, useTransition } from "react";
import { motion, AnimatePresence } from "framer-motion";
import type { Print } from "../prints/prints-data";
import { formatPrice } from "../prints/prints-data";
import { createPrintCheckout } from "../actions/print-checkout";

interface Props {
  print: Print;
}

const labelStyle = { fontSize: "0.65rem", letterSpacing: "0.3em", paddingLeft: "0.3em" };

export default function PrintProduct({ print }: Props) {
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [isPending, startTransition] = useTransition();
  const [checkoutError, setCheckoutError] = useState("");
  const selected = print.sizes[selectedIndex];

  const handlePurchase = () => {
    setCheckoutError("");
    startTransition(async () => {
      try {
        await createPrintCheckout({
          slug: print.slug,
          sizeLabel: selected.label,
          priceUsd: selected.priceUsd,
          stripePriceId: selected.stripePriceId ?? "",
          title: print.title,
        });
      } catch (error) {
        console.error("Checkout failed", error);
        setCheckoutError("Unable to start checkout. Please try again.");
      }
    });
  };

  return (
    <div className="flex flex-col gap-10">

      {/* Title block */}
      <div className="flex flex-col gap-3">
        <p
          className="font-montserrat uppercase text-white/60"
          style={labelStyle}
        >
          {print.subtitle}
        </p>
        <h1
          className="font-cormorant font-light text-white leading-none"
          style={{ fontSize: "clamp(2rem, 4vw, 3.5rem)", letterSpacing: "0.1em" }}
        >
          {print.title}
        </h1>
      </div>

      <div className="w-8 h-px bg-white/15" />

      {/* Print details */}
      <div className="flex flex-col gap-3">
        <p
          className="font-montserrat font-light text-zinc-300 leading-relaxed text-sm"
        >
          {print.medium}
        </p>
        <p
          className="font-montserrat uppercase text-white/60"
          style={labelStyle}
        >
          {print.edition}
        </p>
      </div>

      {/* Size selector */}
      <div className="flex flex-col gap-5">
        <p className="font-montserrat uppercase text-white/60" style={labelStyle}>
          Size
        </p>
        <div className="flex flex-col gap-0 divide-y divide-white/[0.07]">
          {print.sizes.map((size, i) => (
            <button
              key={size.label}
              onClick={() => setSelectedIndex(i)}
              className="group relative flex items-center justify-between py-4 text-left focus-visible:outline-none"
            >
              {/* Active indicator */}
              <AnimatePresence>
                {selectedIndex === i && (
                  <motion.div
                    layoutId="size-indicator"
                    className="absolute left-0 top-0 bottom-0 w-px bg-white/40"
                    transition={{ duration: 0.35, ease: [0.25, 0.46, 0.45, 0.94] }}
                  />
                )}
              </AnimatePresence>

              <span
                className={`font-montserrat transition-colors duration-400 pl-4 ${
                  selectedIndex === i ? "text-white/80" : "text-white/50 group-hover:text-white/70"
                }`}
                style={{ fontSize: "clamp(0.62rem, 0.85vw, 0.7rem)", letterSpacing: "0.04em" }}
              >
                {size.dimensions}
              </span>
              <span
                className={`font-montserrat transition-colors duration-400 ${
                  selectedIndex === i ? "text-white/70" : "text-white/40 group-hover:text-white/60"
                }`}
                style={{ fontSize: "clamp(0.62rem, 0.85vw, 0.7rem)" }}
              >
                {formatPrice(size.priceUsd)}
              </span>
            </button>
          ))}
        </div>
      </div>

      {/* Price summary */}
      <div className="flex items-baseline justify-between py-5 border-t border-white/[0.08]">
        <p className="font-montserrat uppercase text-white/60" style={labelStyle}>
          Total
        </p>
        <motion.p
          key={selected.priceUsd}
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, ease: "easeOut" }}
          className="font-cormorant font-light text-white"
          style={{ fontSize: "clamp(1.4rem, 2.5vw, 2rem)", letterSpacing: "0.06em" }}
        >
          {formatPrice(selected.priceUsd)}
        </motion.p>
      </div>

      {/* Purchase */}
      <div className="flex flex-col gap-4">
        <button
          onClick={handlePurchase}
          disabled={isPending}
          className="group relative font-montserrat uppercase text-white/70 hover:text-white disabled:text-white/30 transition-colors duration-500 focus-visible:outline-none text-left"
          style={labelStyle}
        >
          {isPending ? "Redirecting…" : "Purchase Print"}
          <span className="absolute -bottom-1.5 left-[0.55em] right-0 h-px bg-white/0 group-hover:bg-white/25 transition-colors duration-500" />
        </button>

        <p
          className="font-montserrat text-zinc-400 leading-relaxed text-xs"
          style={{ letterSpacing: "0.2em" }}
        >
          Secure checkout via Stripe. Ships within 10 business days.
        </p>

        {checkoutError && (
          <p
            className="font-montserrat text-red-400/75"
            style={{ fontSize: "0.48rem", letterSpacing: "0.25em" }}
          >
            {checkoutError}
          </p>
        )}
      </div>

    </div>
  );
}
