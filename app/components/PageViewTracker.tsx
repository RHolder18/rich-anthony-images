"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";

export default function PageViewTracker() {
  const pathname = usePathname();

  useEffect(() => {
    const path = pathname || "/";
    const storageKey = `pv:${path}`;
    const now = Date.now();

    try {
      const last = window.sessionStorage.getItem(storageKey);
      if (last && now - Number(last) < 3000) {
        return;
      }
      window.sessionStorage.setItem(storageKey, String(now));
    } catch {
      // If sessionStorage is unavailable, fall back to sending the event.
    }

    void fetch("/api/track", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ path }),
    })
      .then(() => console.log("Tracked page view:", path))
      .catch((error) => console.warn("Page view tracking failed:", error));
  }, [pathname]);

  return null;
}
