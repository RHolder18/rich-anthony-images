import { notFound } from "next/navigation";
import { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { getPrint, prints } from "../../prints/prints-data";
import PrintProduct from "../../components/PrintProduct";

interface Props {
  params: Promise<{ slug: string }>;
}

export async function generateStaticParams() {
  return prints.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const print = getPrint(slug);
  if (!print) return {};
  return {
    title: `${print.title} — Prints — Rich Anthony Photography`,
    description: `${print.edition}. ${print.medium}.`,
  };
}

export default async function PrintDetailPage({ params }: Props) {
  const { slug } = await params;
  const print = getPrint(slug);
  if (!print) notFound();

  return (
    <main className="bg-black min-h-screen">
      <div style={{ height: "clamp(3.25rem, 5vw, 4rem)" }} />

      <div className="max-w-6xl mx-auto px-6 md:px-12 lg:px-16 py-16 md:py-24">

        {/* Back */}
        <Link
          href="/prints"
          className="inline-flex items-center gap-3 font-montserrat uppercase text-white/60 text-xs hover:text-white transition-colors duration-500 focus-visible:outline-none mb-14"
          style={{ letterSpacing: "0.35em" }}
        >
          <svg width="12" height="12" viewBox="0 0 12 12" fill="none" stroke="currentColor" strokeWidth="0.7">
            <path d="M8 1L3 6l5 5" />
          </svg>
          All Prints
        </Link>

        {/* Two-column layout */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 xl:gap-20 items-start">

          {/* Image */}
          <div className="relative w-full overflow-hidden bg-zinc-950" style={{ aspectRatio: "3 / 2" }}>
            <Image
              src={print.src}
              alt={print.title}
              fill
              className="object-cover"
              sizes="(max-width: 1024px) 100vw, 50vw"
              priority
            />
          </div>

          {/* Product info */}
          <div className="lg:pt-4 lg:sticky lg:top-24">
            <PrintProduct print={print} />
          </div>

        </div>
      </div>
    </main>
  );
}
