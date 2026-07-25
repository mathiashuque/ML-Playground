import type { Metadata } from "next";
import "../globals.css";

import ThemeProvider from "@/components/ThemeProvider";
import Navbar from "@/components/navbar/navbar";
import { hasLocale, NextIntlClientProvider } from "next-intl";
import { notFound } from "next/navigation";
import {
  getMessages,
  setRequestLocale,
  getTranslations,
} from "next-intl/server";
import { routing } from "@/i18n/routing";
import { Footer } from "@/components/footer";

const SITE_NAME = "Algorithm Visualizer";
const SITE_DESCRIPTION = "Understand algorithms by watching them run.";
const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? "https://example.com";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;

  if (!hasLocale(routing.locales, locale)) notFound();

  let title = SITE_NAME;
  let description = SITE_DESCRIPTION;

  try {
    const t = await getTranslations({ locale, namespace: "meta" });
    title = t("title");
    description = t("description");
  } catch {
    // Keep the default metadata if localized messages are unavailable.
  }

  const canonical = new URL(`/${locale}`, SITE_URL);

  const languages: Record<string, string> = {};
  for (const loc of routing.locales) {
    languages[loc] = new URL(`/${loc}`, SITE_URL).toString();
  }

  return {
    metadataBase: new URL(SITE_URL),
    title: { default: title, template: `%s | ${SITE_NAME}` },
    description,

    alternates: { canonical, languages },

    icons: {
      icon: [
        { url: "/favicon.ico" },
        { url: "/icon-192.png", type: "image/png", sizes: "192x192" },
        { url: "/icon-512.png", type: "image/png", sizes: "512x512" },
      ],
    },

    openGraph: {
      type: "website",
      url: canonical.toString(),
      siteName: SITE_NAME,
      title,
      description,
      locale,
      images: [
        {
          url: "/og/default.png",
          width: 1200,
          height: 630,
          alt: `${SITE_NAME} — interactive algorithm visualizations`,
        },
      ],
    },

    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: ["/og/default.png"],
    },

    robots: {
      index: true,
      follow: true,
      googleBot: {
        index: true,
        follow: true,
        "max-image-preview": "large",
        "max-snippet": -1,
        "max-video-preview": -1,
      },
    },
  };
}

function JsonLd({ locale }: { locale: string }) {
  const base = SITE_URL.replace(/\/$/, "");
  const url = `${base}/${locale}`;
  const logoUrl = `${base}/logo.png`;

  const jsonLd = [
    {
      "@context": "https://schema.org",
      "@type": "Organization",
      name: SITE_NAME,
      url: base,
      logo: logoUrl,
    },
    {
      "@context": "https://schema.org",
      "@type": "WebSite",
      name: SITE_NAME,
      url,
      description: SITE_DESCRIPTION,
      inLanguage: locale,
      publisher: {
        "@type": "Organization",
        name: SITE_NAME,
        logo: logoUrl,
      },
    },
  ];
  const serializedJsonLd = JSON.stringify(jsonLd).replace(/</g, "\\u003c");

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: serializedJsonLd }}
    />
  );
}

export default async function LocaleLayout({
  children,
  params,
}: Readonly<{
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}>) {
  const { locale } = await params;

  if (!hasLocale(routing.locales, locale)) notFound();

  setRequestLocale(locale);
  const messages = await getMessages();

  return (
    <html lang={locale} suppressHydrationWarning>
      <body className="min-h-screen bg-background text-foreground">
        <NextIntlClientProvider locale={locale} messages={messages}>
          <ThemeProvider>
            <JsonLd locale={locale} />

            <div className="min-h-screen flex flex-col">
              <div className="mx-auto w-full max-w-7xl px-3 py-5 flex-1">
                <Navbar />
                {children}
              </div>

              <Footer />
            </div>
          </ThemeProvider>
        </NextIntlClientProvider>
      </body>
    </html>
  );
}
