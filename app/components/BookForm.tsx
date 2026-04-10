"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";

const EVENT_TYPES = ["Weddings", "Events", "Sports", "Portraits"] as const;

const fieldVariants = {
  hidden: { opacity: 0, y: 14 },
  show: (i: number) => ({
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.75,
      delay: i * 0.08,
      ease: [0.25, 0.46, 0.45, 0.94] as [number, number, number, number],
    },
  }),
};

const inputClass =
  "w-full bg-transparent border-b border-white/15 py-3 text-white/80 placeholder-white/40 " +
  "font-montserrat focus:outline-none focus:border-white/50 transition-colors duration-500 autofill:bg-black";

const labelClass =
  "block font-montserrat uppercase text-white/60 mb-2 text-sm";

export default function BookForm() {
  const [form, setForm] = useState({
    name: "",
    email: "",
    eventType: "",
    date: "",
    message: "",
  });
  const [status, setStatus] = useState<"idle" | "loading" | "error">("idle");
  const [errorMsg, setErrorMsg] = useState("");

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>,
  ) => setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatus("loading");
    setErrorMsg("");

    try {
      const response = await fetch("/api/booking-inquiry", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });

      const result = (await response.json()) as {
        success?: boolean;
        checkoutUrl?: string;
        error?: string;
      };

      if (!response.ok || !result.success || !result.checkoutUrl) {
        setStatus("error");
        setErrorMsg(result.error ?? "Something went wrong. Please try again.");
        return;
      }

      window.location.assign(result.checkoutUrl);
    } catch {
      setStatus("error");
      setErrorMsg("Something went wrong. Please try again.");
    }
  };

  const labelStyle = { fontSize: "0.65rem", letterSpacing: "0.3em", paddingLeft: "0.3em" };
  const valueStyle = { fontSize: "clamp(0.875rem, 1.2vw, 1rem)" };

  return (
    <AnimatePresence mode="wait">
      <motion.form
        key="form"
        onSubmit={handleSubmit}
        initial="hidden"
        whileInView="show"
        viewport={{ once: true, margin: "-40px" }}
        className="flex flex-col gap-10"
        noValidate
      >
          {/* Row — name + email */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
            <motion.div custom={0} variants={fieldVariants}>
              <label htmlFor="name" className={labelClass} style={labelStyle}>
                Name <span className="text-white/60">*</span>
              </label>
              <input
                id="name"
                name="name"
                type="text"
                autoComplete="name"
                required
                placeholder="Full name"
                value={form.name}
                onChange={handleChange}
                className={inputClass}
                style={valueStyle}
              />
            </motion.div>

            <motion.div custom={1} variants={fieldVariants}>
              <label htmlFor="email" className={labelClass} style={labelStyle}>
                Email <span className="text-white/60">*</span>
              </label>
              <input
                id="email"
                name="email"
                type="email"
                autoComplete="email"
                required
                placeholder="your@email.com"
                value={form.email}
                onChange={handleChange}
                className={inputClass}
                style={valueStyle}
              />
            </motion.div>
          </div>

          {/* Row — event type + date */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
            <motion.div custom={2} variants={fieldVariants}>
              <label htmlFor="eventType" className={labelClass} style={labelStyle}>
                Service <span className="text-white/60">*</span>
              </label>
              <select
                id="eventType"
                name="eventType"
                required
                value={form.eventType}
                onChange={handleChange}
                className={
                  inputClass +
                  " appearance-none cursor-pointer " +
                  (form.eventType ? "" : "text-white/40")
                }
                style={valueStyle}
              >
                <option value="" disabled hidden>
                  Select type
                </option>
                {EVENT_TYPES.map((t) => (
                  <option key={t} value={t} className="bg-black text-white">
                    {t}
                  </option>
                ))}
              </select>
            </motion.div>

            <motion.div custom={3} variants={fieldVariants}>
              <label htmlFor="date" className={labelClass} style={labelStyle}>
                Date
              </label>
              <input
                id="date"
                name="date"
                type="date"
                value={form.date}
                onChange={handleChange}
                className={inputClass + " [color-scheme:dark]"}
                style={valueStyle}
              />
            </motion.div>
          </div>

          {/* Message */}
          <motion.div custom={4} variants={fieldVariants}>
            <label htmlFor="message" className={labelClass} style={labelStyle}>
              Message
            </label>
            <textarea
              id="message"
              name="message"
              rows={4}
              placeholder="Tell me about your vision…"
              value={form.message}
              onChange={handleChange}
              className={inputClass + " resize-none leading-relaxed"}
              style={valueStyle}
            />
          </motion.div>

          {/* Stripe deposit note */}
          <motion.p
            custom={5}
            variants={fieldVariants}
            className="font-montserrat text-zinc-400 leading-relaxed text-xs"
            style={{ letterSpacing: "0.2em" }}
          >
            A $250 deposit is required to confirm your booking date.
            <br />
            You will be redirected to a secure Stripe checkout after submitting.
          </motion.p>

          {/* Error */}
          <AnimatePresence>
            {status === "error" && (
              <motion.p
                initial={{ opacity: 0, y: -6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.4 }}
                className="font-montserrat text-red-400/70"
                style={{ fontSize: "0.5rem", letterSpacing: "0.3em" }}
                role="alert"
              >
                {errorMsg}
              </motion.p>
            )}
          </AnimatePresence>

          {/* Submit */}
          <motion.div custom={6} variants={fieldVariants}>
            <button
              type="submit"
              disabled={status === "loading"}
              className="border border-white/40 px-10 py-4 font-montserrat uppercase text-sm tracking-[0.3em] text-white/80 transition-all duration-500 hover:border-white hover:text-white disabled:border-white/15 disabled:text-white/30 focus-visible:outline-none"
            >
              {status === "loading" ? "Sending…" : "Request a Session"}
            </button>
          </motion.div>
      </motion.form>
    </AnimatePresence>
  );
}
