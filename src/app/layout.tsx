import type { Metadata } from "next";
import { Cormorant_Garamond, Plus_Jakarta_Sans } from "next/font/google";
import type { ReactNode } from "react";
import { FirstVisitConsentBanner } from "@/components/layout/FirstVisitConsentBanner";
import { Footer } from "@/components/layout/Footer";
import { Navbar } from "@/components/layout/Navbar";
import { ThemeProvider } from "@/components/layout/ThemeProvider";
import "./globals.css";

const displayFont = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["600", "700"],
  variable: "--font-display",
});

const sansFont = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-sans",
});

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || "https://kurmovie.com"),
  title: {
    default: "KurMovie — Cinema Reviews, KurScore, Age Guides & Regional Discovery",
    template: "%s | KurMovie",
  },
  description:
    "Discover movies across English, Hindi, Telugu, Tamil, Malayalam, Kannada, and world cinema with original KurScore reviews, age-suitability guides, and Audience Pulse.",
  openGraph: {
    siteName: "KurMovie",
    type: "website",
    locale: "en_IN",
  },
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" className={`${displayFont.variable} ${sansFont.variable}`} suppressHydrationWarning>
      <body className="min-h-screen flex flex-col">
        <ThemeProvider>
          <Navbar />
          <main className="flex-1">{children}</main>
          <Footer />
          <FirstVisitConsentBanner />
        </ThemeProvider>
      </body>
    </html>
  );
}
