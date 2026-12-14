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

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Krung Travel — Combo Châu Á Trọn Gói | Bay + Khách Sạn + Đưa Đón Tận Nơi",
  description:
    "Nền tảng combo du lịch Châu Á trọn gói: vé máy bay khứ hồi, khách sạn 4–5★, xe đưa đón sân bay và HDV tiếng Việt tại Thái Lan, Nhật Bản, Hàn Quốc, Singapore, Đài Loan, Bali.",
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
