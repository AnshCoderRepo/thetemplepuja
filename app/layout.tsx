import type { Metadata } from "next";
import { cookies } from "next/headers";
import { Noto_Sans_Devanagari, Poppins } from "next/font/google";
import "./globals.css";

import Script from "next/script";
import { DEFAULT_LOCALE, parseValidLocale, type Locale } from "@/lib/i18n";

const sans = Poppins({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  variable: "--font-sans",
  display: "swap",
});

const devanagari = Noto_Sans_Devanagari({
  subsets: ["devanagari"],
  weight: ["400", "600", "700"],
  variable: "--font-devanagari",
  display: "swap",
});
import { SITE_URL } from "@/lib/seo";
import { ErrorBoundary } from "@/components/common";
import { PublicHeader, MobileStickyFooter } from "@/components/layout";
import { MetaPixel, GoogleAnalytics } from "@/components/analytics";
import Providers from "@/components/providers/Providers";
import { FB_PIXEL_ID } from "@/lib/meta-pixel";

import GlobalClientModals from "@/components/common/GlobalClientModals";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "TemplePujaSewa | Online Puja Booking & Vedic Rituals",
    template: "%s | TemplePujaSewa",
  },
  description:
    "Book pandit ji online for Satyanarayan Katha, Griha Pravesh, Rudrabhishek, Shani Dev Pooja, Navgraha Shanti. Certified pandits, authentic Vedic rituals and HD video recordings of every pooja.",
  alternates: {
    canonical: "./",
  },
  icons: {
    icon: [
      { url: "/icon.png", type: "image/png" },
      { url: "/logo.jpeg", type: "image/jpeg" },
    ],
    apple: "/apple-icon.png",
  },
  openGraph: {
    type: "website",
    siteName: "templepujasewa",
    title: "templepujasewa | Online Pooja Booking & Sacred Rituals",
    description:
      "Book pandit ji online for Satyanarayan Katha, Griha Pravesh, Rudrabhishek, Shani Dev Pooja, Navgraha Shanti. Certified pandits, authentic Vedic rituals and HD video recordings of every pooja.",
    images: [{ url: "/logo.png", alt: "templepujasewa" }],
  },
  twitter: {
    card: "summary",
    title: "templepujasewa | Online Pooja Booking & Sacred Rituals",
    description:
      "Book pandit ji online for Satyanarayan Katha, Griha Pravesh, Rudrabhishek, Shani Dev Pooja, Navgraha Shanti. Certified pandits, authentic Vedic rituals and HD video recordings of every pooja.",
    images: ["/logo.png"],
  },
  verification: {
    google: process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION || undefined,
    other: {
      ...(process.env.NEXT_PUBLIC_BING_SITE_VERIFICATION
        ? { "msvalidate.01": process.env.NEXT_PUBLIC_BING_SITE_VERIFICATION }
        : {}),
    },
  },
};

export default async function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  const cookieStore = await cookies();
  const cookieSelected =
    cookieStore.get("ttp_locale_user_selected")?.value === "true";
  const cookieLocale = parseValidLocale(cookieStore.get("ttp_locale")?.value);
  const initialLocale: Locale =
    cookieSelected && cookieLocale ? cookieLocale : DEFAULT_LOCALE;

  return (
    <html
      lang={initialLocale}
      suppressHydrationWarning
      className={`${sans.variable} ${devanagari.variable}`}
    >
      <head>
        <link rel="preconnect" href="https://connect.facebook.net" />
        <link rel="dns-prefetch" href="https://checkout.razorpay.com" />
        <link rel="dns-prefetch" href="https://api.razorpay.com" />
        {FB_PIXEL_ID && (
          <>
            <Script
              id="fb-pixel"
              strategy="afterInteractive"
              dangerouslySetInnerHTML={{
                __html: `
                  !function(f,b,e,v,n,t,s)
                  {if(f.fbq)return;n=f.fbq=function(){n.callMethod?
                  n.callMethod.apply(n,arguments):n.queue.push(arguments)};
                  if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';
                  n.queue=[];t=b.createElement(e);t.async=!0;
                  t.src=v;s=b.getElementsByTagName(e)[0];
                  s.parentNode.insertBefore(t,s)}(window, document,'script',
                  'https://connect.facebook.net/en_US/fbevents.js');
                  fbq('init', '${FB_PIXEL_ID}');
                  fbq('track', 'PageView');
                `,
              }}
            />
            <noscript>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                height="1"
                width="1"
                style={{ display: "none" }}
                src={`https://www.facebook.com/tr?id=${FB_PIXEL_ID}&ev=PageView&noscript=1`}
                alt=""
              />
            </noscript>
          </>
        )}
      </head>
      <body className="font-sans antialiased" suppressHydrationWarning>
        <Providers initialLocale={initialLocale}>
          <MetaPixel />
          <GoogleAnalytics />
          <ErrorBoundary>
            <PublicHeader />
            {children}
            <MobileStickyFooter />
            <GlobalClientModals />
          </ErrorBoundary>
        </Providers>
      </body>
    </html>
  );
}
