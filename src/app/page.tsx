import CustomCursor from "@/components/CustomCursor";
import Navbar from "@/components/Navbar";
import HeroSection from "@/components/HeroSection";
import HomeSections from "@/components/home/HomeSections";
import SiteFooter from "@/components/SiteFooter";
import RegistrationModal from "@/components/RegistrationModal";

export const dynamic = "force-dynamic";

export default function HomePage() {
  return (
    <>
      <CustomCursor />
      <Navbar />
      <main>
        <HeroSection />
        <HomeSections />
      </main>
      <SiteFooter />
      <RegistrationModal />
    </>
  );
}
