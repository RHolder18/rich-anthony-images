"use client";

import { useState, useTransition } from "react";
import Image from "next/image";
import AdminModal from "@/app/components/admin/AdminModal";
import {
  updateBackground,
  deleteBackground,
  toggleBackgroundActive,
} from "@/app/actions/admin";

interface Background {
  id: string;
  image_path: string | null;
  alt_text: string | null;
  active: boolean | null;
  sort_order: number | null;
}

const inputCls =
  "w-full rounded-md border border-white/20 bg-white/[0.06] px-4 py-3 font-montserrat text-base text-white placeholder-white/40 transition-colors focus:border-white/40 focus:outline-none";
const labelCls = "mb-1 block font-montserrat text-xs uppercase tracking-[0.25em] text-white/70";

export default function BackgroundCard({
  bg,
  imageUrl,
}: {
  bg: Background;
  imageUrl: string | null;
}) {
  const [editOpen, setEditOpen] = useState(false);
  const [isActive, setIsActive] = useState(bg.active ?? false);
  const [isPending, startTransition] = useTransition();
  const [isDeleting, setIsDeleting] = useState(false);

  function handleToggle() {
    const next = !isActive;
    setIsActive(next); // optimistic
    const fd = new FormData();
    fd.set("id", bg.id);
    fd.set("active", next ? "1" : "0");
    startTransition(() => {
      toggleBackgroundActive(fd).catch(() => setIsActive(!next)); // revert on failure
    });
  }

  async function handleDelete() {
    if (!confirm("Delete this slide? This cannot be undone.")) return;
    setIsDeleting(true);
    const fd = new FormData();
    fd.set("id", bg.id);
    await deleteBackground(fd);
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
        <div className="relative aspect-video w-full overflow-hidden bg-zinc-900">
          {imageUrl ? (
            <Image
              src={imageUrl}
              alt={bg.alt_text ?? "Background slide"}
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

          {/* Sort order badge */}
          <div className="absolute right-3 top-3 rounded-full bg-black/50 px-2 py-1 backdrop-blur-sm">
            <span className="font-montserrat text-[0.5rem] uppercase tracking-[0.2em] text-white/60">
              #{bg.sort_order ?? 0}
            </span>
          </div>
        </div>

        {/* Caption */}
        <div className="px-4 pb-3 pt-3.5">
          <p className="truncate font-montserrat text-base text-white/90">
            {bg.alt_text || "Untitled slide"}
          </p>
          <p className="mt-0.5 font-montserrat text-sm text-white/70">
            Slide #{bg.sort_order ?? 0}
          </p>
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
        title={bg.alt_text || "Edit slide"}
      >
        <form
          action={async (fd) => {
            await updateBackground(fd);
            setEditOpen(false);
          }}
          className="flex flex-col gap-5"
        >
          <input type="hidden" name="id" value={bg.id} />

          <div>
            <label className={labelCls}>Alt text</label>
            <input
              name="alt_text"
              defaultValue={bg.alt_text ?? ""}
              placeholder="Mountain landscape at dawn"
              className={inputCls}
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className={labelCls}>Sort order</label>
              <input
                name="sort_order"
                type="number"
                defaultValue={bg.sort_order ?? 0}
                className={inputCls}
              />
            </div>
            <div>
              <label className={labelCls}>Image path</label>
              <input
                name="image_path"
                defaultValue={bg.image_path ?? ""}
                className={inputCls}
              />
            </div>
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
