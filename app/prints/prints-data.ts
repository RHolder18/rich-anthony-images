export interface PrintSize {
  label: string;
  dimensions: string;
  priceUsd: number; // in cents
  stripePriceId?: string; // TODO: fill in from Stripe dashboard
}

export interface Print {
  slug: string;
  title: string;
  subtitle: string;
  src: string;
  sizes: PrintSize[];
  edition: string; // e.g. "Edition of 25"
  medium: string; // e.g. "Archival pigment on Hahnemühle Photo Rag"
}

export const prints: Print[] = [
  {
    slug: "first-light",
    title: "First Light",
    subtitle: "Wedding",
    src: "/gallery-wedding-1.jpg",
    edition: "Edition of 25",
    medium: "Archival pigment on Hahnemühle Photo Rag 308gsm",
    sizes: [
      { label: "8 × 12", dimensions: "8 × 12 in", priceUsd: 19500, stripePriceId: "" },
      { label: "16 × 24", dimensions: "16 × 24 in", priceUsd: 34500, stripePriceId: "" },
      { label: "24 × 36", dimensions: "24 × 36 in", priceUsd: 54500, stripePriceId: "" },
    ],
  },
  {
    slug: "still-morning",
    title: "Still Morning",
    subtitle: "Wedding",
    src: "/gallery-wedding-3.jpg",
    edition: "Edition of 25",
    medium: "Archival pigment on Hahnemühle Photo Rag 308gsm",
    sizes: [
      { label: "8 × 12", dimensions: "8 × 12 in", priceUsd: 19500, stripePriceId: "" },
      { label: "16 × 24", dimensions: "16 × 24 in", priceUsd: 34500, stripePriceId: "" },
      { label: "24 × 36", dimensions: "24 × 36 in", priceUsd: 54500, stripePriceId: "" },
    ],
  },
  {
    slug: "split-second",
    title: "Split Second",
    subtitle: "Sports",
    src: "/gallery-sports-1.jpg",
    edition: "Edition of 15",
    medium: "Archival pigment on Hahnemühle Photo Rag 308gsm",
    sizes: [
      { label: "8 × 12", dimensions: "8 × 12 in", priceUsd: 22500, stripePriceId: "" },
      { label: "16 × 24", dimensions: "16 × 24 in", priceUsd: 39500, stripePriceId: "" },
      { label: "24 × 36", dimensions: "24 × 36 in", priceUsd: 62500, stripePriceId: "" },
    ],
  },
  {
    slug: "momentum",
    title: "Momentum",
    subtitle: "Sports",
    src: "/gallery-sports-3.jpg",
    edition: "Edition of 15",
    medium: "Archival pigment on Hahnemühle Photo Rag 308gsm",
    sizes: [
      { label: "8 × 12", dimensions: "8 × 12 in", priceUsd: 22500, stripePriceId: "" },
      { label: "16 × 24", dimensions: "16 × 24 in", priceUsd: 39500, stripePriceId: "" },
      { label: "24 × 36", dimensions: "24 × 36 in", priceUsd: 62500, stripePriceId: "" },
    ],
  },
  {
    slug: "presence",
    title: "Presence",
    subtitle: "Portrait",
    src: "/gallery-portrait-1.jpg",
    edition: "Edition of 20",
    medium: "Archival pigment on Hahnemühle Photo Rag 308gsm",
    sizes: [
      { label: "8 × 12", dimensions: "8 × 12 in", priceUsd: 19500, stripePriceId: "" },
      { label: "16 × 24", dimensions: "16 × 24 in", priceUsd: 34500, stripePriceId: "" },
      { label: "24 × 36", dimensions: "24 × 36 in", priceUsd: 54500, stripePriceId: "" },
    ],
  },
  {
    slug: "quiet",
    title: "Quiet",
    subtitle: "Portrait",
    src: "/gallery-portrait-3.jpg",
    edition: "Edition of 20",
    medium: "Archival pigment on Hahnemühle Photo Rag 308gsm",
    sizes: [
      { label: "8 × 12", dimensions: "8 × 12 in", priceUsd: 19500, stripePriceId: "" },
      { label: "16 × 24", dimensions: "16 × 24 in", priceUsd: 34500, stripePriceId: "" },
      { label: "24 × 36", dimensions: "24 × 36 in", priceUsd: 54500, stripePriceId: "" },
    ],
  },
];

export function getPrint(slug: string): Print | undefined {
  return prints.find((p) => p.slug === slug);
}

export function formatPrice(cents: number): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: 0,
  }).format(cents / 100);
}
