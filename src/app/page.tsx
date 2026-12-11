import CustomCursor from "@/components/CustomCursor";
import Navbar from "@/components/Navbar";
import HeroSection from "@/components/HeroSection";
import StaysSection from "@/components/StaysSection";
import TravelJournalSection from "@/components/TravelJournalSection";
import ExperiencesAndTrustSection from "@/components/ExperiencesAndTrustSection";
import SiteFooter from "@/components/SiteFooter";
import PropertyDetailModal from "@/components/PropertyDetailModal";
import AuthAndPlannerModals from "@/components/AuthAndPlannerModals";

export default function HomePage() {
  return (
    <>
      <CustomCursor />
      <Navbar />
      <main>
        <HeroSection />
        <StaysSection />
        <TravelJournalSection />
        <ExperiencesAndTrustSection />
      </main>
      <SiteFooter />
      <PropertyDetailModal />
      <AuthAndPlannerModals />
    </>
  );
}
