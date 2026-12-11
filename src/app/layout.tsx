import type { Metadata } from "next";
import { KrungProvider } from "@/context/KrungContext";
import "./globals.css";

export const metadata: Metadata = {
  title: "Krung Travel — Chào Mừng Đến Bangkok | Du Lịch & Lưu Trú Tinh Tuyển",
  description:
    "Khám phá biệt thự gỗ tếch ven sông Chao Phraya, căn hộ tầng mây và lịch trình du lịch Bangkok bản địa thiết kế riêng bởi Krung Travel.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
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
        <KrungProvider>{children}</KrungProvider>
      </body>
    </html>
  );
}
