import type { Metadata } from "next";
import { Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";
import { HealthDataProvider } from "@/components/HealthDataContext";

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-plus-jakarta",
  display: "swap",
});

export const metadata: Metadata = {
  title: "HealthHistory — Your Entire Medical History, Organized & Understood",
  description:
    "Personal medical timeline, AI-assisted report extraction with user verification, historical biomarker trends, and doctor-ready summaries.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={plusJakarta.variable}>
      <body className="warm-canvas text-[#1C1917] font-sans antialiased min-h-screen">
        <HealthDataProvider>{children}</HealthDataProvider>
      </body>
    </html>
  );
}
