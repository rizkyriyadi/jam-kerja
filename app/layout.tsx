import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Work Countdown - Waktu Pulang Kerja",
  description: "Countdown timer menuju jam pulang kerja (17:00 WIB)",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="id">
      <body>
        {/* Animated Background */}
        <div className="gradient-bg" />
        <div className="orb orb-1" />
        <div className="orb orb-2" />
        <div className="orb orb-3" />

        {children}
      </body>
    </html>
  );
}
