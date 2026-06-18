import type { Metadata } from "next";
import { Cormorant_Garamond, Plus_Jakarta_Sans } from "next/font/google";
import { CartProvider } from "@/context/CartContext";
import "./globals.css";

const cormorantGaramond = Cormorant_Garamond({
  variable: "--font-serif",
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"],
  style: ["normal", "italic"],
});

const plusJakartaSans = Plus_Jakarta_Sans({
  variable: "--font-sans",
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700", "800"],
});

export const metadata: Metadata = {
  title: "Loom & Petal | Premium Handmade Crochet Boutique",
  description: "Discover Loom & Petal. Explore our curated collections of soft, unique, and carefully crafted crochet products for gifts, style, babies, and everyday comfort. Request secure custom designs made just for you.",
  keywords: ["crochet boutique", "handmade crochet", "premium crochet bags", "amigurumi plushies", "custom crochet gifts", "crochet baby clothes"],
  authors: [{ name: "Loom & Petal" }],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${cormorantGaramond.variable} ${plusJakartaSans.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-brand-bg text-brand-text font-sans">
        <CartProvider>
          {children}
        </CartProvider>
      </body>
    </html>
  );
}
