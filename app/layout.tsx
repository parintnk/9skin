import type { Metadata, Viewport } from "next";
import { Noto_Serif_TC } from "next/font/google";
import Script from "next/script";
import GoogleTranslateProvider from "./components/GoogleTranslateProvider";
import Analytics from "./components/Analytics";
import "./globals.css";

const GTM_ID = "GTM-WP39DXVH";
const CONTENTSQUARE_SRC = "https://t.contentsquare.net/uxa/57cae90a8bf55.js";

const notoSerifTC = Noto_Serif_TC({
  variable: "--font-noto-serif-tc",
  subsets: ["latin"],
  weight: ["400"],
  display: "swap",
  // The visible text is Traditional Chinese; next/font cannot preload CJK
  // glyph subsets, so preloading the (barely used) latin subset only steals
  // a high-priority slot from the LCP hero image. Let it load on demand.
  preload: false,
  fallback: ["ui-serif", "Georgia", "Cambria", "Times New Roman", "serif"],
  adjustFontFallback: false,
});

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || "https://www.9skin999.com";
const SITE_NAME = "9skin 玖膚";
const SITE_TITLE = "9skin 玖膚｜專業養膚．肌膚資產管理";
const SITE_DESC = "9skin 玖膚 — 養膚是一件深遠的事。我們陪你規劃專屬保養計畫，從痘痘、敏感、毛孔到輪廓緊緻，全方位深層調理。台北松江南京、高雄巨蛋雙店服務。";
const OG_IMAGE = `${SITE_URL}/img/og.jpg`;

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: SITE_TITLE,
    template: `%s｜${SITE_NAME}`,
  },
  description: SITE_DESC,
  keywords: ["9skin", "玖膚", "養膚", "保養", "做臉", "美容", "肌膚管理", "痘痘", "敏感肌", "毛孔", "緊緻", "台北做臉", "高雄做臉", "松江南京", "巨蛋"],
  authors: [{ name: SITE_NAME }],
  creator: SITE_NAME,
  publisher: SITE_NAME,
  alternates: { canonical: "/" },
  robots: {
    index: true,
    follow: true,
    googleBot: { index: true, follow: true, "max-image-preview": "large", "max-snippet": -1 },
  },
  openGraph: {
    type: "website",
    locale: "zh_TW",
    url: SITE_URL,
    siteName: SITE_NAME,
    title: SITE_TITLE,
    description: SITE_DESC,
    images: [{ url: OG_IMAGE, width: 1200, height: 630, alt: SITE_NAME }],
  },
  twitter: {
    card: "summary_large_image",
    title: SITE_TITLE,
    description: SITE_DESC,
    images: [OG_IMAGE],
  },
  category: "beauty",
};

export const viewport: Viewport = {
  themeColor: "#D8D2C4",
  width: "device-width",
  initialScale: 1,
};

const jsonLd = {
  "@context": "https://schema.org",
  "@type": "BeautySalon",
  "@id": `${SITE_URL}/#business`,
  name: "9skin",
  alternateName: "玖膚",
  url: SITE_URL,
  image: OG_IMAGE,
  logo: `${SITE_URL}/img/9skin%20logo.png`,
  description: SITE_DESC,
  priceRange: "$$",
  openingHours: "Mo-Su 11:00-21:00",
  sameAs: ["https://line.me/R/ti/p/@9skin", "https://www.instagram.com/9skin_999/"],
  hasOfferCatalog: {
    "@type": "OfferCatalog",
    name: "護膚課程",
    itemListElement: ["韓式深層保養", "再生光", "草藥煥膚", "玖式微針", "無痕水光", "童顏外泌體"].map(
      (name) => ({ "@type": "Offer", itemOffered: { "@type": "Service", name } }),
    ),
  },
  // ponytail: add telephone / streetAddress / geo per location once the business supplies them
  location: [
    {
      "@type": "Place",
      name: "9skin 台北松江南京店",
      address: { "@type": "PostalAddress", addressLocality: "台北市", addressRegion: "TW", addressCountry: "TW" },
      hasMap: "https://maps.google.com/?q=松江南京站",
    },
    {
      "@type": "Place",
      name: "9skin 高雄巨蛋店",
      address: { "@type": "PostalAddress", addressLocality: "高雄市", addressRegion: "TW", addressCountry: "TW" },
      hasMap: "https://maps.google.com/?q=高雄巨蛋站",
    },
  ],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="zh-TW">
      <body className={`${notoSerifTC.variable} antialiased`}>
        <noscript>
          <iframe
            src={`https://www.googletagmanager.com/ns.html?id=${GTM_ID}`}
            height="0"
            width="0"
            style={{ display: "none", visibility: "hidden" }}
          />
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            height="1"
            width="1"
            style={{ display: "none" }}
            src="https://www.facebook.com/tr?id=2062313540985989&ev=PageView&noscript=1"
            alt=""
          />
        </noscript>
        <Analytics />
        {/* Contentsquare (UXA) — session replay / behaviour analytics.
            afterInteractive: loads async after hydration so it captures the
            session early without blocking first paint. */}
        <Script src={CONTENTSQUARE_SRC} strategy="afterInteractive" />
        <GoogleTranslateProvider />
        {children}
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
      </body>
    </html>
  );
}
