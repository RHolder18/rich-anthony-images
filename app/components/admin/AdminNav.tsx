"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { signOutAdmin } from "@/app/actions/auth";

export default function AdminNav() {
  const pathname = usePathname();

  return (
    <nav className="flex items-center justify-between border-b border-white/[0.09] px-10 py-5">
      {/* Brand */}
      <Link
        href="/admin"
        className="font-montserrat text-xs uppercase tracking-[0.4em] text-white/80 transition-colors duration-300 hover:text-white"
      >
        RA Studio
      </Link>

      {/* Center nav */}
      <div className="flex items-center gap-8">
        {[
          { href: "/admin/products", label: "Gallery & Prints" },
          { href: "/admin/backgrounds", label: "Homepage Slideshow" },
          { href: "/admin/inquiries", label: "Client Inquiries" },
          { href: "/admin/orders", label: "Orders & Payments" },
          { href: "/admin/analytics", label: "Site Performance" },
        ].map(({ href, label }) => {
          const isActive = pathname?.startsWith(href);

          return (
            <Link
              key={href}
              href={href}
              className={[
                "group flex flex-col items-center gap-1.5 font-montserrat text-xs uppercase tracking-[0.3em] transition-colors duration-200",
                isActive ? "text-white" : "text-white/70 hover:text-white",
              ].join(" ")}
            >
              {label}
              <span
                className={[
                  "h-px w-4 bg-white transition-all duration-300",
                  isActive ? "opacity-100" : "w-0 opacity-0 group-hover:w-4 group-hover:opacity-40",
                ].join(" ")}
              />
            </Link>
          );
        })}
      </div>

      {/* Sign out */}
      <form action={signOutAdmin}>
        <button
          type="submit"
          className="font-montserrat text-xs uppercase tracking-[0.3em] text-white/70 transition-colors duration-200 hover:text-white"
        >
          Sign out
        </button>
      </form>
    </nav>
  );
}
