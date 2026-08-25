import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { Toaster } from 'sonner';
import DisableDevTools from "@/components/DisableDevTools";
import { WorkspaceProvider } from "@/lib/workspace-context";
import OfflineBanner from "@/components/pwa/OfflineBanner";
import PWAInstallPrompt from "@/components/pwa/PWAInstallPrompt";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || 'https://alshateracademy.com'),
  title: {
    default: "شاطر أكاديمي - Shater Academy",
    template: "%s | شاطر أكاديمي"
  },
  description: "المنصة التعليمية الذكية للطلاب والمدرسين في مصر والوطن العربي - Shater Academy",
  keywords: ["تعليم أونلاين", "منصة مدرسين", "شاطر أكاديمي", "SaaS Learning", "LMS Egypt", "PWA"],
  authors: [{ name: "Shater Academy Tech" }],
  manifest: "/manifest.webmanifest",
  appleWebApp: {
    capable: true,
    statusBarStyle: "black-translucent",
    title: "شاطر أكاديمي",
  },
  icons: {
    apple: "/icon-192x192.png",
    icon: "/icon-192x192.png",
  },
  openGraph: {
    title: "شاطر أكاديمي - Shater Academy",
    description: "أقوى منصة تعليمية للمدرسين والطلاب في مصر والوطن العربي",
    url: "https://alshateracademy.com",
    siteName: "Shater Academy",
    images: [
      {
        url: "/og-image.png",
        width: 1200,
        height: 630,
      },
    ],
    locale: "ar_EG",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "شاطر أكاديمي",
    description: "المنصة المتطورة لإدارة المحتوى التعليمي للطلاب والمدرسين",
  },
};

export const viewport: Viewport = {
  themeColor: "#0B0F19",
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  viewportFit: "cover",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ar" dir="rtl" className="notranslate" translate="no" suppressHydrationWarning>
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased bg-[#0B0F19] text-white min-h-screen selection:bg-indigo-500 selection:text-white`}
        suppressHydrationWarning
      >
        <WorkspaceProvider>
          <OfflineBanner />
          <DisableDevTools />
          {children}
          <PWAInstallPrompt />
          <Toaster position="top-center" richColors theme="dark" />
        </WorkspaceProvider>
      </body>
    </html>
  );
}
