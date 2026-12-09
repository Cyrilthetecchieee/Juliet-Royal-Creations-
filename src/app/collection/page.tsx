import type { Metadata } from "next";
import CollectionNavbar from "@/components/collection/CollectionNavbar";
import CollectionArchiveView from "@/components/collection/CollectionArchiveView";
import Footer from "@/components/Footer";

export const metadata: Metadata = {
  title:
    "The Juliet Royal Collection — 40 Unique Heritage Nightwear Styles (₹1,500–₹3,000)",
  description:
    "Explore 40 unique 1-to-1 Juliet Royal Creations styles across pure combed cotton nighties, kaftans, concealed-zip nursing silhouettes, piped pyjama sets, and bridal lace robe gift editions.",
};

export default function CollectionPage() {
  return (
    <>
      <CollectionNavbar />
      <main>
        <CollectionArchiveView />
      </main>
      <Footer />
    </>
  );
}
