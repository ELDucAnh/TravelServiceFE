import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import SiteSettings from "./SiteSettings";

export default async function SettingsPage() {
  if ((await getCurrentUser())?.role !== "ADMIN") redirect("/admin");
  return <SiteSettings />;
}
