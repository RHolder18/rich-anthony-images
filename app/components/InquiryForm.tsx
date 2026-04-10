"use client";

import { useActionState, useEffect, useRef, useState } from "react";
import { useFormStatus } from "react-dom";
import { submitInquiryAction } from "@/app/actions/inquiry-action";

function SubmitButton() {
  const { pending } = useFormStatus();

  return (
    <button
      type="submit"
      disabled={pending}
      className="border border-white/40 px-12 py-4 font-montserrat text-[0.65rem] uppercase tracking-[0.5em] text-white transition-all duration-300 hover:bg-white hover:text-black disabled:cursor-not-allowed disabled:border-white/20 disabled:text-white/40"
    >
      {pending ? "Sending…" : "Send inquiry"}
    </button>
  );
}

export default function InquiryForm() {
  const formRef = useRef<HTMLFormElement>(null);
  const [displayState, setDisplayState] = useState({
    status: "idle" as "idle" | "success" | "error",
    message: "",
  });
  const [state, formAction] = useActionState(submitInquiryAction, { status: "idle", message: "" });

  useEffect(() => {
    if (state.status === "idle") return;
    setDisplayState(state);
    const timer = window.setTimeout(() => {
      setDisplayState({ status: "idle", message: "" });
      if (state.status === "success") {
        formRef.current?.reset();
      }
    }, 3200);
    return () => window.clearTimeout(timer);
  }, [state]);

  return (
    <section className="bg-zinc-950 px-6 py-32 md:px-12 lg:px-24">
      <div className="mx-auto max-w-2xl">
        {/* Heading */}
        <div className="mb-14 text-center">
          <span className="font-montserrat text-sm uppercase tracking-[0.2em] text-white/60">
            Work together
          </span>
          <h2 className="mt-4 font-cormorant text-5xl font-light text-white">
            Custom sessions &amp; commissions
          </h2>
          <div className="mx-auto mt-6 h-px w-16 bg-white/20" />
          <p className="mt-6 font-montserrat text-base leading-relaxed text-zinc-300">
            Share the details of your project — date, location, and scope. You will receive a reply within 48 hours.
          </p>
        </div>

        {/* Form — minimal border-bottom inputs */}
        <form ref={formRef} action={formAction} className="flex flex-col gap-0">
          {displayState.message && (
            <div
              className={[
                "animate-fade-in mb-8 flex items-start gap-3 rounded-md border px-5 py-4 font-montserrat text-sm leading-relaxed",
                displayState.status === "success"
                  ? "border-emerald-400/25 bg-emerald-950/25 text-emerald-300"
                  : "border-red-400/25 bg-red-950/20 text-red-400",
              ].join(" ")}
              role={displayState.status === "error" ? "alert" : "status"}
            >
              <span className="mt-px shrink-0 text-[0.9rem]" aria-hidden="true">
                {displayState.status === "success" ? "✓" : "—"}
              </span>
              <span>{displayState.message}</span>
            </div>
          )}
          <div className="grid gap-0 md:grid-cols-2">
            <div className="border-b border-white/15 md:border-r md:pr-8">
              <input
                name="name"
                placeholder="Full name"
                required
                className="w-full bg-transparent py-5 font-montserrat text-sm text-white placeholder-white/30 transition-colors duration-200 focus:outline-none"
              />
            </div>
            <div className="border-b border-white/15 md:pl-8">
              <input
                name="email"
                type="email"
                placeholder="Email address"
                required
                className="w-full bg-transparent py-5 font-montserrat text-sm text-white placeholder-white/30 transition-colors duration-200 focus:outline-none"
              />
            </div>
          </div>

          <div className="border-b border-white/15">
            <textarea
              name="message"
              placeholder="Tell me about your project — what you envision, location, and timing"
              required
              rows={5}
              className="w-full resize-none bg-transparent py-6 font-montserrat text-sm leading-relaxed text-white placeholder-white/30 transition-colors duration-200 focus:outline-none"
            />
          </div>

          <div className="mt-10 flex justify-center">
            <SubmitButton />
          </div>
        </form>
      </div>
    </section>
  );
}
