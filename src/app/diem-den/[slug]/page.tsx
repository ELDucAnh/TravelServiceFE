import type { Metadata } from "next";
import { notFound } from "next/navigation";
import CustomCursor from "@/components/CustomCursor";
import Navbar from "@/components/Navbar";
import SiteFooter from "@/components/SiteFooter";
import ConsultationModal from "@/components/ConsultationModal";
import DestinationPageClient from "@/components/DestinationPageClient";
import { getDestinationByIdOrSlug, listDestinations } from "@/lib/queries";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const dest = getDestinationByIdOrSlug(slug, false);
  if (!dest) {
    return { title: "Không tìm thấy điểm đến | Krung Travel" };
  }
  return {
    title: `${dest.name} — ${dest.area} | Krung Travel`,
    description: dest.tagline || dest.about.slice(0, 155),
    openGraph: {
      title: `${dest.name} | Krung Travel`,
      description: dest.tagline,
      images: [dest.photo1400],
    },
  };
}

export default async function DestinationDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const destination = getDestinationByIdOrSlug(slug, false);
  if (!destination) {
    notFound();
  }

  const similar = listDestinations({ includeUnpublished: false })
    .filter((d) => d.id !== destination.id)
    .slice(0, 4);

  return (
    <>
      <CustomCursor />
      <Navbar />
      <DestinationPageClient destination={destination} similarDestinations={similar} />
      <SiteFooter />
      <ConsultationModal />
    </>
  );
}
