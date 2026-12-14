import CustomCursor from "@/components/CustomCursor";
import Navbar from "@/components/Navbar";
import DestinationsSection from "@/components/DestinationsSection";
import SiteFooter from "@/components/SiteFooter";
import DestinationDetailModal from "@/components/DestinationDetailModal";
import ConsultationModal from "@/components/ConsultationModal";

export const dynamic = "force-dynamic";

export const metadata = {title: "Bản đồ Bangkok | Krung Travel"};
export default function MapPage() {
  return (
    <>
      <CustomCursor />
      <Navbar />
      <main>
        <DestinationsSection map />
      </main>
      <SiteFooter />
      <DestinationDetailModal />
      <ConsultationModal />
    </>
  );
}
