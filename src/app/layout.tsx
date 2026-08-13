import type { Metadata, Viewport } from "next";
import { Geist } from "next/font/google";
import AdBanner from "@/components/AdBanner";
import BottomNav from "@/components/BottomNav";
import KakaoSdkInitializer from "@/components/KakaoSdkInitializer";
import SmartCheckInHost from "@/components/SmartCheckInHost";
import ThemeProvider from "@/components/ThemeProvider";
import { GlobalCoursesProvider } from "@/contexts/GlobalCoursesContext";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "경기 갓성비",
  description: "만원으로 즐기는 찐 가성비 여행 코스만 모았어요 💸",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="ko" className={`${geistSans.variable} min-h-screen antialiased`} suppressHydrationWarning>
      {/*
        TODO (Toss Ads / AdMob):
        Insert ad network initialization scripts here.
      */}
      <body className="min-h-screen overflow-x-hidden overflow-y-auto font-sans">
        <KakaoSdkInitializer />
        <ThemeProvider>
          <GlobalCoursesProvider>
            {children}
            <SmartCheckInHost />
          </GlobalCoursesProvider>
        </ThemeProvider>
        <BottomNav />
        <AdBanner />
      </body>
    </html>
  );
}
