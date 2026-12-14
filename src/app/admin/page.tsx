import type { Metadata } from "next";
import { getAdminSession } from "@/lib/auth";
import {
  getSiteSettings,
  listArticles,
  listDestinations,
  listExperiences,
  listHeroSlides,
  listInquiries,
} from "@/lib/queries";
import AdminLoginForm from "@/components/admin/AdminLoginForm";
import AdminDashboardClient from "@/components/admin/AdminDashboardClient";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Quản Trị CMS | Krung Travel",
};

export default async function AdminPage() {
  const admin = await getAdminSession();
  if (!admin) {
    return <AdminLoginForm />;
  }

  const destinations = listDestinations({ includeUnpublished: true });
  const articles = listArticles({ includeUnpublished: true });
  const heroSlides = listHeroSlides(false);
  const experiences = listExperiences(false);
  const settings = getSiteSettings();
  const inquiries = listInquiries();

  return (
    <AdminDashboardClient
      admin={admin}
      initialDestinations={destinations}
      initialArticles={articles}
      initialHeroSlides={heroSlides}
      initialExperiences={experiences}
      initialSettings={settings}
      initialInquiries={inquiries}
    />
  );
}
