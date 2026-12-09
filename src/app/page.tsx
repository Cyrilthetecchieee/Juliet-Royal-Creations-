import Preloader from "@/components/Preloader";
import Navbar from "@/components/Navbar";
import Hero from "@/components/Hero";
import EditorialCollage from "@/components/EditorialCollage";
import CraftStrip from "@/components/CraftStrip";
import CollectionGrid from "@/components/CollectionGrid";
import GiftSpotlight from "@/components/GiftSpotlight";
import Footer from "@/components/Footer";

export default function HomePage() {
  return (
    <>
      <Preloader />
      <Navbar />
      <main className="min-h-screen overflow-x-hidden bg-[#F8F7F2]">
        <Hero />
        <EditorialCollage />
        <CraftStrip />
        <CollectionGrid />
        <GiftSpotlight />
      </main>
      <Footer />
    </>
  );
}
