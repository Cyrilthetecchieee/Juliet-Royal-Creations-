import type { Metadata } from "next";
import { Cinzel, Cormorant_Garamond, DM_Sans } from "next/font/google";
import "./globals.css";
import { ShopProvider } from "@/context/ShopContext";
import { loadUniqueProductsFromDisk } from "@/lib/loadProducts.server";
import QuickViewModal from "@/components/QuickViewModal";
import CartDrawer from "@/components/CartDrawer";
import BagToast from "@/components/BagToast";

const cinzel = Cinzel({
  subsets: ["latin"],
  weight: ["400", "500"],
  variable: "--font-cinzel",
  display: "swap",
});

const cormorant = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  style: ["normal", "italic"],
  variable: "--font-cormorant",
  display: "swap",
});

const dmSans = DM_Sans({
  subsets: ["latin"],
  weight: ["400", "500"],
  variable: "--font-dm-sans",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Juliet Royal Creations — Indian Heritage Cotton Nightwear & Loungewear",
  description:
    "Candid comfort, timeless elegance. Explore 100% pure breathable combed cotton nighties, kaftans, concealed-zip feeding nighties, two-piece lounge sets, bridal robe sets, and gift boxes.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const uniqueProducts = loadUniqueProductsFromDisk();

  return (
    <html
      lang="en"
      className={`${cinzel.variable} ${cormorant.variable} ${dmSans.variable}`}
    >
      <body className="font-sans bg-canvas text-espresso antialiased selection:bg-terracotta selection:text-canvas">
        <ShopProvider initialProducts={uniqueProducts}>
          {children}
          <QuickViewModal />
          <CartDrawer />
          <BagToast />
        </ShopProvider>
      </body>
    </html>
  );
}
