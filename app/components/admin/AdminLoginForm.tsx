"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";

export default function AdminLoginForm() {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError(null);
    setLoading(true);

    const formData = new FormData(event.currentTarget);
    const email = String(formData.get("email") ?? "").trim();
    const password = String(formData.get("password") ?? "").trim();

    const supabase = createSupabaseBrowserClient();
    const { error: signInError } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (signInError) {
      setError(signInError.message);
      setLoading(false);
      return;
    }

    router.push("/admin");
  };

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-5">
      {/* Email */}
      <div className="flex flex-col">
        <label className="mb-1 font-montserrat text-sm text-white/80">Email</label>
        <input
          name="email"
          type="email"
          placeholder="Email"
          required
          className="w-full rounded-md border border-white/20 bg-white/[0.06] px-4 py-3 font-montserrat text-sm text-white placeholder-white/40 transition-colors focus:border-white/35 focus:outline-none"
        />
      </div>

      {/* Password */}
      <div className="flex flex-col">
        <label className="mb-1 font-montserrat text-sm text-white/80">Password</label>
        <input
          name="password"
          type="password"
          placeholder="Password"
          required
          className="w-full rounded-md border border-white/20 bg-white/[0.06] px-4 py-3 font-montserrat text-sm text-white placeholder-white/40 transition-colors focus:border-white/35 focus:outline-none"
        />
      </div>

      {error && (
        <p className="mt-4 font-montserrat text-[0.65rem] text-red-400/80">{error}</p>
      )}

      <button
        type="submit"
        disabled={loading}
        className="mt-4 w-full rounded-md bg-white px-5 py-3 font-montserrat text-xs uppercase tracking-[0.4em] text-black transition-colors hover:bg-white/90 disabled:opacity-40"
      >
        {loading ? "Signing in..." : "Enter"}
      </button>
    </form>
  );
}
