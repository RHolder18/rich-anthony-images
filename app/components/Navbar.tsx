"use client";

import { useEffect, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";

const links = [
  { label: "Home", href: "/" },
  { label: "Gallery", href: "/#gallery" },
  { label: "Book", href: "/book" },
  { label: "Prints", href: "/prints" },
];

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [isFadingOut, setIsFadingOut] = useState(false);
  const pathname = usePathname();
  const router = useRouter();
  const cornerClicks = useRef(0);
  const cornerTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const fadeTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const isAdminRoute = pathname?.startsWith("/admin");

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 48);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (!target) return;
      const tag = target.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA" || target.isContentEditable) return;

      const key = e.key.toLowerCase();
      const shiftA = e.shiftKey && key === "a";

      if (shiftA) {
        setIsFadingOut(true);
        fadeTimer.current = window.setTimeout(() => {
          router.push("/admin");
        }, 700);
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      if (fadeTimer.current) {
        window.clearTimeout(fadeTimer.current);
      }
    };
  }, [router]);

  const handleScrollTop = () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleCornerClick = () => {
    cornerClicks.current += 1;
    if (cornerTimer.current) {
      window.clearTimeout(cornerTimer.current);
    }
    if (cornerClicks.current >= 5) {
      cornerClicks.current = 0;
      setIsFadingOut(true);
      fadeTimer.current = window.setTimeout(() => {
        router.push("/admin");
      }, 700);
      return;
    }
    cornerTimer.current = window.setTimeout(() => {
      cornerClicks.current = 0;
    }, 1500);
  };

  if (isAdminRoute) {
    return null;
  }

  return (
    <motion.header
      className="fixed top-0 left-0 right-0 z-40"
      animate={{ backgroundColor: scrolled ? "rgba(0,0,0,1)" : "rgba(0,0,0,0)" }}
      transition={{ duration: 0.6, ease: [0.25, 0.46, 0.45, 0.94] }}
    >
      <AnimatePresence>
        {isFadingOut && (
          <motion.div
            key="fade-to-black"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.65, ease: [0.4, 0, 0.2, 1] }}
            className="fixed inset-0 z-[9999] bg-black pointer-events-none flex items-center justify-center"
          >
            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.5, delay: 0.15, ease: "easeInOut" }}
              className="font-montserrat uppercase text-white/20 select-none"
              style={{ fontSize: "0.5rem", letterSpacing: "0.55em", paddingLeft: "0.55em" }}
            >
              Entering Studio
            </motion.p>
          </motion.div>
        )}
      </AnimatePresence>
      {mounted && (
        <button
          type="button"
          aria-hidden="true"
          tabIndex={-1}
          onClick={handleCornerClick}
          className="fixed bottom-0 right-0 z-50 h-8 w-8 opacity-0"
        />
      )}
      {/* Bottom border fades in on scroll */}
      <motion.div
        className="absolute bottom-0 left-0 right-0 h-px bg-white/10"
        animate={{ opacity: scrolled ? 1 : 0 }}
        transition={{ duration: 0.6, ease: "easeInOut" }}
      />

      <nav
        className="relative flex items-center justify-between px-8 md:px-14"
        style={{ height: "clamp(3.25rem, 5vw, 4rem)" }}
        aria-label="Primary navigation"
      >
        {/* Wordmark — left */}
        <Link
          href="/"
          onClick={handleScrollTop}
          className="font-cormorant font-light uppercase text-white/80 hover:text-white transition-colors duration-500 focus-visible:outline-none"
          style={{ fontSize: "clamp(0.75rem, 1.1vw, 0.85rem)", letterSpacing: "0.22em" }}
        >
          Rich Anthony Images
        </Link>

        {/* Links — right */}
        <ul className="flex items-center gap-8 md:gap-10 list-none m-0 p-0">
          {links.map(({ label, href }) => (
            <li key={label}>
              <Link
                href={href}
                onClick={label === "Home" ? handleScrollTop : undefined}
                className="group relative font-montserrat uppercase text-white/65 hover:text-white transition-colors duration-500 focus-visible:outline-none"
                style={{ fontSize: "0.72rem", letterSpacing: "0.18em" }}
              >
                {label}
                {/* Hairline underline on hover */}
                <span className="absolute -bottom-1 left-0 right-0 h-px bg-white/0 group-hover:bg-white/30 transition-colors duration-500" />
              </Link>
            </li>
          ))}
        </ul>
      </nav>
    </motion.header>
  );
}
