import type { Metadata } from "next";
import { WorkspaceProvider } from "@/context/Workspace";
import { KrungProvider } from "@/context/KrungContext";
import { ComboCmsProvider } from "@/context/ComboCmsContext";
import { readContent } from "@/lib/cms/content";
import { ContentProvider } from "@/context/ContentContext";
import { getCurrentUser } from "@/lib/auth";
import { getPublicContent } from "@/lib/queries";
import "leaflet/dist/leaflet.css";
import "@fontsource/be-vietnam-pro/400.css";
import "@fontsource/be-vietnam-pro/500.css";
import "@fontsource/be-vietnam-pro/600.css";
import "@fontsource/be-vietnam-pro/700.css";
import "@fontsource/be-vietnam-pro/800.css";
import "@fontsource-variable/cormorant-garamond";
import "./globals.css";
import "./travel.css";
import "./visit.css";
import "./search.css";
import "./map.css";
import "./combo.css";
import "./flights-info.css";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Krung Travel — Combo & Chuyến Bay Châu Á Trọn Gói",
  description:
    "Nền tảng combo du lịch Châu Á trọn gói & đặt giữ chỗ chuyến bay quốc tế: Thái Lan, Nhật Bản, Hàn Quốc, Singapore, Đài Loan, Bali cùng cẩm nang Visa & hành lý.",
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const [currentUser, content, initialContent] = await Promise.all([getCurrentUser(), readContent(), getPublicContent()]);

  return (
    <html lang="vi" suppressHydrationWarning>
      <head>
        <link rel="preconnect" href="https://images.higgs.ai" />
      </head>
      <body suppressHydrationWarning>
        <WorkspaceProvider>
        <KrungProvider initialContent={initialContent}>
          <ContentProvider value={content}>
            <ComboCmsProvider currentUser={currentUser} content={content}>{children}</ComboCmsProvider>
          </ContentProvider>
        </KrungProvider>
        </WorkspaceProvider>
      </body>
    </html>
  );
}
