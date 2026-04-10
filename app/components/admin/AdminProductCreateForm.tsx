"use client";

import { useEffect, useRef, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import AdminUploader from "@/app/components/admin/AdminUploader";
import { createProduct } from "@/app/actions/admin";

interface AdminProductCreateFormProps {
  inputCls: string;
  labelCls: string;
  existingNames: string[];
}

export default function AdminProductCreateForm({
  inputCls,
  labelCls,
  existingNames,
}: AdminProductCreateFormProps) {
  const [title, setTitle] = useState("");
  const [titleTouched, setTitleTouched] = useState(false);
  const [placement, setPlacement] = useState<"gallery" | "prints">("prints");
  const [sizes, setSizes] = useState<Array<{ label: string; width: string; height: string; price: string }>>([
    { label: "8x12", width: "", height: "", price: "" },
  ]);
  const [resetKey, setResetKey] = useState(0);
  const [isPending, startTransition] = useTransition();
  const [successMessage, setSuccessMessage] = useState("");
  const router = useRouter();
  const formRef = useRef<HTMLFormElement>(null);
  const [shouldScroll, setShouldScroll] = useState(false);

  useEffect(() => {
    if (!successMessage) return;
    const timer = window.setTimeout(() => setSuccessMessage(""), 2400);
    return () => window.clearTimeout(timer);
  }, [successMessage]);

  useEffect(() => {
    if (!shouldScroll) return;
    const timer = window.setTimeout(() => {
      document.getElementById("product-sections")?.scrollIntoView({ behavior: "smooth" });
      setShouldScroll(false);
    }, 200);
    return () => window.clearTimeout(timer);
  }, [shouldScroll]);

  return (
    <form
      action={async (formData) => {
        startTransition(async () => {
          try {
            await createProduct(formData);
            setSuccessMessage("Upload successful");
            setResetKey((current) => current + 1);
            setTitle("");
            setTitleTouched(false);
            setPlacement("prints");
            setSizes([{ label: "8x12", width: "", height: "", price: "" }]);
            formRef.current?.reset();
            setShouldScroll(true);
            router.refresh();
          } catch (error) {
            console.error("Create product failed", error);
          }
        });
      }}
      className="flex flex-col gap-10"
      ref={formRef}
    >
      {successMessage && (
        <div className="animate-fade-in flex items-center gap-2.5 rounded-md border border-emerald-400/25 bg-emerald-950/25 px-4 py-3.5 font-montserrat text-sm leading-relaxed text-emerald-300">
          <span className="shrink-0 text-[0.85rem]" aria-hidden="true">✓</span>
          <span>{successMessage}</span>
        </div>
      )}
      {/* Image first */}
      <AdminUploader
        fieldName="image_path"
        label="Image"
        existingNames={existingNames}
        multiple
        resetKey={resetKey}
        onTitleSuggestion={(suggestion) => {
          if (!titleTouched) setTitle(suggestion);
        }}
      />

      {/* Metadata */}
      <div className="grid gap-6 md:grid-cols-2">
        <div className="flex flex-col md:col-span-2">
          <label className={labelCls}>Title</label>
          <input
            name="title"
            placeholder="Morning in the Alps"
            required
            value={title}
            onChange={(event) => {
              if (!titleTouched) setTitleTouched(true);
              setTitle(event.target.value);
            }}
            className={inputCls}
          />
        </div>

        <div className="flex flex-col gap-3">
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
            <div className="flex flex-col">
              <label className={labelCls}>Base price (USD)</label>
              <input
                name="price"
                type="number"
                min="0"
                step="0.01"
                placeholder="299.00"
                required={sizes.filter((size) => size.label && size.price).length === 0}
                className={inputCls}
              />
            </div>
          </div>
        )}
        <div className="flex flex-col">
          <label className={labelCls}>Sort order</label>
          <input name="sort_order" type="number" placeholder="1" className={inputCls} />
        </div>

        <div className="flex flex-col md:col-span-2">
          <label className={labelCls}>Description</label>
          <textarea
            name="description"
            placeholder="Limited edition archival print..."
            rows={3}
            className="w-full resize-none rounded-md border border-white/20 bg-white/[0.06] px-4 py-3 font-montserrat text-sm text-white placeholder-white/40 transition-colors duration-200 focus:border-white/50 focus:outline-none"
          />
        </div>

      </div>

      <div className="flex items-center justify-between border-t border-white/[0.08] pt-6">
        <label className="flex cursor-pointer items-center gap-3 font-montserrat text-base text-white/70">
          <input type="checkbox" name="is_active" defaultChecked className="accent-white" />
          Publish immediately
        </label>
        <button
          type="submit"
          disabled={isPending}
          className="rounded-md bg-white px-6 py-2.5 font-montserrat text-xs uppercase tracking-[0.3em] text-black transition-colors hover:bg-white/90 disabled:opacity-70"
        >
          {isPending ? "Uploading..." : "Upload"}
        </button>
      </div>
    </form>
  );
}
