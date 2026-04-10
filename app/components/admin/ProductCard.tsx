"use client";

import { useState, useTransition } from "react";
import Image from "next/image";
import AdminModal from "@/app/components/admin/AdminModal";
import {
  updateProduct,
  deleteProduct,
  toggleProductActive,
} from "@/app/actions/admin";

interface Product {
  id: string;
  title: string;
  description: string | null;
  price: number | null;
  stripe_price_id: string | null;
  image_path: string | null;
  sort_order: number | null;
  is_active: boolean | null;
  placement: "gallery" | "prints" | null;
  sizes?: Array<{
    id: string;
    label: string;
    width: number | null;
    height: number | null;
    price: number;
  }>;
}

const inputCls =
  "w-full rounded-md border border-white/20 bg-white/[0.06] px-4 py-3 font-montserrat text-base text-white placeholder-white/40 transition-colors focus:border-white/40 focus:outline-none";
const labelCls = "mb-1 block font-montserrat text-xs uppercase tracking-[0.25em] text-white/70";

export default function ProductCard({
  product,
  imageUrl,
  showPrice = true,
}: {
  product: Product;
  imageUrl: string | null;
  showPrice?: boolean;
}) {
  const [editOpen, setEditOpen] = useState(false);
  const [isActive, setIsActive] = useState(product.is_active ?? false);
  const [isPending, startTransition] = useTransition();
  const [isDeleting, setIsDeleting] = useState(false);
  const [placement, setPlacement] = useState<"gallery" | "prints">(
    product.placement ?? "prints"
  );
  const [sizes, setSizes] = useState<Array<{ label: string; width: string; height: string; price: string }>>(
    (product.sizes ?? []).map((size) => ({
      label: size.label,
      width: size.width?.toString() ?? "",
      height: size.height?.toString() ?? "",
      price: (size.price / 100).toFixed(2),
    }))
  );

  function handleToggle() {
    const next = !isActive;
    setIsActive(next); // optimistic
    const fd = new FormData();
    fd.set("id", product.id);
    fd.set("is_active", next ? "1" : "0");
    startTransition(() => {
      toggleProductActive(fd).catch(() => setIsActive(!next)); // revert on failure
    });
  }

  async function handleDelete() {
    if (!confirm(`Delete "${product.title || "Untitled"}"? This cannot be undone.`)) return;
    setIsDeleting(true);
    const fd = new FormData();
    fd.set("id", product.id);
    await deleteProduct(fd);
  }

  return (
    <>
      <div
        className={[
          "group flex flex-col overflow-hidden rounded-lg border border-white/[0.09] bg-white/[0.015] transition-all duration-300 hover:border-white/[0.2]",
          isDeleting ? "pointer-events-none opacity-40" : "",
        ].join(" ")}
      >
        {/* Image */}
        <div className="relative aspect-[3/4] w-full overflow-hidden bg-zinc-900">
          {imageUrl ? (
            <Image
              src={imageUrl}
              alt={product.title}
              fill
              sizes="(max-width: 768px) 50vw, (max-width: 1280px) 33vw, 25vw"
              className="object-cover transition-transform duration-700 group-hover:scale-[1.04]"
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center">
              <span className="font-montserrat text-[0.55rem] uppercase tracking-[0.3em] text-white/25">
                No image
              </span>
            </div>
          )}

          {/* Status pill */}
          <div className="absolute left-3 top-3 flex items-center gap-1.5 rounded-full bg-black/50 px-2 py-1 backdrop-blur-sm">
            <span
              className={[
                "h-1.5 w-1.5 flex-shrink-0 rounded-full",
                isActive ? "bg-emerald-400" : "bg-white/30",
              ].join(" ")}
            />
            <span className="font-montserrat text-[0.5rem] uppercase tracking-[0.2em] text-white/75">
              {isActive ? "Live" : "Hidden"}
            </span>
          </div>
        </div>

        {/* Caption */}
        <div className="px-4 pb-3 pt-3.5">
          <p className="truncate font-montserrat text-base text-white/90">
            {product.title || "Untitled"}
          </p>
          {showPrice && (
            <p className="mt-0.5 font-montserrat text-sm text-white/70">
              ${((product.price ?? 0) / 100).toFixed(2)}
            </p>
          )}
          {showPrice && (
            <p className="mt-1 font-montserrat text-[0.6rem] uppercase tracking-[0.25em] text-white/45">
              {(product.sizes?.length ?? 0) > 0
                ? `${product.sizes?.length} size${product.sizes?.length === 1 ? "" : "s"}`
                : "Single price"}
              {product.stripe_price_id ? " · Stripe linked" : " · Stripe pending"}
            </p>
          )}
        </div>

        {/* Action bar — always visible */}
        <div className="mt-auto flex items-stretch border-t border-white/[0.07]">
          <button
            type="button"
            onClick={() => setEditOpen(true)}
            className="flex flex-1 items-center justify-center gap-1.5 py-2.5 font-montserrat text-[0.55rem] uppercase tracking-[0.2em] text-white/40 transition-colors hover:bg-white/[0.05] hover:text-white/85"
          >
            <svg width="11" height="11" viewBox="0 0 12 12" fill="none">
              <path d="M8.5 1.5l2 2-6.5 6.5H2V7.5l6.5-6z" stroke="currentColor" strokeWidth="1.2" strokeLinejoin="round" />
            </svg>
            Edit
          </button>
          <div className="w-px bg-white/[0.07]" />
          <button
            type="button"
            onClick={handleToggle}
            disabled={isPending}
            className={[
              "flex flex-1 items-center justify-center gap-1.5 py-2.5 font-montserrat text-[0.55rem] uppercase tracking-[0.2em] transition-colors hover:bg-white/[0.05] disabled:opacity-50",
              isActive ? "text-emerald-400/80 hover:text-emerald-300" : "text-white/40 hover:text-white/85",
            ].join(" ")}
          >
            <svg width="13" height="9" viewBox="0 0 16 11" fill="none">
              <path d="M8 .5C4.5.5 1.5 4 1.5 5.5S4.5 10.5 8 10.5 14.5 7 14.5 5.5 11.5.5 8 .5z" stroke="currentColor" strokeWidth="1.2" />
              <circle cx="8" cy="5.5" r="2" stroke="currentColor" strokeWidth="1.2" />
            </svg>
            {isPending ? "\u2026" : isActive ? "Live" : "Hidden"}
          </button>
          <div className="w-px bg-white/[0.07]" />
          <button
            type="button"
            onClick={handleDelete}
            title="Delete"
            className="flex items-center justify-center px-4 py-2.5 text-white/25 transition-colors hover:bg-red-950/40 hover:text-red-400"
          >
            <svg width="11" height="12" viewBox="0 0 12 14" fill="none">
              <path d="M1 3.5h10M4 3.5V2h4v1.5M2 3.5l.8 9h6.4l.8-9" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </button>
        </div>
      </div>

      {/* Edit modal */}
      <AdminModal
        isOpen={editOpen}
        onClose={() => setEditOpen(false)}
        title={product.title || "Edit print"}
      >
        <form
          action={async (fd) => {
            await updateProduct(fd);
            setEditOpen(false);
          }}
          className="flex flex-col gap-5"
        >
          <input type="hidden" name="id" value={product.id} />

          <div>
            <label className={labelCls}>Title</label>
            <input name="title" defaultValue={product.title} required className={inputCls} />
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            <div className="flex flex-col gap-3 md:col-span-2">
              <label className={labelCls}>Where should this appear?</label>
              <div className="flex items-center justify-between rounded-md border border-white/15 bg-white/[0.04] px-4 py-3">
                <div>
                  <p className="font-montserrat text-sm text-white/80">
                    {placement === "prints" ? "For sale" : "Gallery only"}
                  </p>
                  {placement === "gallery" && (
                    <p className="mt-1 font-montserrat text-xs text-white/50">
                      This will appear in the gallery only (not purchasable).
                    </p>
                  )}
                </div>
                <button
                  type="button"
                  onClick={() => setPlacement((prev) => (prev === "prints" ? "gallery" : "prints"))}
                  className={[
                    "flex h-6 w-12 items-center rounded-full p-1 transition",
                    placement === "prints" ? "bg-white" : "bg-white/20",
                  ].join(" ")}
                >
                  <span
                    className={[
                      "h-4 w-4 rounded-full shadow-md transition",
                      placement === "prints" ? "translate-x-6 bg-black" : "translate-x-0 bg-white",
                    ].join(" ")}
                  />
                </button>
              </div>
              <input type="hidden" name="placement" value={placement} />
            </div>

            {placement === "prints" && (
              <div className="flex flex-col gap-4 md:col-span-2">
                <label className={labelCls}>Print sizes</label>
                <div className="flex flex-col gap-3">
                  {sizes.map((size, index) => (
                    <div key={index} className="grid gap-3 md:grid-cols-[1.2fr_0.6fr_0.6fr_0.8fr_auto]">
                      <input
                        placeholder="Label (8x12)"
                        value={size.label}
                        onChange={(event) => {
                          const next = [...sizes];
                          next[index] = { ...next[index], label: event.target.value };
                          setSizes(next);
                        }}
                        className={inputCls}
                      />
                      <input
                        placeholder="Width"
                        value={size.width}
                        onChange={(event) => {
                          const next = [...sizes];
                          next[index] = { ...next[index], width: event.target.value };
                          setSizes(next);
                        }}
                        className={inputCls}
                      />
                      <input
                        placeholder="Height"
                        value={size.height}
                        onChange={(event) => {
                          const next = [...sizes];
                          next[index] = { ...next[index], height: event.target.value };
                          setSizes(next);
                        }}
                        className={inputCls}
                      />
                      <input
                        placeholder="Price (USD)"
                        value={size.price}
                        onChange={(event) => {
                          const next = [...sizes];
                          next[index] = { ...next[index], price: event.target.value };
                          setSizes(next);
                        }}
                        className={inputCls}
                      />
                      <button
                        type="button"
                        onClick={() => setSizes((prev) => prev.filter((_, i) => i !== index))}
                        className="text-xs uppercase tracking-[0.25em] text-white/40 transition hover:text-white"
                      >
                        Remove
                      </button>
                    </div>
                  ))}
                </div>
                <div className="flex items-center justify-between">
                  <button
                    type="button"
                    onClick={() =>
                      setSizes((prev) => [...prev, { label: "", width: "", height: "", price: "" }])
                    }
                    className="text-xs uppercase tracking-[0.25em] text-white/60 transition hover:text-white"
                  >
                    + Add size
                  </button>
                  <input
                    type="hidden"
                    name="sizes"
                    value={JSON.stringify(
                      sizes
                        .filter((size) => size.label && size.price)
                        .map((size) => ({
                          label: size.label.trim(),
                          width: size.width ? Number(size.width) : null,
                          height: size.height ? Number(size.height) : null,
                          price: Number(size.price),
                        })),
                    )}
                  />
                </div>
                <div>
                  <label className={labelCls}>Base price (USD)</label>
                  <input
                    name="price"
                    type="number"
                    min="0"
                    step="0.01"
                    defaultValue={((product.price ?? 0) / 100).toFixed(2)}
                    required={sizes.filter((size) => size.label && size.price).length === 0}
                    className={inputCls}
                  />
                </div>
              </div>
            )}

            <div>
              <label className={labelCls}>Sort order</label>
              <input
                name="sort_order"
                type="number"
                defaultValue={product.sort_order ?? 0}
                className={inputCls}
              />
            </div>
          </div>

          <div>
            <label className={labelCls}>Description</label>
            <textarea
              name="description"
              defaultValue={product.description ?? ""}
              rows={3}
              className="w-full resize-none rounded-md border border-white/20 bg-white/[0.06] px-4 py-3 font-montserrat text-sm text-white placeholder-white/40 transition-colors focus:border-white/35 focus:outline-none"
            />
          </div>

          <div>
            <label className={labelCls}>Image path</label>
            <input
              name="image_path"
              defaultValue={product.image_path ?? ""}
              className={inputCls}
            />
          </div>

          <div className="flex items-center justify-between border-t border-white/[0.08] pt-5">
            <button
              type="button"
              onClick={() => setEditOpen(false)}
              className="font-montserrat text-xs uppercase tracking-[0.25em] text-white/50 transition-colors hover:text-white/80"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="rounded-md bg-white px-6 py-2.5 font-montserrat text-xs uppercase tracking-[0.3em] text-black transition-colors hover:bg-white/90"
            >
              Save changes
            </button>
          </div>
        </form>
      </AdminModal>
    </>
  );
}
