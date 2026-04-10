export interface MockPrintSize {
  label: string;
  price: number; // dollars
}

export interface MockPrint {
  id: string;
  title: string;
  price: number; // dollars
  image_url: string;
  sizes?: MockPrintSize[];
}

export const mockPrints: MockPrint[] = [
  {
    id: "mock-print-1",
    title: "First Light",
    price: 220,
    image_url: "/mock/print-1.jpg",
    sizes: [
      { label: "8x12", price: 220 },
      { label: "16x24", price: 360 },
      { label: "24x36", price: 520 },
    ],
  },
  {
    id: "mock-print-2",
    title: "Still Morning",
    price: 260,
    image_url: "/mock/print-2.jpg",
    sizes: [
      { label: "8x12", price: 260 },
      { label: "16x24", price: 410 },
      { label: "24x36", price: 585 },
    ],
  },
  {
    id: "mock-print-3",
    title: "Split Second",
    price: 310,
    image_url: "/mock/print-3.jpg",
    sizes: [
      { label: "8x12", price: 310 },
      { label: "16x24", price: 460 },
      { label: "24x36", price: 640 },
    ],
  },
  {
    id: "mock-print-4",
    title: "Golden Hour",
    price: 245,
    image_url: "/mock/gallery-1.jpg",
    sizes: [
      { label: "8x12", price: 245 },
      { label: "16x24", price: 395 },
      { label: "24x36", price: 560 },
    ],
  },
  {
    id: "mock-print-5",
    title: "Quiet Coast",
    price: 285,
    image_url: "/mock/gallery-2.jpg",
    sizes: [
      { label: "8x12", price: 285 },
      { label: "16x24", price: 435 },
      { label: "24x36", price: 615 },
    ],
  },
  {
    id: "mock-print-6",
    title: "Veil of Rain",
    price: 255,
    image_url: "/mock/gallery-3.jpg",
    sizes: [
      { label: "8x12", price: 255 },
      { label: "16x24", price: 405 },
      { label: "24x36", price: 575 },
    ],
  },
];
