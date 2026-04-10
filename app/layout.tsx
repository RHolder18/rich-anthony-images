import type { Metadata } from "next";
import { Geist, Geist_Mono, Cormorant_Garamond, Montserrat } from "next/font/google";
import Navbar from "./components/Navbar";
import { CartProvider } from "./components/cart/CartProvider";
import CartShell from "./components/cart/CartShell";
import InstagramBadge from "./components/InstagramBadge";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const cormorant = Cormorant_Garamond({
  variable: "--font-cormorant-garamond",
  subsets: ["latin"],
  weight: ["300", "400", "500"],
  style: ["normal", "italic"],
});

const montserrat = Montserrat({
  variable: "--font-montserrat-var",
  subsets: ["latin"],
  weight: ["300", "400", "500"],
});

export const metadata: Metadata = {
  title: "Rich Anthony Photography",
  description: "Weddings, Sports & Portrait Photography",
  icons: {
    icon: "/icon.svg",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} ${cormorant.variable} ${montserrat.variable} h-full antialiased`}
    >
      <body className="bg-black text-white">
        <CartProvider>
          <Navbar />
          {children}
          <CartShell />
          <InstagramBadge />
        </CartProvider>
      </body>
    </html>
  );
}
