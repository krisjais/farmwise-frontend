import type { Metadata } from "next";
import "./globals.css";
import { FarmWiseProvider } from "@/components/FarmWiseProvider";
import { AgentGuidanceProvider } from "@/components/AgentGuidanceProvider";

export const metadata: Metadata = {
  title: "FarmWise — Crop Decisions, Season Budgets & Local Equipment Rentals",
  description:
    "Compare crops for your field, plan this season's costs, and rent irrigation equipment from nearby farmers in Maharashtra.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en-IN">
      <head>
        <link rel="icon" href="/images/farmwise-logo.png" />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=JetBrains+Mono:wght@400;500;600&family=Manrope:wght@500;600;700;800&family=Noto+Sans+Devanagari:wght@400;500;600&display=swap"
        />
      </head>
      <body className="min-h-screen bg-[#F4F8F6] text-[#062756]">
        <FarmWiseProvider>
          <AgentGuidanceProvider>{children}</AgentGuidanceProvider>
        </FarmWiseProvider>
      </body>
    </html>
  );
}
