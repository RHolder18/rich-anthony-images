"use client";

import { useCallback, useEffect, useState } from "react";

interface CopyEmailButtonProps {
  email: string;
  className?: string;
}

export default function CopyEmailButton({ email, className }: CopyEmailButtonProps) {
  const [copied, setCopied] = useState(false);

  const handleCopy = useCallback(async () => {
    if (!navigator?.clipboard) return;
    try {
      await navigator.clipboard.writeText(email);
      setCopied(true);
    } catch {
      setCopied(false);
    }
  }, [email]);

  useEffect(() => {
    if (!copied) return;
    const timeout = window.setTimeout(() => setCopied(false), 1600);
    return () => window.clearTimeout(timeout);
  }, [copied]);

  return (
    <button
      type="button"
      onClick={handleCopy}
      className={[
        "rounded-md border border-white/25 px-4 py-2 font-montserrat text-sm uppercase tracking-[0.3em] text-white/80 transition-colors duration-300 hover:border-white/40 hover:bg-white/10",
        className ?? "",
      ].join(" ")}
    >
      {copied ? "Copied" : "Copy email"}
    </button>
  );
}
