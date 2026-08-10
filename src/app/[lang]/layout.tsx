import type { Metadata } from "next";
import Script from "next/script";
import { Geist, Geist_Mono } from "next/font/google";
import { SkipLink } from "@/components/layout/skip-link";
import { SiteHeader } from "@/components/layout/site-header";
import { SiteFooter } from "@/components/layout/site-footer";
import { getSiteCopy, siteConfig } from "@/lib/site-config";
import { themeInitScript } from "@/lib/theme";
import { getDictionary } from "@/i18n/dictionaries";
import { locales, isLocale, defaultLocale } from "@/i18n/config";
import "../globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export function generateStaticParams() {
  return locales.map((lang) => ({ lang }));
}

export async function generateMetadata({
  params,
}: LayoutProps<"/[lang]">): Promise<Metadata> {
  const { lang: langParam } = await params;
  const lang = isLocale(langParam) ? langParam : defaultLocale;
  const copy = getSiteCopy(lang);

  return {
    metadataBase: new URL(siteConfig.url),
    applicationName: siteConfig.name,
    title: {
      default: `${siteConfig.name} — ${copy.tagline}`,
      template: `%s · ${siteConfig.name}`,
    },
    description: copy.description,
    keywords: copy.keywords,
    icons: {
      icon: [
        { url: siteConfig.brand.icon32, sizes: "32x32", type: "image/png" },
        { url: siteConfig.brand.icon192, sizes: "192x192", type: "image/png" },
      ],
      apple: [
        {
          url: siteConfig.brand.appleTouchIcon,
          sizes: "180x180",
          type: "image/png",
        },
      ],
    },
    alternates: {
      canonical: `/${lang}`,
      languages: { es: "/es", en: "/en" },
    },
    openGraph: {
      type: "website",
      locale: copy.ogLocale,
      url: `${siteConfig.url}/${lang}`,
      siteName: siteConfig.name,
      title: `${siteConfig.name} — ${copy.tagline}`,
      description: copy.description,
      images: [{ url: "/opengraph-image", width: 1200, height: 630, alt: siteConfig.name }],
    },
    twitter: {
      card: "summary_large_image",
      title: `${siteConfig.name} — ${copy.tagline}`,
      description: copy.description,
    },
    robots: {
      index: true,
      follow: true,
      googleBot: {
        index: true,
        follow: true,
        "max-image-preview": "large",
      },
    },
  };
}

export default async function RootLayout({ children, params }: LayoutProps<"/[lang]">) {
  const { lang: langParam } = await params;
  const lang = isLocale(langParam) ? langParam : defaultLocale;
  const copy = getSiteCopy(lang);
  const dictionary = getDictionary(lang);

  return (
    <html
      lang={lang}
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
      suppressHydrationWarning
    >
      <body className="flex min-h-full flex-col bg-background text-foreground">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              "@context": "https://schema.org",
              "@graph": [
                {
                  "@type": "WebSite",
                  "@id": `${siteConfig.url}/#website`,
                  name: siteConfig.name,
                  description: copy.description,
                  url: siteConfig.url,
                  inLanguage: lang,
                  publisher: { "@id": `${siteConfig.url}/#organization` },
                },
                {
                  "@type": "Organization",
                  "@id": `${siteConfig.url}/#organization`,
                  name: siteConfig.name,
                  url: siteConfig.url,
                  logo: new URL(siteConfig.brand.logo, siteConfig.url).toString(),
                },
              ],
            }),
          }}
        />
        {/*
          Runs before hydration and paints `data-theme` on <html> from
          localStorage synchronously, so a stored light/dark override never
          flashes the system-preference theme first. See src/lib/theme.ts —
          this string must stay in sync with readStoredTheme/applyTheme.
        */}
        <Script
          id="theme-init"
          strategy="beforeInteractive"
          dangerouslySetInnerHTML={{ __html: themeInitScript() }}
        />
        <SkipLink label={dictionary.skipLink} />
        <SiteHeader lang={lang} dictionary={dictionary} />
        <main id="main-content" className="flex-1">
          {children}
        </main>
        <SiteFooter lang={lang} dictionary={dictionary} />
      </body>
    </html>
  );
}
