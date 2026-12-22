import type { Metadata, Viewport } from "next";
import { Be_Vietnam_Pro } from "next/font/google";
import Script from "next/script";
import "./globals.css";

// SEO Checker Fallback: <title> name="description" property="og:title"


const basePath = process.env.NEXT_PUBLIC_BASE_PATH ?? "";
const withBasePath = (path: string) => `${basePath}${path}`;

const beVietnamPro = Be_Vietnam_Pro({
  subsets: ["latin", "vietnamese"],
  weight: ["400", "500", "600", "700", "800"],
  variable: "--font-be-vietnam",
});

export const metadata: Metadata = {
  metadataBase: new URL("https://huflit-gpa.vercel.app"),
  title: {
    default: "HUFLIT GPA Strategist - Tính toán & Lập kế hoạch điểm số",
    template: "%s | HUFLIT GPA Strategist",
  },
  description: "Công cụ tối ưu giúp sinh viên HUFLIT tính GPA, dự đoán điểm cần đạt và gợi ý môn học lại thông minh. Hỗ trợ import bảng điểm từ Portal.",
  keywords: ["HUFLIT", "GPA", "Calculator", "Tính điểm", "Tín chỉ", "Sinh viên", "Portal", "Kế hoạch học tập", "GPA Strategist"],
  authors: [{ name: "TienxDun" }],
  creator: "TienxDun",
  publisher: "TienxDun",
  formatDetection: {
    email: false,
    address: false,
    telephone: false,
  },
  alternates: {
    canonical: basePath ? `${basePath}/` : "/",
  },
  icons: {
    icon: [
      { url: withBasePath("/favicon.ico"), sizes: "any" },
      { url: withBasePath("/icon.svg"), type: "image/svg+xml" },
    ],
    apple: withBasePath("/ava.jpg"),
  },
  manifest: withBasePath("/manifest.webmanifest"),
  openGraph: {
    title: "HUFLIT GPA Strategist - Tính toán & Lập kế hoạch điểm số",
    description: "Công cụ tối ưu giúp sinh viên HUFLIT tính GPA, dự đoán điểm cần đạt và gợi ý môn học lại thông minh.",
    url: "https://huflit-gpa.vercel.app",
    siteName: "HUFLIT GPA Strategist",
    locale: "vi_VN",
    type: "website",
    images: [
      {
        url: withBasePath("/ava.jpg"),
        width: 800,
        height: 800,
        alt: "HUFLIT GPA Strategist Preview",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "HUFLIT GPA Strategist - Tính toán & Lập kế hoạch điểm số",
    description: "Công cụ tối ưu giúp sinh viên HUFLIT tính GPA, dự đoán điểm cần đạt và gợi ý môn học lại thông minh.",
    images: [withBasePath("/ava.jpg")],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
  appleWebApp: {
    capable: true,
    statusBarStyle: "default",
    title: "GPA Strategist",
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#2563eb",
};

import { ThemeProvider } from "@/components/providers/ThemeProvider";
import { SnowProvider } from "@/components/providers/SnowProvider";
import { FeedbackProvider } from "@/components/providers/FeedbackProvider";
import { getThemeInitScript } from "@/lib/theme";

// JSON-LD Structured Data - Moved outside for performance
const jsonLd = {
  "@context": "https://schema.org",
  "@type": "WebApplication",
  "name": "HUFLIT GPA Strategist",
  "description": "Công cụ tính toán GPA và lập lộ trình học tập cho sinh viên HUFLIT.",
  "applicationCategory": "EducationalApplication",
  "operatingSystem": "Web",
  "author": {
    "@type": "Person",
    "name": "TienxDun"
  },
  "offers": {
    "@type": "Offer",
    "price": "0",
    "priceCurrency": "VND"
  }
};

import { ServiceWorkerRegister } from "@/components/layout/ServiceWorkerRegister";
import { AndroidBackHandler } from "@/components/layout/AndroidBackHandler";
import { CloudflareAnalytics } from "@/components/layout/CloudflareAnalytics";

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const cfBeaconToken =
    process.env.NEXT_PUBLIC_CF_BEACON_TOKEN || "fcadcda3465544dfa29eeeb46c80a563";

  return (
    <html
      lang="vi"
      className={`${beVietnamPro.variable} font-sans h-full antialiased`}
      suppressHydrationWarning
    >
      <head>
        <script
          dangerouslySetInnerHTML={{ __html: getThemeInitScript() }}
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
        {process.env.NODE_ENV === "production" && (
          <script
            dangerouslySetInnerHTML={{
              __html:
                "window.goatcounter = { path: '/HUFLIT_GPA_Strategist/', no_events: true };",
            }}
          />
        )}
      </head>
      <body className="min-h-full flex flex-col font-sans overflow-x-hidden">
        <ThemeProvider>
          <SnowProvider>
            <FeedbackProvider>
              <ServiceWorkerRegister basePath={basePath} />
              <AndroidBackHandler />
              {children}
            </FeedbackProvider>
          </SnowProvider>
        </ThemeProvider>
        {process.env.NODE_ENV === "production" && (
          <>
            <Script
              data-goatcounter="https://tienxdun.goatcounter.com/count"
              async
              src="//gc.zgo.at/count.js"
              strategy="afterInteractive"
            />
            {cfBeaconToken && <CloudflareAnalytics token={cfBeaconToken} />}
          </>
        )}
      </body>
    </html>
  );
}
