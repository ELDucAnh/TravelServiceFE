import "./content.css";
import { redirect } from "next/navigation";
import AdminShell from "@/components/admin/AdminShell";
import { getCurrentUser } from "@/lib/auth";

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const user = await getCurrentUser();
  if (!user) redirect("/dang-nhap?next=/admin");
  if (user.role !== "ADMIN" && user.role !== "STAFF") redirect("/tai-khoan?access=denied");
  return <AdminShell>{children}</AdminShell>;
}
