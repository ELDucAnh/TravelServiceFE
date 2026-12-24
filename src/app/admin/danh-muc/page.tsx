import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import Directory from "./Directory";

export default async function DirectoryPage() {
  if ((await getCurrentUser())?.role !== "ADMIN") redirect("/admin");
  return <Directory />;
}
