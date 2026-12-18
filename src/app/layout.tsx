import type { Metadata } from "next";
import { KrungProvider } from "@/context/KrungContext";
import { ComboCmsProvider } from "@/context/ComboCmsContext";
import { getPublicContent } from "@/lib/queries";
import "leaflet/dist/leaflet.css";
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

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const initialContent = getPublicContent();

  return (
    <html lang="vi" suppressHydrationWarning>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Be+Vietnam+Pro:wght@300;400;500;600;700;800&family=Cormorant+Garamond:wght@400;500;600;700&display=swap"
          rel="stylesheet"
        />
      </head>
      <body suppressHydrationWarning>
        <KrungProvider initialContent={initialContent}>
          <ComboCmsProvider>{children}</ComboCmsProvider>
        </KrungProvider>
      </body>
    </html>
  );
}
