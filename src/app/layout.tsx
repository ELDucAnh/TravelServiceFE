import type { Metadata } from "next";
import { KrungProvider } from "@/context/KrungContext";
import { getPublicContent } from "@/lib/queries";
import "leaflet/dist/leaflet.css";
import "./globals.css";
import "./travel.css";
import "./visit.css";
import "./search.css";
import "./map.css";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Krung Travel — Khám Phá Bangkok | Cẩm Nang & Điểm Đến Tinh Tuyển",
  description:
    "Khám phá Bangkok qua những câu chuyện ven sông Chao Phraya, phố cổ Charoen Krung, ẩm thực đêm bản địa và cẩm nang lịch trình tinh tuyển.",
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
        <KrungProvider initialContent={initialContent}>{children}</KrungProvider>
      </body>
    </html>
  );
}
