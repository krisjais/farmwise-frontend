import type { Metadata } from "next";
import "./globals.css";
import { FarmWiseProvider } from "@/components/FarmWiseProvider";

export const metadata: Metadata = {
  title: "FarmWise — Crop Decisions, Season Budgets & Local Equipment Rentals",
  description:
    "Compare crops for your field, plan this season's costs, and rent irrigation equipment from nearby farmers in Maharashtra.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en-IN">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@400;500&family=Noto+Sans+Devanagari:wght@400;500;600&family=Source+Sans+3:wght@400;500;600&family=Source+Serif+4:wght@400;500;600&display=swap"
        />
      </head>
      <body className="min-h-screen bg-[#F8F7F1] text-[#10263B]">
        <FarmWiseProvider>{children}</FarmWiseProvider>
      </body>
    </html>
  );
}
