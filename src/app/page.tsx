import CustomCursor from "@/components/CustomCursor";
import Navbar from "@/components/Navbar";
import HeroSection from "@/components/HeroSection";
import DestinationsSection from "@/components/DestinationsSection";
import TravelJournalSection from "@/components/TravelJournalSection";
import ExperiencesAndTrustSection from "@/components/ExperiencesAndTrustSection";
import SiteFooter from "@/components/SiteFooter";
import DestinationDetailModal from "@/components/DestinationDetailModal";
import ConsultationModal from "@/components/ConsultationModal";

export const dynamic = "force-dynamic";

export default function HomePage() {
  return (
    <>
      <CustomCursor />
      <Navbar />
      <main>
        <HeroSection />
        <DestinationsSection />
        <TravelJournalSection />
        <ExperiencesAndTrustSection />
      </main>
      <SiteFooter />
      <DestinationDetailModal />
      <ConsultationModal />
    </>
  );
}
