"use client";

import { useEffect, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import AdminUploader from "@/app/components/admin/AdminUploader";
import { createBackground } from "@/app/actions/admin";

interface AdminBackgroundCreateFormProps {
  inputCls: string;
  labelCls: string;
  existingNames: string[];
}

export default function AdminBackgroundCreateForm({
  inputCls,
  labelCls,
  existingNames,
}: AdminBackgroundCreateFormProps) {
  const [isPending, startTransition] = useTransition();
  const [successMessage, setSuccessMessage] = useState("");
  const [resetKey, setResetKey] = useState(0);
  const router = useRouter();

  useEffect(() => {
    if (!successMessage) return;
    const timer = window.setTimeout(() => setSuccessMessage(""), 2400);
    return () => window.clearTimeout(timer);
  }, [successMessage]);

  return (
    <form
      action={async (formData) => {
        startTransition(async () => {
          try {
            await createBackground(formData);
            setSuccessMessage("Upload successful");
            setResetKey((current) => current + 1);
            router.refresh();
          } catch (error) {
            console.error("Create background failed", error);
          }
        });
      }}
      className="grid gap-8 md:grid-cols-2"
    >
      {successMessage && (
        <div className="animate-fade-in md:col-span-2 flex items-center gap-2.5 rounded-md border border-emerald-400/25 bg-emerald-950/25 px-4 py-3.5 font-montserrat text-sm leading-relaxed text-emerald-300">
          <span className="shrink-0 text-[0.85rem]" aria-hidden="true">✓</span>
          <span>{successMessage}</span>
        </div>
      )}
      <div className="md:col-span-2">
        <AdminUploader
          fieldName="image_path"
          label="Background image"
          existingNames={existingNames}
          multiple
          resetKey={resetKey}
        />
      </div>
      <div className="flex flex-col">
        <label className={labelCls}>Alt text</label>
        <input name="alt_text" placeholder="Mountain landscape at dawn" className={inputCls} />
      </div>
      <div className="flex flex-col">
        <label className={labelCls}>Sort order</label>
        <input name="sort_order" type="number" placeholder="1" className={inputCls} />
      </div>
      <div className="flex items-center justify-between md:col-span-2">
        <label className="flex cursor-pointer items-center gap-3 font-montserrat text-base text-white/70">
          <input type="checkbox" name="active" defaultChecked className="accent-white" />
          Active
        </label>
        <button
          type="submit"
          disabled={isPending}
          className="rounded-md bg-white px-5 py-2 font-montserrat text-xs uppercase tracking-[0.3em] text-black transition-colors hover:bg-white/90 disabled:opacity-70"
        >
          {isPending ? "Saving..." : "Add slide"}
        </button>
      </div>
    </form>
  );
}
