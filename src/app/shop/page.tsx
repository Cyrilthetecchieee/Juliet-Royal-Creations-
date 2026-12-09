import type { Metadata } from "next";
import Navbar from "@/components/Navbar";
import CollectionGrid from "@/components/CollectionGrid";
import Footer from "@/components/Footer";

export const metadata: Metadata = {
  title:
    "Nighties & Nightdresses Store — Juliet Royal Creations (40 Unique Pure Cotton & Luxe Styles)",
  description:
    "Shop 40 unique 1-to-1 Indian heritage nightwear styles across Cotton Nighties, Kaftan Nighties, Full Open & Feeding Nighties, Loungewear Sets, Satin & Robe Sets, and Gift Boxes.",
};

export default function ShopPage() {
  return (
    <>
      <Navbar forceSolid />
      <main id="top" className="min-h-screen overflow-x-hidden bg-[#F8F7F2]">
        <CollectionGrid isStandalonePage />
      </main>
      <Footer />
    </>
  );
}
