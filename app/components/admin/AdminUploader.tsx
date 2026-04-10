"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";

interface AdminUploaderProps {
  fieldName: string;
  label: string;
  existingNames?: string[];
  multiple?: boolean;
  onTitleSuggestion?: (title: string) => void;
  resetKey?: number;
}

type UploadStatus = "idle" | "uploading" | "success" | "error";

interface UploadItem {
  id: string;
  file: File;
  fileName: string;
  previewUrl: string;
  path: string;
  status: UploadStatus;
  errorMessage?: string;
}

export default function AdminUploader({
  fieldName,
  label,
  existingNames = [],
  multiple = false,
  onTitleSuggestion,
  resetKey,
}: AdminUploaderProps) {
  const [uploadingCount, setUploadingCount] = useState(0);
  const [uploads, setUploads] = useState<UploadItem[]>([]);
  const [selectedPath, setSelectedPath] = useState("");
  const [isDragging, setIsDragging] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const existingNameSet = useMemo(() => {
    return new Set(existingNames.map((name) => name.toLowerCase()));
  }, [existingNames]);

  const ALLOWED_MIME_TYPES = ["image/jpeg", "image/png", "image/webp"];
  const MAX_FILE_BYTES = 10 * 1024 * 1024; // 10 MB

  const upload = useCallback(async (file: File, id: string) => {
    setUploadingCount((count) => count + 1);
    const supabase = createSupabaseBrowserClient();
    const filePath = `uploads/${Date.now()}-${file.name}`;
    console.log("Uploading image:", { name: file.name, size: file.size, path: filePath });

    const { error } = await supabase.storage.from("images").upload(filePath, file, {
      upsert: false,
    });

    if (error) {
      console.error("Upload failed:", { path: filePath, error });
      setUploads((current) =>
        current.map((item) =>
          item.id === id
            ? { ...item, status: "error", errorMessage: error.message || "Upload failed." }
            : item,
        ),
      );
      setUploadingCount((count) => Math.max(0, count - 1));
      return;
    }

    setUploads((current) =>
      current.map((item) =>
        item.id === id ? { ...item, path: filePath, status: "success" } : item,
      ),
    );
    console.log("Uploaded image:", filePath);
    setSelectedPath((current) => current || filePath);
    setUploadingCount((count) => Math.max(0, count - 1));
  }, []);

  const handleFiles = useCallback(
    async (files: FileList | File[]) => {
      const list = Array.from(files);
      if (list.length === 0) return;

      if (onTitleSuggestion) {
        const base = list[0].name.replace(/\.[^/.]+$/, "");
        const normalized = base.replace(/[-_]+/g, " ").replace(/\s+/g, " ").trim();
        const title = normalized.replace(/\b\w/g, (char) => char.toUpperCase());
        onTitleSuggestion(title);
      }

      for (const file of list) {
        const nextPreview = URL.createObjectURL(file);
        const id = `${Date.now()}-${Math.random().toString(16).slice(2)}`;

        // Validate MIME type and file size before uploading
        const typeError = !ALLOWED_MIME_TYPES.includes(file.type)
          ? `Only JPEG, PNG, and WebP images are allowed.`
          : null;
        const sizeError = file.size > MAX_FILE_BYTES
          ? `File exceeds the 10 MB limit.`
          : null;
        const validationError = typeError ?? sizeError;

        if (validationError) {
          console.warn("Upload validation failed:", {
            name: file.name,
            type: file.type,
            size: file.size,
            error: validationError,
          });
          setUploads((current) => [
            ...current,
            {
              id,
              file,
              fileName: file.name,
              previewUrl: nextPreview,
              path: "",
              status: "error",
              errorMessage: validationError,
            },
          ]);
          continue;
        }

        setUploads((current) => [
          ...current,
          {
            id,
            file,
            fileName: file.name,
            previewUrl: nextPreview,
            path: "",
            status: "uploading",
          },
        ]);
        await upload(file, id);
      }
    },
    [onTitleSuggestion, upload],
  );

  useEffect(() => {
    return () => {
      uploads.forEach((item) => URL.revokeObjectURL(item.previewUrl));
    };
  }, [uploads]);

  useEffect(() => {
    if (resetKey === undefined) return;
    setUploads((current) => {
      current.forEach((item) => URL.revokeObjectURL(item.previewUrl));
      return [];
    });
    setSelectedPath("");
    if (inputRef.current) inputRef.current.value = "";
  }, [resetKey]);

  const handleRemove = useCallback((id: string) => {
    setUploads((current) => {
      const next = current.filter((item) => item.id !== id);
      const removed = current.find((item) => item.id === id);
      if (removed) URL.revokeObjectURL(removed.previewUrl);
      return next;
    });
    setSelectedPath((current) => {
      if (!current) return current;
      const remaining = uploads.filter((item) => item.id !== id).map((item) => item.path);
      return current && remaining.includes(current) ? current : remaining[0] ?? "";
    });
    if (inputRef.current) inputRef.current.value = "";
  }, [uploads]);

  const handleRetry = useCallback(
    async (item: UploadItem) => {
      setUploads((current) =>
        current.map((entry) =>
          entry.id === item.id
            ? { ...entry, status: "uploading", errorMessage: undefined, path: "" }
            : entry,
        ),
      );
      await upload(item.file, item.id);
    },
    [upload],
  );

  return (
    <div className="flex flex-col gap-4">
      <p className="font-montserrat text-sm uppercase tracking-[0.3em] text-white/70">{label}</p>

      {/* Drop zone */}
      <button
        type="button"
        onClick={() => inputRef.current?.click()}
        onDragEnter={() => setIsDragging(true)}
        onDragLeave={() => setIsDragging(false)}
        onDragOver={(e) => e.preventDefault()}
        onDrop={(e) => {
          e.preventDefault();
          setIsDragging(false);
          handleFiles(e.dataTransfer.files);
        }}
        className={[
          "flex flex-col items-center justify-center gap-4 rounded-lg border border-dashed border-white/20 bg-white/[0.02] py-10 text-center transition-all duration-200",
          isDragging ? "border-white/50 bg-white/[0.06]" : "hover:bg-white/[0.04]",
        ].join(" ")}
      >
        {uploadingCount > 0 ? (
          <>
            <svg width="28" height="28" viewBox="0 0 24 24" fill="none" className="animate-pulse text-white/60">
              <circle cx="12" cy="12" r="9" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeDasharray="18 10" />
            </svg>
            <span className="font-montserrat text-xs uppercase tracking-[0.35em] text-white/60">
              Uploading {uploadingCount} {uploadingCount === 1 ? "file" : "files"}…
            </span>
          </>
        ) : (
          <>
            <svg width="34" height="34" viewBox="0 0 24 24" fill="none" className="text-white/45">
              <path
                d="M12 3v10"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinecap="round"
              />
              <path
                d="M8 7l4-4 4 4"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <rect
                x="4"
                y="11"
                width="16"
                height="10"
                rx="2"
                stroke="currentColor"
                strokeWidth="1.5"
              />
            </svg>
            <div className="flex flex-col items-center gap-1">
              <span className="font-montserrat text-sm text-white/80">
                {isDragging ? "Release to upload" : multiple ? "Drop images here" : "Drop image here"}
              </span>
              <span className="font-montserrat text-xs uppercase tracking-[0.3em] text-white/40">
                or click to browse
              </span>
            </div>
          </>
        )}
      </button>

      {uploads.length > 0 && (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
          {uploads.map((item) => {
            const isDuplicate = existingNameSet.has(item.fileName.toLowerCase());
            const isSelected = selectedPath && selectedPath === item.path;

            return (
              <div key={item.id} className="group relative flex flex-col">
                {/* Preview image */}
                <button
                  type="button"
                  onClick={() => item.path && setSelectedPath(item.path)}
                  className={[
                    "relative aspect-square w-full overflow-hidden rounded-lg border transition-all duration-150",
                    item.status === "error"
                      ? "border-red-400/50"
                      : isSelected
                        ? "border-white/60 ring-1 ring-white/30"
                        : "border-white/[0.12] hover:border-white/30",
                  ].join(" ")}
                >
                  <img
                    src={item.previewUrl}
                    alt="Upload preview"
                    className="h-full w-full object-cover"
                  />

                  {/* Status overlay */}
                  <div
                    className={[
                      "absolute inset-0 flex items-center justify-center transition-opacity duration-200",
                      item.status === "uploading"
                        ? "bg-black/50 opacity-100"
                        : item.status === "success" && isSelected
                          ? "bg-black/20 opacity-100"
                          : item.status === "error"
                            ? "bg-red-950/60 opacity-100"
                            : "opacity-0",
                    ].join(" ")}
                  >
                    {item.status === "uploading" && (
                      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" className="animate-spin text-white">
                        <circle cx="12" cy="12" r="9" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeDasharray="18 10" />
                      </svg>
                    )}
                    {item.status === "success" && isSelected && (
                      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" className="text-white">
                        <path d="M5 13l4 4L19 7" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                      </svg>
                    )}
                    {item.status === "error" && (
                      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" className="text-red-300">
                        <path d="M12 8v5M12 16h.01" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
                        <circle cx="12" cy="12" r="9" stroke="currentColor" strokeWidth="1.5" />
                      </svg>
                    )}
                  </div>

                  {/* Badges */}
                  <div className="absolute left-2 top-2 flex flex-col gap-1">
                    {item.status === "success" && (
                      <span className="rounded-full bg-emerald-900/80 px-2 py-0.5 font-montserrat text-[0.5rem] uppercase tracking-[0.2em] text-emerald-200">
                        Ready
                      </span>
                    )}
                    {isDuplicate && (
                      <span className="rounded-full bg-amber-900/80 px-2 py-0.5 font-montserrat text-[0.5rem] uppercase tracking-[0.2em] text-amber-200">
                        Duplicate?
                      </span>
                    )}
                  </div>
                </button>

                {/* Filename + error + actions */}
                <div className="mt-2 px-0.5">
                  <p className="truncate font-montserrat text-xs text-white/70">{item.fileName}</p>
                  {item.status === "error" && (
                    <p className="mt-1 font-montserrat text-[0.6rem] text-red-300/80">
                      {item.errorMessage ?? "Upload failed."}
                    </p>
                  )}
                  <div className="mt-2 flex items-center gap-2">
                    {item.status === "error" && (
                      <button
                        type="button"
                        onClick={() => handleRetry(item)}
                        className="font-montserrat text-[0.6rem] uppercase tracking-[0.2em] text-amber-300 transition-colors hover:text-amber-200"
                      >
                        Retry
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => handleRemove(item.id)}
                      className="font-montserrat text-[0.6rem] uppercase tracking-[0.2em] text-white/40 transition-colors hover:text-white/80"
                    >
                      Remove
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      <input
        ref={inputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp"
        multiple={multiple}
        className="hidden"
        onChange={(e) => e.target.files && handleFiles(e.target.files)}
      />

      {/* Hidden form field */}
      <input name={fieldName} value={selectedPath} readOnly className="hidden" />
    </div>
  );
}
