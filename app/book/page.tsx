import { Metadata } from "next";
import BookServices from "../components/BookServices";
import BookForm from "../components/BookForm";

export const metadata: Metadata = {
  title: "Book a Session — Rich Anthony Photography",
  description: "Inquire about wedding, event, sports, and portrait photography.",
};

export default function BookPage() {
  return (
    <main className="bg-black min-h-screen">
      {/* Top spacer for fixed navbar */}
      <div style={{ height: "clamp(3.25rem, 5vw, 4rem)" }} />

      <div className="max-w-5xl mx-auto px-6 md:px-12 lg:px-16 py-20 md:py-28 flex flex-col gap-24">

        {/* ── Intro ──────────────────────────────────────────────── */}
        <header className="flex flex-col gap-8 max-w-xl">
          <h1
            className="font-cormorant font-light uppercase text-white leading-none"
            style={{ fontSize: "clamp(2.2rem, 5vw, 4rem)", letterSpacing: "0.14em" }}
          >
            Book a Session
          </h1>
          <div className="w-8 h-px bg-white/20" />
          <p
            className="font-montserrat font-light text-zinc-300 leading-relaxed text-base"
          >
            Every project begins with a conversation. Share the details of your
            vision — I&rsquo;ll handle everything else with discretion and care.
            Response within 48 hours.
          </p>
        </header>

        {/* ── Services ───────────────────────────────────────────── */}
        <section aria-labelledby="services-heading">
          <h2
            id="services-heading"
            className="sr-only"
          >
            Services
          </h2>
          <BookServices />
        </section>

        {/* ── Divider ────────────────────────────────────────────── */}
        <div className="flex items-center gap-6">
          <div className="flex-1 h-px bg-white/[0.07]" />
          <p
            className="font-montserrat uppercase text-white/60 shrink-0 text-xs"
            style={{ letterSpacing: "0.35em", paddingLeft: "0.35em" }}
          >
            Inquiry
          </p>
          <div className="flex-1 h-px bg-white/[0.07]" />
        </div>

        {/* ── Form ───────────────────────────────────────────────── */}
        <section aria-labelledby="form-heading" className="w-full max-w-2xl mx-auto">
          <h2 id="form-heading" className="sr-only">
            Booking Inquiry Form
          </h2>
          <BookForm />
        </section>

      </div>
    </main>
  );
}
