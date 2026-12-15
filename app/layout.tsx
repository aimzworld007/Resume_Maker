import type { Metadata, Viewport } from "next";
import { Roboto } from "next/font/google";
import Script from "next/script";
import "./globals.css";
import { ThemeProvider } from "@/components/theme-provider";
import { MobileBottomNav } from "@/components/mobile-bottom-nav";
import { LanguageProvider } from "@/lib/i18n";
import { PwaInstall } from "@/components/pwa-install";
import { NoticePopup } from "@/components/notice-popup";
import { siteDescription, siteName, siteUrl } from "@/lib/site";

const roboto = Roboto({
  subsets: ["latin"],
  weight: ["300", "400", "500", "700", "900"]
});
const googleAnalyticsId = "G-JN83Y148G8";

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#ffffff" },
    { media: "(prefers-color-scheme: dark)", color: "#020617" }
  ]
};

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "Free AI Resume Builder & CV Maker",
    template: `%s | ${siteName}`
  },
  description: siteDescription,
  applicationName: siteName,
  keywords: [
    "resume builder",
    "CV maker",
    "AI resume builder",
    "free resume builder",
    "ATS friendly resume",
    "professional CV templates",
    "resume PDF download",
    "online CV builder"
  ],
  authors: [{ name: siteName, url: siteUrl }],
  creator: siteName,
  publisher: siteName,
  category: "career",
  openGraph: {
    type: "website",
    locale: "en_US",
    url: siteUrl,
    siteName,
    title: "Free AI Resume Builder & CV Maker",
    description: siteDescription,
    images: [
      {
        url: "/buildcv-social-preview.png",
        width: 1200,
        height: 630,
        alt: "BuildCV.online AI resume builder social preview"
      }
    ]
  },
  twitter: {
    card: "summary_large_image",
    title: "Free AI Resume Builder & CV Maker",
    description: siteDescription,
    images: ["/buildcv-social-preview.png"]
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
      "max-video-preview": -1
    }
  },
  appleWebApp: {
    capable: true,
    title: "BuildCV",
    statusBarStyle: "default"
  },
  icons: {
    icon: [{ url: "/icon.svg", type: "image/svg+xml" }],
    apple: [{ url: "/apple-icon.png", sizes: "180x180", type: "image/png" }]
  }
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={roboto.className}>
        <ThemeProvider attribute="class" defaultTheme="system" enableSystem>
          <LanguageProvider>
          {children}
          <footer className="border-t px-4 py-5 text-center text-sm text-muted-foreground">
            <p>
              সার্বিক সহযোগীতায় —{" "}
              <a href="https://ncpdauae.org" target="_blank" rel="noreferrer" className="font-medium text-foreground hover:text-primary">
                NCP DA UAE (NCPDAUAE.ORG)
              </a>
            </p>
            <p className="mt-1">
              Build with ❤ &amp; Developed by{" "}
              <a href="https://naxasit.com" target="_blank" rel="noreferrer" className="font-medium text-foreground hover:text-primary">
                Naxas IT
              </a>
            </p>
          </footer>
          <div aria-hidden className="h-[calc(60px+env(safe-area-inset-bottom))] md:hidden" />
          <MobileBottomNav />
          <PwaInstall />
          <NoticePopup />
          </LanguageProvider>
        </ThemeProvider>
        <Script
          src={`https://www.googletagmanager.com/gtag/js?id=${googleAnalyticsId}`}
          strategy="afterInteractive"
        />
        <Script id="google-analytics" strategy="afterInteractive">
          {`
            window.dataLayer = window.dataLayer || [];
            function gtag(){dataLayer.push(arguments);}
            gtag('js', new Date());
            gtag('config', '${googleAnalyticsId}');
          `}
        </Script>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              "@context": "https://schema.org",
              "@type": "WebApplication",
              name: siteName,
              url: siteUrl,
              applicationCategory: "BusinessApplication",
              operatingSystem: "Web",
              description: siteDescription,
              offers: {
                "@type": "Offer",
                price: "0",
                priceCurrency: "USD"
              },
              featureList: [
                "AI-assisted resume writing",
                "ATS-friendly CV templates",
                "Live resume preview",
                "PDF resume download",
                "Public CV sharing"
              ]
            })
          }}
        />
      </body>
    </html>
  );
}
