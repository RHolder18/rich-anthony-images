"use client";

import { usePathname } from "next/navigation";
import { useCart } from "./useCart";
import CartDrawer from "./CartDrawer";

export default function CartShell() {
  const { itemCount, isOpen, openCart, closeCart } = useCart();
  const pathname = usePathname();

  if (pathname?.startsWith("/admin")) {
    return null;
  }

  return (
    <>
      <button
        onClick={openCart}
        aria-label="Open cart"
        className="fixed bottom-6 right-6 z-40 flex items-center gap-2.5 border border-white/30 bg-black/80 px-5 py-3 font-montserrat text-[0.6rem] uppercase tracking-[0.4em] text-white backdrop-blur-md transition-all duration-300 hover:border-white/70 hover:bg-white hover:text-black"
      >
        <svg width="14" height="14" viewBox="0 0 14 14" fill="none" className="opacity-70">
          <path d="M1 1h2l1.5 7.5h6.5l1-5H4" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round" />
          <circle cx="6" cy="12" r="0.8" fill="currentColor" />
          <circle cx="10" cy="12" r="0.8" fill="currentColor" />
        </svg>
        {itemCount > 0 ? `${itemCount} item${itemCount > 1 ? "s" : ""}` : "Cart"}
      </button>
      <CartDrawer isOpen={isOpen} onClose={closeCart} />
    </>
  );
}
