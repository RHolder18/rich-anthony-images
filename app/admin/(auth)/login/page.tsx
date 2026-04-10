"use client";
import { motion } from "framer-motion";
import AdminLoginForm from "@/app/components/admin/AdminLoginForm";

export default function AdminLoginPage() {
  return (
    <main className="relative flex min-h-screen flex-col items-center justify-center bg-black px-6 text-white">
      {/* Subtle background texture */}
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-br from-zinc-900/40 via-black to-black" />

      {/* Back to site */}
      <a
        href="/"
        className="absolute top-6 left-6 inline-flex items-center rounded-full border border-white/25 bg-white/5 px-4 py-2 font-montserrat text-[0.65rem] uppercase tracking-[0.3em] text-white/80 transition-colors duration-300 hover:border-white/50 hover:text-white"
      >
        Back to site
      </a>

      <motion.div
        className="relative w-full max-w-sm"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.9, delay: 0.2, ease: [0.25, 0.46, 0.45, 0.94] }}
      >
        {/* Brand mark */}
        <div className="mb-16 text-center">
          <p className="font-montserrat text-xs uppercase tracking-[0.5em] text-white/80">
            Rich Anthony
          </p>
          <div className="mx-auto mt-6 h-px w-10 bg-white/30" />
          <p className="mt-6 font-montserrat text-xs uppercase tracking-[0.4em] text-white/60">
            Private Studio Access
          </p>
        </div>

        <AdminLoginForm />

        {/* Footer */}
        <p className="mt-16 text-center font-montserrat text-xs uppercase tracking-[0.3em] text-white/50">
          Restricted area
        </p>
      </motion.div>
    </main>
  );
}
