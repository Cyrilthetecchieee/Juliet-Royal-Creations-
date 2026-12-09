import type { Metadata } from "next";
import "./globals.css";
import { ShopProvider } from "@/context/ShopContext";
import { loadUniqueProductsFromDisk } from "@/lib/loadProducts.server";
import QuickViewModal from "@/components/QuickViewModal";
import CartDrawer from "@/components/CartDrawer";
import BagToast from "@/components/BagToast";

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
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link
          rel="preconnect"
          href="https://fonts.gstatic.com"
          crossOrigin="anonymous"
        />
        <link
          href="https://fonts.googleapis.com/css2?family=Cinzel:wght@400;500&family=Cormorant+Garamond:ital,wght@0,400;0,500;0,600;1,400&family=DM+Sans:wght@400;500;600&display=swap"
          rel="stylesheet"
        />
      </head>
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
