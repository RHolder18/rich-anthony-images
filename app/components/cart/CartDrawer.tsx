"use client";

import { useState } from "react";
import { useCart } from "./useCart";

interface CartDrawerProps {
  isOpen: boolean;
  onClose: () => void;
}

function formatCurrency(amount: number) {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
  }).format(amount / 100);
}

export default function CartDrawer({ isOpen, onClose }: CartDrawerProps) {
  const { items, subtotal, updateQuantity, removeItem, clear } = useCart();
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const handleCheckout = async () => {
    if (!items.length) return;
    setIsLoading(true);
    setErrorMessage(null);

    try {
      const response = await fetch("/api/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          items: items.map((item) => ({
            title: item.title,
            quantity: item.quantity,
            price: item.price,
            stripePriceId: item.stripePriceId,
          })),
        }),
      });

      const data = (await response.json()) as { url?: string; error?: string };

      if (!response.ok || !data.url) {
        console.error("Checkout error:", data);
        setErrorMessage("Checkout failed. Please try again.");
        setIsLoading(false);
        return;
      }

      clear();
      window.location.href = data.url;
    } catch (error) {
      console.error("Checkout error:", error);
      setErrorMessage("Checkout failed. Please try again.");
      setIsLoading(false);
    }
  };

  return (
    <div
      className={`fixed inset-0 z-50 ${isOpen ? "pointer-events-auto" : "pointer-events-none"}`}
      aria-hidden={!isOpen}
    >
      <div
        className={`absolute inset-0 bg-black/60 transition-opacity duration-300 ${
          isOpen ? "opacity-100" : "opacity-0"
        }`}
        onClick={onClose}
      />

      <aside
        className={`absolute right-0 top-0 h-full w-full max-w-md bg-black text-white shadow-2xl transition-transform duration-300 ${
          isOpen ? "translate-x-0" : "translate-x-full"
        }`}
      >
        <div className="flex items-center justify-between border-b border-white/10 px-6 py-5">
          <h3 className="font-cormorant text-2xl">Your Cart</h3>
          <button
            onClick={onClose}
            className="text-white/70 hover:text-white transition"
            aria-label="Close cart"
          >
            Close
          </button>
        </div>

        <div className="flex h-[calc(100%-180px)] flex-col gap-4 overflow-y-auto px-6 py-6">
          {items.length === 0 ? (
            <p className="text-white/60">Your cart is empty.</p>
          ) : (
            items.map((item) => (
              <div key={item.id} className="rounded-xl border border-white/10 p-4">
                <div className="flex items-start justify-between">
                  <div>
                    <p className="font-montserrat uppercase text-sm tracking-[0.2em] text-white/70">Print</p>
                    <h4 className="font-cormorant text-xl">{item.title}</h4>
                    {item.sizeLabel && (
                      <p className="mt-1 font-montserrat text-xs uppercase tracking-[0.2em] text-white/50">
                        {item.sizeLabel}
                      </p>
                    )}
                  </div>
                  <button
                    onClick={() => removeItem(item.id)}
                    className="text-xs text-white/50 hover:text-white"
                  >
                    Remove
                  </button>
                </div>

                <div className="mt-4 flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <button
                      onClick={() => updateQuantity(item.id, item.quantity - 1)}
                      className="h-8 w-8 rounded-full border border-white/20 text-white/70"
                    >
                      -
                    </button>
                    <span className="font-mono text-sm">{item.quantity}</span>
                    <button
                      onClick={() => updateQuantity(item.id, item.quantity + 1)}
                      className="h-8 w-8 rounded-full border border-white/20 text-white/70"
                    >
                      +
                    </button>
                  </div>
                  <span className="font-mono text-sm">{formatCurrency(item.price * item.quantity)}</span>
                </div>
              </div>
            ))
          )}
        </div>

        <div className="border-t border-white/10 px-6 py-5">
          <div className="flex items-center justify-between text-sm text-white/70">
            <span>Subtotal</span>
            <span className="font-mono text-white">{formatCurrency(subtotal)}</span>
          </div>
          {errorMessage ? (
            <p className="mt-4 text-sm text-red-300">{errorMessage}</p>
          ) : null}
          <button
            onClick={handleCheckout}
            disabled={!items.length || isLoading}
            className="mt-4 w-full rounded-full border border-white/60 px-6 py-3 text-sm uppercase tracking-[0.3em] text-white transition hover:bg-white hover:text-black disabled:opacity-40"
          >
            {isLoading ? "Redirecting..." : "Checkout"}
          </button>
        </div>
      </aside>
    </div>
  );
}
