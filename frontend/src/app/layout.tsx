import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { Toaster } from 'sonner';
import DisableDevTools from "@/components/DisableDevTools";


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
    default: "شاطر أكاديمي - El Shater Academy",
    template: "%s | شاطر أكاديمي"
  },
  description: "منصة شاطر أكاديمي - الحل الأمثل للمدرسين لإنشاء منصات تعليمية ذكية وإدارة الطلاب باحترافية.",
  keywords: ["تعليم أونلاين", "منصة مدرسين", "شاطر أكاديمي", "SaaS Learning", "LMS Egypt"],
  authors: [{ name: "FurryAI-Tech" }],
  manifest: "/manifest.json",
  // يرجى الانتباه: المقاسات المطلوبة لأيقونات الـ PWA هي 192x192 و 512x512 
  // يجب وضعها في مجلد public بالأسماء icon-192x192.png و icon-512x512.png
  icons: {
    apple: "/icon-192x192.png",
  },
  openGraph: {
    title: "شاطر أكاديمي - El Shater Academy",
    description: "أقوى منصة تعليمية للمدرسين في مصر والوطن العربي",
    url: "https://alshateracdemy.com",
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
    description: "المنصة المتطورة لإدارة المحتوى التعليمي",
  },
};

export const viewport = {
  themeColor: "#ffffff",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ar" dir="rtl" className="notranslate" translate="no" suppressHydrationWarning>
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased`}
        suppressHydrationWarning
      >
        <DisableDevTools />
        {children}
        <Toaster position="top-center" richColors />
      </body>
    </html>
  );
}
